const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'queue.db'));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS queues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      queue_no TEXT NOT NULL,
      transaction_type TEXT NOT NULL,
      status TEXT DEFAULT 'Pending',
      counter TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      served_at DATETIME
    )
  
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key_name TEXT UNIQUE,
      value TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS counters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      is_active INTEGER DEFAULT 1
  )
`);

  db.run(`
  CREATE TABLE IF NOT EXISTS transaction_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    is_active INTEGER DEFAULT 1
  )
`);

    db.run(`
  CREATE TABLE IF NOT EXISTS admin_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    password TEXT NOT NULL
  )
`);

    db.run(`
  CREATE TABLE IF NOT EXISTS reset_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    is_enabled INTEGER DEFAULT 0,
    reset_type TEXT DEFAULT 'weekly',
    weekly_day TEXT DEFAULT 'Monday',
    monthly_day INTEGER DEFAULT 1,
    yearly_month TEXT DEFAULT 'January',
    yearly_day INTEGER DEFAULT 1,
    reset_time TEXT DEFAULT '08:00'
  )
`);

db.get(`SELECT * FROM reset_settings LIMIT 1`, [], (err, row) => {
  if (!row) {
    db.run(
      `INSERT INTO reset_settings (
        is_enabled,
        reset_type,
        weekly_day,
        monthly_day,
        yearly_month,
        yearly_day,
        reset_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [0, 'weekly', 'Monday', 1, 'January', 1, '08:00']
    );
  }
});

db.get(`SELECT * FROM admin_user LIMIT 1`, [], (err, row) => {
  if (!row) {
    db.run(
      `INSERT INTO admin_user (username, password) VALUES (?, ?)`,
      ['admin', 'admin123']
    );
  }
});

const defaultTransactions = ['Withdrawal', 'Deposit', 'Loan', 'Others'];

defaultTransactions.forEach((name) => {
  db.run(
    `INSERT OR IGNORE INTO transaction_types (name, is_active) VALUES (?, 1)`,
    [name]
  );
});

const defaultCounters = ['Counter 1', 'Counter 2', 'Counter 3', 'Counter 4'];

defaultCounters.forEach((name) => {
  db.run(
    `INSERT OR IGNORE INTO counters (name, is_active) VALUES (?, 1)`,
    [name]
  );
});

  const defaults = [
    ['counter_1', 'Counter 1'],
    ['counter_2', 'Counter 2'],
    ['counter_3', 'Counter 3'],
    ['counter_4', 'Counter 4']
  ];

  defaults.forEach(([key, value]) => {
    db.run(
      `INSERT OR IGNORE INTO settings (key_name, value) VALUES (?, ?)`,
      [key, value]
    );
  });
});

module.exports = db;