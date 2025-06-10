const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 获取数据库连接
const getDbConnection = () => {
  return new sqlite3.Database(path.join(__dirname, 'solutions.db'));
};

// 关闭数据库连接
const closeDb = (db) => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('关闭数据库时出错:', err.message);
      } else {
        console.log('数据库连接已关闭');
      }
    });
  }
};

// 添加t_protrusion_position列
const db = getDbConnection();

db.serialize(() => {
  // 尝试添加t_protrusion_position列
  db.run("ALTER TABLE solutions ADD COLUMN t_protrusion_position TEXT", (err) => {
    if (err) {
      if (err.message.includes('duplicate column name')) {
        console.log("t_protrusion_position列已存在，跳过添加");
      } else {
        console.error("添加t_protrusion_position列失败:", err.message);
      }
    } else {
      console.log("成功添加t_protrusion_position列到数据库");
    }
    
    console.log("数据库更新完成!");
    
    // 在所有操作完成后关闭数据库连接
    closeDb(db);
  });
}); 