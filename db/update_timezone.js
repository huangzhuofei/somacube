# 由于db/init.js会自动添加note字段，该文件仅用于强制更新时区

// 更新数据库中的时区设置
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 创建数据库连接
const dbPath = path.resolve(__dirname, 'somacube.db');
const db = new sqlite3.Database(dbPath);

console.log("正在更新数据库时区设置...");

// 创建备份表
db.serialize(() => {
  // 创建临时表以更新时区设置
  db.run(`CREATE TABLE IF NOT EXISTS solutions_temp (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    l_position TEXT NOT NULL,
    t_position TEXT NOT NULL,
    threeclaw_position TEXT NOT NULL,
    threeblock_position TEXT NOT NULL,
    front_image TEXT,
    back_image TEXT,
    note TEXT,
    created_at TIMESTAMP DEFAULT (datetime('now', 'localtime'))
  )`, (err) => {
    if (err) {
      console.error("创建临时表失败:", err.message);
      closeDb();
      return;
    }

    // 复制数据到临时表
    db.run(`INSERT INTO solutions_temp 
      SELECT id, l_position, t_position, threeclaw_position, threeblock_position, 
             front_image, back_image, note, created_at 
      FROM solutions`, (err) => {
      if (err) {
        console.error("复制数据失败:", err.message);
        // 删除临时表
        db.run("DROP TABLE IF EXISTS solutions_temp", () => {
          closeDb();
        });
        return;
      }

      // 删除原表
      db.run("DROP TABLE solutions", (err) => {
        if (err) {
          console.error("删除原表失败:", err.message);
          // 删除临时表
          db.run("DROP TABLE IF EXISTS solutions_temp", () => {
            closeDb();
          });
          return;
        }

        // 重命名临时表
        db.run("ALTER TABLE solutions_temp RENAME TO solutions", (err) => {
          if (err) {
            console.error("重命名表失败:", err.message);
          } else {
            console.log("时区更新完成!");
          }
          closeDb();
        });
      });
    });
  });
});

function closeDb() {
  // 关闭数据库连接
  db.close((err) => {
    if (err) {
      console.error('关闭数据库时出错:', err.message);
    } else {
      console.log('数据库连接已关闭');
    }
  });
}
