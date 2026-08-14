const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders (checkout) - customer
router.post('/', requireAuth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { shipping_name, shipping_address, shipping_phone, payment_method } = req.body;
    if (!shipping_name || !shipping_address || !shipping_phone) {
      return res.status(400).json({ message: 'Shipping name, address and phone are required.' });
    }

    const [cartRows] = await conn.query(
      `SELECT ci.quantity, p.id as product_id, p.name, p.price, p.stock
       FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.user_id = ?`,
      [req.user.id]
    );

    if (cartRows.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    for (const item of cartRows) {
      if (item.quantity > item.stock) {
        return res.status(400).json({ message: `Not enough stock for "${item.name}".` });
      }
    }

    const total = cartRows.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

    await conn.beginTransaction();

    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, total_amount, status, shipping_name, shipping_address, shipping_phone, payment_method)
       VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
      [req.user.id, total, shipping_name, shipping_address, shipping_phone, payment_method || 'cod']
    );
    const orderId = orderResult.insertId;

    for (const item of cartRows) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, price)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.name, item.quantity, item.price]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

    await conn.commit();
    res.status(201).json({ message: 'Order placed successfully.', orderId, total });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Checkout failed.' });
  } finally {
    conn.release();
  }
});

// GET /api/orders (my orders) - customer
router.get('/', requireAuth, async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [
    req.user.id,
  ]);
  res.json(orders);
});

// GET /api/orders/:id (single order with items) - owner or admin
router.get('/:id', requireAuth, async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (orders.length === 0) return res.status(404).json({ message: 'Order not found.' });
  const order = orders[0];

  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this order.' });
  }

  const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);
  res.json({ ...order, items });
});

// ---- Admin (CRM) Order Management ----

// GET /api/orders/admin/all - admin: view all orders across customers
router.get('/admin/all', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.query;
  const where = status ? 'WHERE o.status = ?' : '';
  const params = status ? [status] : [];
  const [rows] = await pool.query(
    `SELECT o.*, u.name as customer_name, u.email as customer_email
     FROM orders o JOIN users u ON u.id = o.user_id
     ${where} ORDER BY o.created_at DESC`,
    params
  );
  res.json(rows);
});

// PUT /api/orders/:id/status - admin: update fulfillment status
router.put('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!valid.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${valid.join(', ')}` });
  }
  await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ message: 'Order status updated.' });
});

module.exports = router;
