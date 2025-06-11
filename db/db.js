const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 获取数据库连接
const getDbConnection = () => {
  return new sqlite3.Database(path.resolve(__dirname, 'somacube.db'));
};

// 获取最大显示序号
const getMaxDisplayOrder = () => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    db.get('SELECT MAX(display_order) as maxOrder FROM solutions', [], (err, row) => {
      db.close();
      if (err) {
        reject(err);
      } else {
        resolve(row.maxOrder || 0);
      }
    });
  });
};

// 重新排序所有解法
const reorderSolutions = () => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      
      // 获取所有解法并按创建时间排序
      db.all('SELECT id FROM solutions ORDER BY created_at ASC', [], (err, rows) => {
        if (err) {
          db.run('ROLLBACK');
          db.close();
          reject(err);
          return;
        }
        
        // 更新每个解法的显示序号
        let order = 1;
        const stmt = db.prepare('UPDATE solutions SET display_order = ? WHERE id = ?');
        
        rows.forEach(row => {
          stmt.run(order++, row.id);
        });
        
        stmt.finalize();
        
        db.run('COMMIT', err => {
          db.close();
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    });
  });
};

// 添加新解法
const addSolution = (solution) => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    const { lPosition, tPosition, t_protrusion_position, threeClawPosition, threeBlockPosition, frontImage, backImage, note, dColor } = solution;
    db.run(
      `INSERT INTO solutions (l_position, t_position, t_protrusion_position, threeclaw_position, threeblock_position, front_image, back_image, note, d_color) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [lPosition, tPosition, t_protrusion_position || null, threeClawPosition, threeBlockPosition, frontImage || null, backImage || null, note || null, dColor || null],
      function(err) {
        db.close();
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...solution });
        }
      }
    );
  });
};

// 检查解法是否已存在
const checkSolutionExists = (solution) => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    const { lPosition, tPosition, t_protrusion_position, threeClawPosition, threeBlockPosition, dColor } = solution;
    const lPositionQuery = lPosition.startsWith('000') && lPosition.length === 4 
      ? lPosition 
      : lPosition;
    db.get(
      `SELECT * FROM solutions 
       WHERE l_position = ? AND t_position = ? AND t_protrusion_position = ? AND threeclaw_position = ? AND threeblock_position = ? AND (d_color IS ? OR d_color = ?)` ,
      [lPositionQuery, tPosition, t_protrusion_position || null, threeClawPosition, threeBlockPosition, dColor || null, dColor || null],
      (err, row) => {
        db.close();
        if (err) {
          reject(err);
        } else {
          resolve(row || null);
        }
      }
    );
  });
};

// 获取所有解法
const getAllSolutions = () => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    db.all('SELECT * FROM solutions ORDER BY created_at DESC', [], (err, rows) => {
      db.close();
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// 获取单个解法
const getSolutionById = (id) => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    db.get('SELECT * FROM solutions WHERE id = ?', [id], (err, row) => {
      db.close();
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// 删除解法
const deleteSolution = (id) => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    
    db.run('DELETE FROM solutions WHERE id = ?', [id], function(err) {
      db.close();
      
      if (err) {
        reject(err);
      } else {
        resolve({ id });
      }
    });
  });
};

// 更新解法
const updateSolution = (id, solution) => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    const { lPosition, tPosition, t_protrusion_position, threeClawPosition, threeBlockPosition, frontImage, backImage, note, dColor } = solution;
    db.run(
      `UPDATE solutions 
       SET l_position = ?, t_position = ?, t_protrusion_position = ?, threeclaw_position = ?, threeblock_position = ?, 
           front_image = COALESCE(?, front_image), back_image = COALESCE(?, back_image),
           note = ?, d_color = ?
       WHERE id = ?`,
      [lPosition, tPosition, t_protrusion_position, threeClawPosition, threeBlockPosition, 
       frontImage || null, backImage || null, note || '', dColor || null, id],
      function(err) {
        db.close();
        if (err) {
          reject(err);
        } else {
          resolve({ id, ...solution });
        }
      }
    );
  });
};

module.exports = {
  addSolution,
  checkSolutionExists,
  getAllSolutions,
  getSolutionById,
  deleteSolution,
  updateSolution,
}; 