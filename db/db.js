const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'somacube.db');

// 创建数据库连接
const getDbConnection = () => {
  return new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('连接数据库时出错:', err.message);
    } else {
      console.log('已连接到SQLite数据库');
    }
  });
};

// 添加新解法
const addSolution = (solution) => {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();
    
    const { lPosition, tPosition, threeClawPosition, threeBlockPosition, frontImage, backImage } = solution;
    
    db.run(
      `INSERT INTO solutions (l_position, t_position, threeclaw_position, threeblock_position, front_image, back_image) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [lPosition, tPosition, threeClawPosition, threeBlockPosition, frontImage || null, backImage || null],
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
    
    const { lPosition, tPosition, threeClawPosition, threeBlockPosition } = solution;
    
    db.get(
      `SELECT id FROM solutions 
       WHERE l_position = ? AND t_position = ? AND threeclaw_position = ? AND threeblock_position = ?`,
      [lPosition, tPosition, threeClawPosition, threeBlockPosition],
      (err, row) => {
        db.close();
        
        if (err) {
          reject(err);
        } else {
          resolve(!!row); // 如果找到行，返回true，否则返回false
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

module.exports = {
  addSolution,
  checkSolutionExists,
  getAllSolutions,
}; 