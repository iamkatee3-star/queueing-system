const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const XLSX = require('xlsx');
const db = require('./db');
const app = express();
const server = http.createServer(app);
const { exportToGoogleSheets } = require('./googleSheets');


const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

app.use(cors());
app.use(express.json());

const PORT = 5000;

const prefixes = {
  Withdrawal: 'W',
  Deposit: 'D',
  Loan: 'L',
  Others: 'O'
};

function broadcastQueues() {
  db.all(`SELECT * FROM queues ORDER BY id ASC`, [], (err, rows) => {
    if (!err) {
      io.emit('queuesUpdated', rows);
    }
  });
}

app.get('/', (req, res) => {
  res.send('Queueing system backend is running');
});

app.get('/api/queues', (req, res) => {
  db.all(`SELECT * FROM queues ORDER BY id ASC`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/queues', (req, res) => {
  const { transactionType } = req.body;

  if (!transactionType || !transactionType.trim()) {
    return res.status(400).json({ error: 'Transaction type is required.' });
  }

  const cleanedType = transactionType.trim();

  db.get(
    `SELECT id, name, is_active FROM transaction_types WHERE name = ?`,
    [cleanedType],
    (typeErr, typeRow) => {
      if (typeErr) {
        return res.status(500).json({ error: typeErr.message });
      }

      if (!typeRow || typeRow.is_active !== 1) {
        return res.status(400).json({ error: 'Invalid or inactive transaction type.' });
      }

      const prefix =
        cleanedType.charAt(0).toUpperCase() || 'X';

      db.get(
        `SELECT COUNT(*) as count FROM queues WHERE transaction_type = ?`,
        [cleanedType],
        (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          const nextNumber = row.count + 1;
          const queueNo = `${prefix}-${String(nextNumber).padStart(3, '0')}`;

          db.run(
            `INSERT INTO queues (queue_no, transaction_type, status) VALUES (?, ?, 'Pending')`,
            [queueNo, cleanedType],
            function (insertErr) {
              if (insertErr) {
                return res.status(500).json({ error: insertErr.message });
              }

              broadcastQueues();
              res.json({
                id: this.lastID,
                queueNo,
                transactionType: cleanedType
              });
            }
          );
        }
      );
    }
  );
});

app.post('/api/queues/:id/serve', (req, res) => {
  const { id } = req.params;
  const { counter } = req.body;

  db.run(
    `UPDATE queues SET status = 'Serving', counter = ? WHERE id = ?`,
    [counter, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      broadcastQueues();
      res.json({ success: true });
    }
  );
});

app.post('/api/queues/:id/complete', (req, res) => {
  const { id } = req.params;

  db.run(
    `UPDATE queues SET status = 'Completed', served_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      broadcastQueues();
      res.json({ success: true });
    }
  );
});

app.post('/api/queues/:id/cancel', (req, res) => {
  const { id } = req.params;

  db.run(
    `UPDATE queues SET status = 'Cancelled' WHERE id = ?`,
    [id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      broadcastQueues();
      res.json({ success: true });
    }
  );
});

app.get('/api/reports/export', (req, res) => {
  db.all(
    `SELECT 
      queue_no,
      transaction_type,
      status,
      counter,
      created_at,
      served_at
     FROM queues
     ORDER BY id DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!rows.length) {
        return res.send('');
      }

      const headers = Object.keys(rows[0]).join(',');
      const data = rows
        .map(row => Object.values(row).join(','))
        .join('\n');

      const csv = `${headers}\n${data}`;

      res.setHeader('Content-Disposition', 'attachment; filename="queue-reports.csv"');
      res.setHeader('Content-Type', 'text/csv');

      res.send(csv);
    }
  );
});

app.get('/api/display', (req, res) => {
  db.all(
    `SELECT * 
     FROM queues 
     WHERE status = 'Serving'
     ORDER BY id ASC`,
    [],
    (err, nowServing) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.all(
        `SELECT * 
         FROM queues 
         WHERE status = 'Pending'
         ORDER BY id ASC
         LIMIT 9`,
        [],
        (nextErr, nextInLine) => {
          if (nextErr) {
            return res.status(500).json({ error: nextErr.message });
          }

          res.json({
            nowServing,
            nextInLine
          });
        }
      );
    }
  );
});

app.get('/api/dashboard', (req, res) => {
  db.get(
    `SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'Serving' THEN 1 ELSE 0 END) as serving,
      SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled
     FROM queues`,
    [],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json(row);
    }
  );
});

io.on('connection', () => {
  console.log('A client connected');
});


app.get('/api/reports/export', (req, res) => {
  db.all(
    `SELECT 
      queue_no AS "Queue No.",
      transaction_type AS "Transaction Type",
      status AS "Status",
      counter AS "Counter",
      created_at AS "Created At",
      served_at AS "Served At"
     FROM queues
     ORDER BY id DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports');

      const buffer = XLSX.write(workbook, {
        type: 'buffer',
        bookType: 'xlsx'
      });

      res.setHeader(
        'Content-Disposition',
        'attachment; filename="queue-reports.xlsx"'
      );
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );

      res.send(buffer);
    }
  );
});

app.get('/api/settings/counters', (req, res) => {
  db.all(
    `SELECT key_name, value
     FROM settings
     WHERE key_name IN ('counter_1', 'counter_2', 'counter_3', 'counter_4')
     ORDER BY key_name ASC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const counters = {
        counter_1: 'Counter 1',
        counter_2: 'Counter 2',
        counter_3: 'Counter 3',
        counter_4: 'Counter 4'
      };

      rows.forEach((row) => {
        counters[row.key_name] = row.value;
      });

      res.json(counters);
    }
  );
});

app.put('/api/settings/counters', (req, res) => {
  const { counter_1, counter_2, counter_3, counter_4 } = req.body;

  const updates = [
    ['counter_1', counter_1 || 'Counter 1'],
    ['counter_2', counter_2 || 'Counter 2'],
    ['counter_3', counter_3 || 'Counter 3'],
    ['counter_4', counter_4 || 'Counter 4']
  ];

  db.serialize(() => {
    const stmt = db.prepare(
      `INSERT INTO settings (key_name, value)
       VALUES (?, ?)
       ON CONFLICT(key_name) DO UPDATE SET value = excluded.value`
    );

    updates.forEach(([key, value]) => {
      stmt.run(key, value);
    });

    stmt.finalize((err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        success: true,
        message: 'Counter settings updated successfully.'
      });
    });
  });
});

app.get('/api/counters', (req, res) => {
  db.all(
    `SELECT id, name, is_active
     FROM counters
     ORDER BY id ASC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json(rows);
    }
  );
});

app.post('/api/counters', (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Counter name is required.' });
  }

  db.run(
    `INSERT INTO counters (name, is_active) VALUES (?, 1)`,
    [name.trim()],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        success: true,
        id: this.lastID,
        name: name.trim()
      });
    }
  );
});

app.put('/api/counters/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Counter name is required.' });
  }

  db.run(
    `UPDATE counters SET name = ? WHERE id = ?`,
    [name.trim(), id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ success: true });
    }
  );
});

app.put('/api/counters/:id/status', (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;

  db.run(
    `UPDATE counters SET is_active = ? WHERE id = ?`,
    [is_active ? 1 : 0, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ success: true });
    }
  );
});

app.delete('/api/counters/:id', (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT name FROM counters WHERE id = ?`,
    [id],
    (counterErr, counterRow) => {
      if (counterErr) {
        return res.status(500).json({ error: counterErr.message });
      }

      if (!counterRow) {
        return res.status(404).json({ error: 'Counter not found.' });
      }

      db.get(
        `SELECT id FROM queues WHERE status = 'Serving' AND counter = ? LIMIT 1`,
        [counterRow.name],
        (queueErr, queueRow) => {
          if (queueErr) {
            return res.status(500).json({ error: queueErr.message });
          }

          if (queueRow) {
            return res.status(400).json({
              error: 'This counter is currently serving and cannot be deleted.'
            });
          }

          db.run(
            `DELETE FROM counters WHERE id = ?`,
            [id],
            function (deleteErr) {
              if (deleteErr) {
                return res.status(500).json({ error: deleteErr.message });
              }

              res.json({ success: true });
            }
          );
        }
      );
    }
  );
});

app.get('/api/transactions', (req, res) => {
  db.all(
    `SELECT id, name, is_active
     FROM transaction_types
     ORDER BY id ASC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json(rows);
    }
  );
});

app.post('/api/transactions', (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Transaction name is required.' });
  }

  db.run(
    `INSERT INTO transaction_types (name, is_active) VALUES (?, 1)`,
    [name.trim()],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        success: true,
        id: this.lastID,
        name: name.trim()
      });
    }
  );
});

app.put('/api/transactions/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Transaction name is required.' });
  }

  db.run(
    `UPDATE transaction_types SET name = ? WHERE id = ?`,
    [name.trim(), id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ success: true });
    }
  );
});

app.put('/api/transactions/:id/status', (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;

  db.run(
    `UPDATE transaction_types SET is_active = ? WHERE id = ?`,
    [is_active ? 1 : 0, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ success: true });
    }
  );
});

app.delete('/api/transactions/:id', (req, res) => {
  const { id } = req.params;

  db.run(
    `DELETE FROM transaction_types WHERE id = ?`,
    [id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ success: true });
    }
  );
});

app.delete('/api/queues/reset', (req, res) => {
  db.run(`DELETE FROM queues`, [], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    broadcastQueues();

    res.json({
      success: true,
      message: 'All queue records have been reset.'
    });
  });
});

app.get('/api/reports/export-google-sheets', (req, res) => {
  db.all(
    `SELECT 
      queue_no,
      transaction_type,
      status,
      counter,
      created_at,
      served_at
     FROM queues
     ORDER BY id DESC`,
    [],
    async (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      try {
        const sheetUrl = await exportToGoogleSheets(rows);
        res.json({
          success: true,
          sheetUrl
        });
      } catch (sheetErr) {
        console.error('Failed to export to Google Sheets:', sheetErr);
        res.status(500).json({
          error: 'Failed to export report to Google Sheets.'
        });
      }
    }
  );
});

app.delete('/api/transactions/reset-defaults', (req, res) => {
  const defaults = ['Withdrawal', 'Deposit', 'Loan', 'Others'];

  db.serialize(() => {
    db.run(`DELETE FROM transaction_types`, [], (deleteErr) => {
      if (deleteErr) {
        return res.status(500).json({ error: deleteErr.message });
      }

      const stmt = db.prepare(
        `INSERT INTO transaction_types (name, is_active) VALUES (?, 1)`
      );

      defaults.forEach((name) => {
        stmt.run(name);
      });

      stmt.finalize((err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        res.json({
          success: true,
          message: 'Transaction types reset successfully.'
        });
      });
    });
  });
});

app.get('/api/admin/user-settings', (req, res) => {
  db.get(`SELECT username, password FROM admin_user LIMIT 1`, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row || { username: 'admin', password: 'admin123' });
  });
});

app.put('/api/admin/user-settings', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  db.get(`SELECT id FROM admin_user LIMIT 1`, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (row) {
      db.run(
        `UPDATE admin_user SET username = ?, password = ? WHERE id = ?`,
        [username, password, row.id],
        function (updateErr) {
          if (updateErr) {
            return res.status(500).json({ error: updateErr.message });
          }
          res.json({ success: true });
        }
      );
    } else {
      db.run(
        `INSERT INTO admin_user (username, password) VALUES (?, ?)`,
        [username, password],
        function (insertErr) {
          if (insertErr) {
            return res.status(500).json({ error: insertErr.message });
          }
          res.json({ success: true });
        }
      );
    }
  });
});

app.get('/api/reset-settings', (req, res) => {
  db.get(`SELECT * FROM reset_settings LIMIT 1`, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(
      row || {
        is_enabled: 0,
        reset_type: 'weekly',
        weekly_day: 'Monday',
        monthly_day: 1,
        yearly_month: 'January',
        yearly_day: 1,
        reset_time: '08:00'
      }
    );
  });
});

app.put('/api/reset-settings', (req, res) => {
  const {
    is_enabled,
    reset_type,
    weekly_day,
    monthly_day,
    yearly_month,
    yearly_day,
    reset_time
  } = req.body;

  db.get(`SELECT id FROM reset_settings LIMIT 1`, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const values = [
      is_enabled ? 1 : 0,
      reset_type || 'weekly',
      weekly_day || 'Monday',
      monthly_day || 1,
      yearly_month || 'January',
      yearly_day || 1,
      reset_time || '08:00'
    ];

    if (row) {
      db.run(
        `UPDATE reset_settings
         SET is_enabled = ?,
             reset_type = ?,
             weekly_day = ?,
             monthly_day = ?,
             yearly_month = ?,
             yearly_day = ?,
             reset_time = ?
         WHERE id = ?`,
        [...values, row.id],
        function (updateErr) {
          if (updateErr) {
            return res.status(500).json({ error: updateErr.message });
          }

          res.json({ success: true });
        }
      );
    } else {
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
        values,
        function (insertErr) {
          if (insertErr) {
            return res.status(500).json({ error: insertErr.message });
          }

          res.json({ success: true });
        }
      );
    }
  });
});

app.delete('/api/queues/reset', (req, res) => {
  db.run(`DELETE FROM queues`, [], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (typeof broadcastQueues === 'function') {
      broadcastQueues();
    }

    res.json({
      success: true,
      message: 'All queue records have been reset.'
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});