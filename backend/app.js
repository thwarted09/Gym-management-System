// ============================================================
// IronFlow Gym Management System — Express App Entry Point
// ============================================================
require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const morgan    = require('morgan');

const authRoutes       = require('./routes/auth');
const memberRoutes     = require('./routes/members');
const trainerRoutes    = require('./routes/trainers');
const attendanceRoutes = require('./routes/attendance');
const paymentRoutes    = require('./routes/payments');
const equipmentRoutes  = require('./routes/equipment');
const activityRoutes   = require('./routes/activityLog');
const dashboardRoutes  = require('./routes/dashboard');
const mlRoutes         = require('./routes/ml');

const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));  // HTTP request logger

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/members',      memberRoutes);
app.use('/api/trainers',     trainerRoutes);
app.use('/api/attendance',   attendanceRoutes);
app.use('/api/payments',     paymentRoutes);
app.use('/api/equipment',    equipmentRoutes);
app.use('/api/activity-log', activityRoutes);
app.use('/api/dashboard',    dashboardRoutes);
app.use('/api/ml',           mlRoutes);

// ── Health check ────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'IronFlow API' }));

// ── Global error handler ─────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🏋️  IronFlow API running on port ${PORT}`));

module.exports = app;
