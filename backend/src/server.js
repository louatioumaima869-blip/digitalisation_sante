const express = require('express');
const cors = require('cors');
require('dotenv').config();

// ── Routes ─────────────────────────────
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const propositionRoutes = require('./routes/propositions.routes');
const arbitrageRoutes = require('./routes/arbitrage.routes');
const axeRoutes = require('./routes/axePolitique.routes');
const budgetRoutes = require('./routes/budget.routes');
const dependanceRoutes = require('./routes/dependance.routes');
const reportRoutes = require('./routes/report.routes');
const programmeRoutes = require('./routes/programmes.routes');
const projetRoutes = require('./routes/projets.routes');
const structureRoutes = require('./routes/structures.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const notificationRoutes = require('./routes/notification.routes');
// ✔ FIXED NAMES
const logicielRoutes = require('./routes/logiciel.routes');
const moduleRoutes = require('./routes/module.routes');
const sanitaryRoutes = require('./routes/sanitary.routes');
const dependanceModuleRoutes = require('./routes/dependanceModule.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ─────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

app.use(express.json());

// ── API Routes ─────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/propositions', propositionRoutes);
app.use('/api/arbitrages', arbitrageRoutes);
app.use('/api/axes', axeRoutes);
app.use('/api/dependance', dependanceRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/programmes', programmeRoutes);
app.use('/api/projets', projetRoutes);
app.use('/api/structures', structureRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notification', notificationRoutes);

app.use('/api/logiciel', logicielRoutes);
app.use('/api/module', moduleRoutes);
app.use('/api/sanitary', sanitaryRoutes);
app.use('/api/dependanceModule', dependanceModuleRoutes);

// ── Health check ───────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', message: 'API Digitalisation Sante' })
);

// ── Error handler ──────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});