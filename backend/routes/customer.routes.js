const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireAdmin); // CRM: admin only

// GET /api/customers - list all registered shoppers with quick stats
router.get('/', async (req, res) => {
  const { search } = req.query;
  const where = ["role = 'customer'"];
  const params = [];
  if (search) {
    where.push('(name LIKE ? OR email LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.phone, u.address, u.created_at,
            COUNT(o.id) as order_count, COALESCE(SUM(o.total_amount), 0) as lifetime_value
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE ${where.join(' AND ')}
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    params
  );
  res.json(rows);
});

// GET /api/customers/:id - profile + full purchase history
router.get('/:id', async (req, res) => {
  const [users] = await pool.query(
    'SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?',
    [req.params.id]
  );
  if (users.length === 0) return res.status(404).json({ message: 'Customer not found.' });

  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [
    req.params.id,
  ]);

  const [tickets] = await pool.query('SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC', [
    req.params.id,
  ]);

  res.json({ ...users[0], orders, tickets });
});

module.exports = router;
