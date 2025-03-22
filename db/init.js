const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 创建数据库连接
const dbPath = path.resolve(__dirname, 'somacube.db');
const db = new sqlite3.Database(dbPath);

// 创建解法表
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      l_position TEXT NOT NULL,
      t_position TEXT NOT NULL,
      threeclaw_position TEXT NOT NULL,
      threeblock_position TEXT NOT NULL,
      front_image TEXT,
      back_image TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  console.log('数据库表已创建');
});

// 关闭数据库连接
db.close((err) => {
  if (err) {
    console.error('关闭数据库时出错:', err.message);
  } else {
    console.log('数据库初始化成功，连接已关闭');
  }
});

module.exports = dbPath; 