const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 获取数据库连接
const dbPath = path.resolve(__dirname, 'somacube.db');
const db = new sqlite3.Database(dbPath);

// 添加新字段
db.serialize(() => {
  // 先检查字段是否存在
  db.get("PRAGMA table_info(solutions)", (err, rows) => {
    if (err) {
      console.error("检查表结构失败:", err.message);
      db.close();
      return;
    }

    // 添加新字段
    db.run("ALTER TABLE solutions ADD COLUMN t_protrusion_position TEXT", (err) => {
      if (err) {
        if (err.message.includes('duplicate column name')) {
          console.log("t_protrusion_position字段已存在，无需添加");
        } else {
          console.error("添加字段失败:", err.message);
        }
      } else {
        console.log("成功添加t_protrusion_position字段");
      }
      
      // 关闭数据库连接
      db.close((err) => {
        if (err) {
          console.error('关闭数据库时出错:', err.message);
        } else {
          console.log('数据库连接已关闭');
        }
      });
    });
  });
}); 