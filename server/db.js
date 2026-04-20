const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const isProd = process.env.NODE_ENV === 'production';

let dbPath = path.join(__dirname, 'queue.db');

if (isProd && process.env.APP_USER_DATA_PATH) {
  const userDataDir = process.env.APP_USER_DATA_PATH;
  const persistentDbPath = path.join(userDataDir, 'queue.db');
  const bundledDbPath = path.join(__dirname, 'queue.db');

  if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
  }

  if (!fs.existsSync(persistentDbPath) && fs.existsSync(bundledDbPath)) {
    fs.copyFileSync(bundledDbPath, persistentDbPath);
  }

  dbPath = persistentDbPath;
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

module.exports = db;