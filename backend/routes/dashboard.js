// routes/dashboard.js — Aggregate stats for dashboard cards
const express = require('express');
const pool    = require('../db');
const { authMiddleware } = require('../middleware/auth');
const router  = express.Router();

// GET /api/dashboard/stats
router.get('/stats', authMiddleware, async (req, res, next) => {
  try {
    const [[{ total_members }]]   = await pool.query("SELECT COUNT(*) AS total_members FROM members");
    const [[{ active_members }]]  = await pool.query("SELECT COUNT(*) AS active_members FROM members WHERE status='Active'");
    const [[{ checked_in_today }]]= await pool.query("SELECT COUNT(*) AS checked_in_today FROM attendance WHERE date=CURDATE()");
    const [[{ revenue_month }]]   = await pool.query(
      "SELECT COALESCE(SUM(amount),0) AS revenue_month FROM payments WHERE status='Paid' AND MONTH(payment_date)=MONTH(CURDATE()) AND YEAR(payment_date)=YEAR(CURDATE())"
    );
    const [[{ equipment_alerts }]]= await pool.query(
      "SELECT COUNT(*) AS equipment_alerts FROM equipment WHERE condition_status IN ('Poor','Out of Service') OR DATEDIFF(CURDATE(),last_maintenance)>90"
    );
    const [[{ expired_members }]] = await pool.query("SELECT COUNT(*) AS expired_members FROM members WHERE status='Expired'");
    const [[{ pending_payments }]]= await pool.query("SELECT COUNT(*) AS pending_payments FROM payments WHERE status='Pending'");

    // Monthly revenue for last 6 months (chart data)
    const [monthlyRevenue] = await pool.query(
      `SELECT DATE_FORMAT(payment_date,'%b %Y') AS month, SUM(amount) AS revenue
       FROM payments WHERE status='Paid' AND payment_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(payment_date,'%Y-%m') ORDER BY MIN(payment_date)`
    );

    // BMI distribution
    const [bmiDistribution] = await pool.query(
      `SELECT
        CASE WHEN bmi<18.5 THEN 'Underweight' WHEN bmi<=24.9 THEN 'Normal'
             WHEN bmi<=29.9 THEN 'Overweight'  ELSE 'Obese' END AS category,
        COUNT(*) AS count
       FROM members WHERE bmi IS NOT NULL GROUP BY category`
    );

    res.json({
      total_members, active_members, checked_in_today,
      revenue_month, equipment_alerts, expired_members,
      pending_payments, monthlyRevenue, bmiDistribution
    });
  } catch (err) { next(err); }
});

module.exports = router;
