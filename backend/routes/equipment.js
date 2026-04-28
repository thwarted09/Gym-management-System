// routes/equipment.js — Equipment list and maintenance updates
const express = require('express');
const pool    = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/equipment?category=&condition=
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    let query  = 'SELECT *, DATEDIFF(CURDATE(), last_maintenance) AS days_since_maintenance FROM equipment WHERE 1=1';
    const params = [];
    if (req.query.category)  { query += ' AND category=?';          params.push(req.query.category); }
    if (req.query.condition) { query += ' AND condition_status=?';  params.push(req.query.condition); }
    query += ' ORDER BY days_since_maintenance DESC';
    const [rows] = await pool.query(query, params);
    res.json({ data: rows });
  } catch (err) { next(err); }
});

// POST /api/equipment — add equipment
router.post('/', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const { name, category, purchase_date, last_maintenance, condition_status, notes } = req.body;
    const [result] = await pool.query(
      'INSERT INTO equipment (name, category, purchase_date, last_maintenance, condition_status, notes) VALUES (?,?,?,?,?,?)',
      [name, category, purchase_date, last_maintenance, condition_status || 'Good', notes]
    );
    res.status(201).json({ message: 'Equipment added', equipment_id: result.insertId });
  } catch (err) { next(err); }
});

// PATCH /api/equipment/:id — update maintenance status
router.patch('/:id', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    const { condition_status, last_maintenance, notes } = req.body;
    const [result] = await pool.query(
      'UPDATE equipment SET condition_status=?, last_maintenance=?, notes=? WHERE equipment_id=?',
      [condition_status, last_maintenance || new Date().toISOString().split('T')[0], notes, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Equipment not found' });

    // Log to activity_log
    await pool.query(
      `INSERT INTO activity_log (action_type, table_name, record_id, changed_by, new_value)
       VALUES ('UPDATE','equipment',?,?,?)`,
      [req.params.id, req.user.email, JSON.stringify({ condition_status, last_maintenance })]
    );
    res.json({ message: 'Equipment updated' });
  } catch (err) { next(err); }
});

module.exports = router;
