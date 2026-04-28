// routes/members.js — CRUD for gym members with pagination
const express = require('express');
const pool    = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/members?page=1&limit=10&search=&plan=&status=
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search ? `%${req.query.search}%` : '%';
    const plan   = req.query.plan   || null;
    const status = req.query.status || null;

    let query = `
      SELECT m.*, p.plan_name, p.price AS plan_price, p.duration_months
      FROM members m
      LEFT JOIN plans p ON m.plan_id = p.plan_id
      WHERE (m.name LIKE ? OR m.email LIKE ? OR m.member_id LIKE ?)
    `;
    const params = [search, search, search];

    if (plan)   { query += ' AND m.plan_type = ?';  params.push(plan); }
    if (status) { query += ' AND m.status = ?';     params.push(status); }

    const countQuery = query.replace('SELECT m.*, p.plan_name, p.price AS plan_price, p.duration_months', 'SELECT COUNT(*) AS total');
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0].total;

    query += ' ORDER BY m.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.query(query, params);
    res.json({ data: rows, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// POST /api/members — create new member
router.post('/', authMiddleware, requireRole('admin', 'trainer'), async (req, res, next) => {
  try {
    const { name, email, phone, dob, gender, plan_type, plan_id, bmi, weight_kg, height_cm } = req.body;
    const [result] = await pool.query(
      `INSERT INTO members (name, email, phone, dob, gender, plan_type, plan_id, bmi, weight_kg, height_cm, join_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())`,
      [name, email, phone, dob, gender, plan_type, plan_id, bmi, weight_kg, height_cm]
    );
    res.status(201).json({ message: 'Member created', member_id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Email already exists' });
    next(err);
  }
});

// PUT /api/members/:id — update member
router.put('/:id', authMiddleware, requireRole('admin', 'trainer'), async (req, res, next) => {
  try {
    const { name, email, phone, dob, gender, plan_type, plan_id, bmi, weight_kg, height_cm, status } = req.body;
    const [result] = await pool.query(
      `UPDATE members SET name=?, email=?, phone=?, dob=?, gender=?, plan_type=?,
       plan_id=?, bmi=?, weight_kg=?, height_cm=?, status=?
       WHERE member_id=?`,
      [name, email, phone, dob, gender, plan_type, plan_id, bmi, weight_kg, height_cm, status, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Member not found' });
    res.json({ message: 'Member updated' });
  } catch (err) { next(err); }
});

// DELETE /api/members/:id — soft delete (set status=Inactive)
router.delete('/:id', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    // The BEFORE DELETE trigger will archive if hard-deleted.
    // Here we do a soft delete by status update.
    const [result] = await pool.query(
      "UPDATE members SET status='Inactive' WHERE member_id=?",
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Member not found' });
    res.json({ message: 'Member deactivated' });
  } catch (err) { next(err); }
});

// GET /api/members/:id — single member detail
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.*, p.plan_name, p.price AS plan_price, p.duration_months, p.features
       FROM members m LEFT JOIN plans p ON m.plan_id = p.plan_id
       WHERE m.member_id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Member not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
