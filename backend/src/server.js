const express = require('express');
const cors    = require('cors');
require('dotenv').config();

// ── Routes ────────────────────────────────────────────────
const authRoutes        = require('./routes/auth.routes');
const userRoutes        = require('./routes/user.routes');
const propositionRoutes = require('./routes/propositions.routes');
const arbitrageRoutes   = require('./routes/arbitrage.routes');
const axeRoutes         = require('./routes/axePolitique.routes');
const programmeRoutes   = require('./routes/programmes.routes');
const projetRoutes      = require('./routes/projets.routes');
const structureRoutes   = require('./routes/structures.routes');
const dashboardRoutes   = require('./routes/dashboard.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ─────────────────────────────────────────────
app.use(cors({
  origin:  process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

// ── API Routes ─────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/propositions',  propositionRoutes);
app.use('/api/arbitrages',    arbitrageRoutes);
app.use('/api/axes',          axeRoutes);
app.use('/api/programmes',    programmeRoutes);
app.use('/api/projets',       projetRoutes);
app.use('/api/structures',    structureRoutes);
app.use('/api/dashboard',     dashboardRoutes);

// ── Health check ───────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', message: 'API Digitalisation Sante' })
);

// ── Global error handler ───────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
