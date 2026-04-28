// routes/attendance.js — Attendance tracking endpoints
const express = require('express');
const pool    = require('../db');
const { authMiddleware } = require('../middleware/auth');
const router  = express.Router();

// GET /api/attendance/today — today's check-ins
router.get('/today', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, m.name AS member_name, m.plan_type, m.email
       FROM attendance a
       JOIN members m ON a.member_id = m.member_id
       WHERE a.date = CURDATE()
       ORDER BY a.check_in_time DESC`
    );
    res.json({ data: rows, count: rows.length, date: new Date().toISOString().split('T')[0] });
  } catch (err) { next(err); }
});

// GET /api/attendance?member_id=&month=&year=
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const { member_id, month, year } = req.query;
    let query  = `SELECT a.*, m.name AS member_name FROM attendance a
                  JOIN members m ON a.member_id = m.member_id WHERE 1=1`;
    const params = [];
    if (member_id) { query += ' AND a.member_id = ?'; params.push(member_id); }
    if (month)     { query += ' AND MONTH(a.date) = ?'; params.push(month); }
    if (year)      { query += ' AND YEAR(a.date) = ?';  params.push(year); }
    query += ' ORDER BY a.date DESC LIMIT 200';
    const [rows] = await pool.query(query, params);
    res.json({ data: rows });
  } catch (err) { next(err); }
});

// POST /api/attendance — mark attendance (check-in)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { member_id } = req.body;
    if (!member_id) return res.status(400).json({ error: 'member_id required' });

    // Prevent duplicate check-in on the same day
    const [existing] = await pool.query(
      'SELECT * FROM attendance WHERE member_id=? AND date=CURDATE()',
      [member_id]
    );
    if (existing.length) return res.status(409).json({ error: 'Already checked in today' });

    const [result] = await pool.query(
      'INSERT INTO attendance (member_id, check_in_time, date) VALUES (?, NOW(), CURDATE())',
      [member_id]
    );
    res.status(201).json({ message: 'Check-in recorded', attendance_id: result.insertId });
  } catch (err) { next(err); }
});

// PATCH /api/attendance/:id/checkout — mark check-out
router.patch('/:id/checkout', authMiddleware, async (req, res, next) => {
  try {
    const [result] = await pool.query(
      'UPDATE attendance SET check_out_time=NOW() WHERE attendance_id=?',
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Attendance record not found' });
    res.json({ message: 'Check-out recorded' });
  } catch (err) { next(err); }
});

// GET /api/attendance/heatmap/:member_id — last 90 days for heatmap
router.get('/heatmap/:member_id', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT date, COUNT(*) AS sessions
       FROM attendance
       WHERE member_id = ? AND date >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
       GROUP BY date ORDER BY date ASC`,
      [req.params.member_id]
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
});

module.exports = router;
