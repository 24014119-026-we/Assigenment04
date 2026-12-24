const Database = require("better-sqlite3");
const path = require("node:path");

const db = new Database(path.join(__dirname, "app.sqlite"));

for (const tableName of ["TableA", "TableB", "TableC", "TableD"]) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "${tableName}" (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}

module.exports = db;
