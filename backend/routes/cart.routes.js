const express = require('express');
const pool = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth); // all cart routes require a logged-in shopper

// GET /api/cart
router.get('/', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT ci.id, ci.quantity, p.id as product_id, p.name, p.price, p.image_url, p.stock
     FROM cart_items ci JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ? ORDER BY ci.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// POST /api/cart  { product_id, quantity }
router.post('/', async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    if (!product_id) return res.status(400).json({ message: 'product_id is required.' });

    const [productRows] = await pool.query('SELECT * FROM products WHERE id = ?', [product_id]);
    if (productRows.length === 0) return res.status(404).json({ message: 'Product not found.' });

    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [req.user.id, product_id, quantity]
    );
    res.status(201).json({ message: 'Added to cart.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add to cart.' });
  }
});

// PUT /api/cart/:id  { quantity }
router.put('/:id', async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) {
    return res.status(400).json({ message: 'Quantity must be at least 1.' });
  }
  await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [
    quantity,
    req.params.id,
    req.user.id,
  ]);
  res.json({ message: 'Cart updated.' });
});

// DELETE /api/cart/:id
router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ message: 'Item removed from cart.' });
});

// DELETE /api/cart  (clear cart)
router.delete('/', async (req, res) => {
  await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
  res.json({ message: 'Cart cleared.' });
});

module.exports = router;
