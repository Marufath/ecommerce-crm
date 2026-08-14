const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const customerRoutes = require('./routes/customer.routes');
const ticketRoutes = require('./routes/ticket.routes');
const analyticsRoutes = require('./routes/analytics.routes');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
// Pings MySQL directly so you can confirm the DB connection works
// independently of any frontend/login issue.
app.get('/api/health/db', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) as userCount FROM users');
    const [adminRows] = await pool.query(
      "SELECT id, email, role FROM users WHERE email = 'admin@shop.com'"
    );
    res.json({
      dbConnected: true,
      totalUsers: rows[0].userCount,
      adminAccountFound: adminRows.length > 0,
      adminAccount: adminRows[0] || null,
    });
  } catch (err) {
    res.status(500).json({
      dbConnected: false,
      error: err.message,
      code: err.code || null,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/analytics', analyticsRoutes);

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

// Generic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
