// Update database timezone settings
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database connection
const dbPath = path.resolve(__dirname, 'somacube.db');
console.log("Opening database:", dbPath);
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Failed to open database:", err.message);
    return;
  }
  console.log("Database opened successfully");
});

console.log("Starting database timezone update...");

// Create backup table with correct timezone
db.serialize(() => {
  // First drop temp table if it exists
  console.log("Cleaning up any existing temporary tables...");
  db.run("DROP TABLE IF EXISTS solutions_temp", function(err) {
    if (err) {
      console.error("Failed to drop existing temp table:", err.message);
      closeDb();
      return;
    }
    
    console.log("Creating temporary table with correct timezone...");
    // Create temporary table with correct timezone
    db.run(`CREATE TABLE solutions_temp (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      l_position TEXT NOT NULL,
      t_position TEXT NOT NULL,
      threeclaw_position TEXT NOT NULL,
      threeblock_position TEXT NOT NULL,
      front_image TEXT,
      back_image TEXT,
      note TEXT,
      created_at TIMESTAMP DEFAULT (datetime('now', 'localtime'))
    )`, function(err) {
      if (err) {
        console.error("Failed to create temp table:", err.message);
        closeDb();
        return;
      }
      console.log("Temporary table created successfully");
      
      // Copy data
      console.log("Copying data to temporary table...");
      db.run(`INSERT INTO solutions_temp 
        SELECT id, l_position, t_position, threeclaw_position, threeblock_position, 
               front_image, back_image, note, created_at 
        FROM solutions`, function(err) {
        if (err) {
          console.error("Failed to copy data:", err.message);
          db.run("DROP TABLE solutions_temp");
          closeDb();
          return;
        }
        console.log("Data copied successfully");
        
        // Drop original table
        console.log("Dropping original table...");
        db.run("DROP TABLE solutions", function(err) {
          if (err) {
            console.error("Failed to drop original table:", err.message);
            db.run("DROP TABLE solutions_temp");
            closeDb();
            return;
          }
          console.log("Original table dropped successfully");
          
          // Rename temp table
          console.log("Renaming temporary table...");
          db.run("ALTER TABLE solutions_temp RENAME TO solutions", function(err) {
            if (err) {
              console.error("Failed to rename table:", err.message);
            } else {
              console.log("Timezone update completed successfully!");
            }
            closeDb();
          });
        });
      });
    });
  });
});

function closeDb() {
  console.log("Closing database connection...");
  db.close(err => {
    if (err) {
      console.error("Error closing database:", err.message);
    } else {
      console.log("Database connection closed");
    }
  });
} 