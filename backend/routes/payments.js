// routes/payments.js — Payment recording and retrieval
const express = require('express');
const pool    = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/payments?member_id=&status=&method=&page=1
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    let query  = `SELECT py.*, m.name AS member_name, m.email, p.plan_name
                  FROM payments py
                  JOIN members m ON py.member_id = m.member_id
                  LEFT JOIN plans p ON py.plan_id = p.plan_id
                  WHERE 1=1`;
    const params = [];
    if (req.query.member_id) { query += ' AND py.member_id=?'; params.push(req.query.member_id); }
    if (req.query.status)    { query += ' AND py.status=?';    params.push(req.query.status); }
    if (req.query.method)    { query += ' AND py.method=?';    params.push(req.query.method); }

    const [countRows] = await pool.query(query.replace('SELECT py.*, m.name AS member_name, m.email, p.plan_name', 'SELECT COUNT(*) AS total'), params);
    query += ' ORDER BY py.payment_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.query(query, params);
    res.json({ data: rows, total: countRows[0].total, page, limit });
  } catch (err) { next(err); }
});

// POST /api/payments — record new payment
router.post('/', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const { member_id, amount, method, status, plan_id, due_date } = req.body;
    const [result] = await pool.query(
      `INSERT INTO payments (member_id, amount, payment_date, method, status, plan_id, due_date)
       VALUES (?, ?, CURDATE(), ?, ?, ?, ?)`,
      [member_id, amount, method, status || 'Paid', plan_id, due_date]
    );
    // Activate member if payment is successful
    if (status === 'Paid') {
      await pool.query("UPDATE members SET status='Active' WHERE member_id=?", [member_id]);
    }
    res.status(201).json({ message: 'Payment recorded', payment_id: result.insertId });
  } catch (err) { next(err); }
});

// PATCH /api/payments/:id — update payment status
router.patch('/:id', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const [result] = await pool.query(
      'UPDATE payments SET status=? WHERE payment_id=?',
      [status, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Payment not found' });
    res.json({ message: 'Payment status updated' });
  } catch (err) { next(err); }
});

module.exports = router;
