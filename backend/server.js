// ============================================
// server.js — Eventology Backend
// ============================================

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
const QRCode = require('qrcode');

const app = express();
const PORT = 3000;

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());

app.use(
  express.static(
    path.join(__dirname, '../frontend')
  )
);

// ============================================
// MYSQL CONNECTION
// ============================================

const db = mysql.createConnection({

  host: 'localhost',

  user: 'root',

  password: '',

  database: 'eventology',

  port: 3306
});

db.connect((err) => {

  if (err) {

    console.error(
      '❌ MySQL connection failed:',
      err.message
    );

    process.exit(1);
  }

  console.log(
    '✅ Connected to MySQL database'
  );
});

// ============================================
// HOME ROUTE
// ============================================

app.get('/', (req, res) => {

  res.sendFile(
    path.join(
      __dirname,
      '../frontend/index.html'
    )
  );
});

// ============================================
// GET ALL EVENTS
// ============================================

app.get('/events', (req, res) => {

  const sql = `
    SELECT *
    FROM events
    ORDER BY date ASC, time ASC
  `;

  db.query(sql, (err, results) => {

    if (err) {

      console.error(err);

      return res.status(500).json({
        message: 'Error fetching events'
      });
    }

    res.json(results);
  });
});

// ============================================
// GET EVENTS WITH REGISTRATION COUNTS
// ============================================

app.get('/events-with-counts', (req, res) => {

  const sql = `

    SELECT
      events.*,
      COUNT(registrations.id)
      AS registration_count

    FROM events

    LEFT JOIN registrations
      ON events.id = registrations.event_id

    GROUP BY events.id

    ORDER BY
      events.date ASC,
      events.time ASC
  `;

  db.query(sql, (err, results) => {

    if (err) {

      console.error(err);

      return res.status(500).json({
        message:
          'Error fetching registration counts'
      });
    }

    res.json(results);
  });
});

// ============================================
// GET SINGLE EVENT
// ============================================

app.get('/events/:id', (req, res) => {

  const { id } = req.params;

  const sql =
    'SELECT * FROM events WHERE id = ?';

  db.query(sql, [id], (err, results) => {

    if (err) {

      console.error(err);

      return res.status(500).json({
        message: 'Error fetching event'
      });
    }

    if (results.length === 0) {

      return res.status(404).json({
        message: 'Event not found'
      });
    }

    res.json(results[0]);
  });
});

// ============================================
// CREATE EVENT
// ============================================

app.post('/events', (req, res) => {

  const {
    title,
    description,
    date,
    time,
    venue,
    image_url
  } = req.body;

  if (
    !title ||
    !description ||
    !date ||
    !time ||
    !venue
  ) {

    return res.status(400).json({
      message:
        'All required fields must be filled'
    });
  }

  const sql = `

    INSERT INTO events
    (
      title,
      description,
      date,
      time,
      venue,
      image_url
    )

    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      title,
      description,
      date,
      time,
      venue,
      image_url || null
    ],
    (err, result) => {

      if (err) {

        console.error(err);

        return res.status(500).json({
          message:
            'Error creating event'
        });
      }

      res.status(201).json({

        id: result.insertId,

        title,
        description,
        date,
        time,
        venue,
        image_url
      });
    }
  );
});

// ============================================
// UPDATE EVENT
// ============================================

app.put('/events/:id', (req, res) => {

  const { id } = req.params;

  const {
    title,
    description,
    date,
    time,
    venue,
    image_url
  } = req.body;

  const sql = `

    UPDATE events

    SET
      title = ?,
      description = ?,
      date = ?,
      time = ?,
      venue = ?,
      image_url = ?

    WHERE id = ?
  `;

  db.query(
    sql,
    [
      title,
      description,
      date,
      time,
      venue,
      image_url || null,
      id
    ],
    (err, result) => {

      if (err) {

        console.error(err);

        return res.status(500).json({
          message:
            'Error updating event'
        });
      }

      res.json({
        message:
          'Event updated successfully'
      });
    }
  );
});

// ============================================
// DELETE EVENT
// ============================================

app.delete('/events/:id', (req, res) => {

  const { id } = req.params;

  db.query(

    'DELETE FROM registrations WHERE event_id = ?',

    [id],

    (err) => {

      if (err) {

        console.error(err);

        return res.status(500).json({
          message:
            'Error deleting registrations'
        });
      }

      db.query(

        'DELETE FROM events WHERE id = ?',

        [id],

        (err2) => {

          if (err2) {

            console.error(err2);

            return res.status(500).json({
              message:
                'Error deleting event'
            });
          }

          res.json({
            message:
              'Event deleted successfully'
          });
        }
      );
    }
  );
});

// ============================================
// REGISTER USER + QR TICKET
// ============================================

app.post('/register', (req, res) => {

  const {
    event_id,
    name,
    email,
    phone
  } = req.body;

  if (
    !event_id ||
    !name ||
    !email ||
    !phone
  ) {

    return res.status(400).json({
      message:
        'All fields are required'
    });
  }

  const checkSql = `

    SELECT id

    FROM registrations

    WHERE
      event_id = ?
      AND email = ?
  `;

  db.query(
    checkSql,
    [event_id, email],
    (err, existing) => {

      if (err) {

        return res.status(500).json({
          message:
            'Database error'
        });
      }

      if (existing.length > 0) {

        return res.status(409).json({
          message:
            'Already registered for this event'
        });
      }

      const sql = `

        INSERT INTO registrations
        (
          event_id,
          name,
          email,
          phone
        )

        VALUES (?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          event_id,
          name,
          email,
          phone
        ],
        (err2, result) => {

          if (err2) {

            console.error(err2);

            return res.status(500).json({
              message:
                'Error saving registration'
            });
          }

          const ticketData = JSON.stringify({

            registration_id:
              result.insertId,

            event_id,

            name,

            email
          });

          // Generate QR code
          QRCode.toDataURL(

            ticketData,

            (qrErr, qrCodeUrl) => {

              if (qrErr) {

                console.error(qrErr);

                return res.status(500).json({

                  message:
                    'QR generation failed'
                });
              }

              res.status(201).json({

                message:
                  'Registration successful',

                registration_id:
                  result.insertId,

                qr_code:
                  qrCodeUrl
              });
            }
          );
        }
      );
    }
  );
});

// ============================================
// TOTAL REGISTRATION COUNT
// ============================================

app.get(
  '/registrations/count',
  (req, res) => {

    db.query(

      'SELECT COUNT(*) AS count FROM registrations',

      (err, result) => {

        if (err) {

          return res.status(500).json({
            count: 0
          });
        }

        res.json(result[0]);
      }
    );
  }
);

// ============================================
// ADMIN LOGIN
// ============================================

app.post('/admin/login', (req, res) => {

  const {
    username,
    password
  } = req.body;

  const ADMIN_USERNAME = 'admin';

  const ADMIN_PASSWORD = 'admin123';

  if (
    username === ADMIN_USERNAME &&
    password === ADMIN_PASSWORD
  ) {

    res.json({

      message:
        'Login successful',

      role: 'admin'
    });

  } else {

    res.status(401).json({
      message:
        'Invalid credentials'
    });
  }
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {

  console.log(
    `🚀 Eventology server running at http://localhost:${PORT}`
  );
});