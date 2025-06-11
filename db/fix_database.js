// 修复数据库结构，添加note列
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 创建数据库连接
const dbPath = path.resolve(__dirname, 'somacube.db');
const db = new sqlite3.Database(dbPath);

console.log("正在修复数据库结构...");

// 添加note列并更新时区设置
db.serialize(() => {
  // 尝试添加note列
  db.run("ALTER TABLE solutions ADD COLUMN note TEXT", (err) => {
    if (err) {
      if (err.message.includes('duplicate column name')) {
        console.log("note列已存在，跳过添加");
      } else {
        console.error("添加note列失败:", err.message);
      }
    } else {
      console.log("成功添加note列到数据库");
    }
    
    // 尝试添加d_color列
    db.run("ALTER TABLE solutions ADD COLUMN d_color TEXT", (err) => {
      if (err) {
        if (err.message.includes('duplicate column name')) {
          console.log("d_color列已存在，跳过添加");
        } else {
          console.error("添加d_color列失败:", err.message);
        }
      } else {
        console.log("成功添加d_color列到数据库");
      }
    });
    
    console.log("数据库修复完成!");
    
    // 在所有操作完成后关闭数据库连接
    db.close((err) => {
      if (err) {
        console.error('关闭数据库时出错:', err.message);
      } else {
        console.log('数据库连接已关闭');
      }
    });
  });
}); 