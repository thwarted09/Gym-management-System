// routes/trainers.js — Trainer management
const express = require('express');
const pool    = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/trainers
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, COUNT(tm.member_id) AS actual_member_count
       FROM trainers t
       LEFT JOIN trainer_members tm ON t.trainer_id = tm.trainer_id
       GROUP BY t.trainer_id ORDER BY t.name`
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
});

// POST /api/trainers
router.post('/', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const { name, email, specialization, experience_years, salary } = req.body;
    const [result] = await pool.query(
      'INSERT INTO trainers (name, email, specialization, experience_years, salary) VALUES (?,?,?,?,?)',
      [name, email, specialization, experience_years, salary]
    );
    res.status(201).json({ message: 'Trainer added', trainer_id: result.insertId });
  } catch (err) { next(err); }
});

// POST /api/trainers/assign — assign trainer to member
router.post('/assign', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const { trainer_id, member_id } = req.body;
    await pool.query(
      'INSERT IGNORE INTO trainer_members (trainer_id, member_id, assigned_on) VALUES (?,?,CURDATE())',
      [trainer_id, member_id]
    );
    await pool.query(
      'UPDATE trainers SET assigned_members_count = (SELECT COUNT(*) FROM trainer_members WHERE trainer_id=?) WHERE trainer_id=?',
      [trainer_id, trainer_id]
    );
    res.json({ message: 'Trainer assigned to member' });
  } catch (err) { next(err); }
});

// GET /api/trainers/:id/members — members under a trainer
router.get('/:id/members', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.member_id, m.name, m.email, m.plan_type, m.status, tm.assigned_on
       FROM trainer_members tm
       JOIN members m ON tm.member_id = m.member_id
       WHERE tm.trainer_id = ?`,
      [req.params.id]
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
});

module.exports = router;
