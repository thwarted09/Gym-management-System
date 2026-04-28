// routes/activityLog.js — Paginated activity feed
const express = require('express');
const pool    = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/activity-log?page=1&limit=20&action=&table=
router.get('/', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    let query  = 'SELECT * FROM activity_log WHERE 1=1';
    const params = [];
    if (req.query.action) { query += ' AND action_type=?'; params.push(req.query.action); }
    if (req.query.table)  { query += ' AND table_name=?';  params.push(req.query.table); }

    const [countRows] = await pool.query(query.replace('SELECT *', 'SELECT COUNT(*) AS total'), params);
    query += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.query(query, params);
    res.json({ data: rows, total: countRows[0].total, page, limit });
  } catch (err) { next(err); }
});

// POST /api/activity-log/simulate — create 5 dummy DB operations (demo feature)
router.post('/simulate', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const ops = [
      ['INSERT',  'members',    99, req.user.email, null,                        JSON.stringify({ name: 'Test Member', plan: 'Basic' })],
      ['UPDATE',  'members',    99, req.user.email, JSON.stringify({ status: 'Active' }),  JSON.stringify({ status: 'Inactive' })],
      ['INSERT',  'payments',   55, req.user.email, null,                        JSON.stringify({ amount: 999, method: 'UPI' })],
      ['UPDATE',  'payments',   55, req.user.email, JSON.stringify({ status: 'Pending' }), JSON.stringify({ status: 'Paid' })],
      ['DELETE',  'members',    99, req.user.email, JSON.stringify({ name: 'Test Member' }), null],
    ];
    for (const op of ops) {
      await pool.query(
        'INSERT INTO activity_log (action_type, table_name, record_id, changed_by, old_value, new_value) VALUES (?,?,?,?,?,?)',
        op
      );
    }
    res.json({ message: '5 simulated operations logged', count: 5 });
  } catch (err) { next(err); }
});

module.exports = router;
