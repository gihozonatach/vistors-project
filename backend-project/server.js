const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// --- AUTH ROUTES ---

// Signup
app.post('/api/signup', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ message: 'All fields required' });

  const hash = bcrypt.hashSync(password, 10);
  db.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hash], (err) => {
    if (err) return res.status(400).json({ message: 'Username or email already exists' });
    res.json({ message: 'Signup successful' });
  });
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
    const user = results[0];
    if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ user_id: user.user_id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, username: user.username });
  });
});

// --- VISITOR ROUTES ---

// Check if visitor is already active
app.get('/api/visitor/check/:name', auth, (req, res) => {
  const name = req.params.name.trim();
  const sql = `
    SELECT vi.vin_id FROM vistor_in vi
    LEFT JOIN vistor_out vo ON vi.vin_id = vo.vin_id
    WHERE TRIM(LOWER(vi.vin_name)) = LOWER(?) AND vo.vout_id IS NULL
    LIMIT 1
  `;
  db.query(sql, [name], (err, results) => {
    if (err) return res.status(500).json({ active: false });
    res.json({ active: results.length > 0 });
  });
});

// Check-in
app.post('/api/visitor/checkin', auth, (req, res) => {
  const { vin_name, purpose } = req.body;
  if (!vin_name || !purpose) return res.status(400).json({ message: 'All fields required' });

  const trimmedName = vin_name.trim();

  const checkSql = `
    SELECT vi.vin_id FROM vistor_in vi
    LEFT JOIN vistor_out vo ON vi.vin_id = vo.vin_id
    WHERE TRIM(LOWER(vi.vin_name)) = LOWER(?) AND vo.vout_id IS NULL
    LIMIT 1
  `;
  db.query(checkSql, [trimmedName], (err, results) => {
    if (err) return res.status(500).json({ message: 'Check-in failed' });
    if (results.length > 0)
      return res.status(409).json({ message: `"${trimmedName}" is already checked in. They must check out before checking in again.` });

    const time_in = new Date();
    db.query('INSERT INTO vistor_in (vin_name, time_in, purpose) VALUES (?, ?, ?)', [trimmedName, time_in, purpose], (err, result) => {
      if (err) return res.status(500).json({ message: 'Check-in failed' });
      res.json({ message: 'Visitor checked in successfully', vin_id: result.insertId });
    });
  });
});

// Check-out
app.post('/api/visitor/checkout', auth, (req, res) => {
  const { vin_id } = req.body;
  if (!vin_id) return res.status(400).json({ message: 'vin_id required' });
  const time_out = new Date();
  db.query('INSERT INTO vistor_out (vin_id, time_out) VALUES (?, ?)', [vin_id, time_out], (err) => {
    if (err) return res.status(500).json({ message: 'Check-out failed' });
    res.json({ message: 'Visitor checked out' });
  });
});

// Get all checked-in visitors (no checkout yet)
app.get('/api/visitor/active', auth, (req, res) => {
  const sql = `
    SELECT vi.vin_id, vi.vin_name, vi.time_in, vi.purpose
    FROM vistor_in vi
    LEFT JOIN vistor_out vo ON vi.vin_id = vo.vin_id
    WHERE vo.vout_id IS NULL
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch visitors' });
    res.json(results);
  });
});

// Get all visitor history
app.get('/api/visitor/history', auth, (req, res) => {
  const sql = `
    SELECT vi.vin_id, vi.vin_name, vi.time_in, vi.purpose, vo.time_out
    FROM vistor_in vi
    LEFT JOIN vistor_out vo ON vi.vin_id = vo.vin_id
    ORDER BY vi.time_in DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch history' });
    res.json(results);
  });
});

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
