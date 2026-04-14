const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'somacube.db');
const db = new sqlite3.Database(dbPath);

// 新库直接建全量表；旧库通过 ALTER 补列（已存在则忽略）
const alters = [
  'ALTER TABLE solutions ADD COLUMN t_protrusion_position TEXT',
  'ALTER TABLE solutions ADD COLUMN note TEXT',
  'ALTER TABLE solutions ADD COLUMN d_color TEXT',
  'ALTER TABLE solutions ADD COLUMN display_order INTEGER',
];

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      l_position TEXT NOT NULL,
      t_position TEXT NOT NULL,
      t_protrusion_position TEXT,
      threeclaw_position TEXT NOT NULL,
      threeblock_position TEXT NOT NULL,
      front_image TEXT,
      back_image TEXT,
      note TEXT,
      d_color TEXT,
      display_order INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) console.error('创建表失败:', err.message);
      else console.log('数据库表已就绪');
    }
  );

  alters.forEach((sql) => {
    db.run(sql, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('补全列失败:', err.message);
      }
    });
  });

  db.close((err) => {
    if (err) console.error('关闭数据库时出错:', err.message);
    else console.log('数据库初始化成功，连接已关闭');
  });
});

module.exports = dbPath;
