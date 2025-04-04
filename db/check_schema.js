// Check database schema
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

// Get table info
db.all("PRAGMA table_info(solutions)", [], (err, rows) => {
  if (err) {
    console.error("Error getting table info:", err.message);
  } else {
    console.log("Table columns:");
    rows.forEach(row => {
      console.log(`${row.cid}: ${row.name} (${row.type})`);
    });
    
    // Check if note column exists
    const noteColumn = rows.find(row => row.name === 'note');
    if (noteColumn) {
      console.log("\nNote column exists!");
    } else {
      console.log("\nNote column does NOT exist!");
    }
  }
  
  // Close database
  db.close(err => {
    if (err) {
      console.error("Error closing database:", err.message);
    } else {
      console.log("Database connection closed");
    }
  });
}); 