const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireAdmin);

// GET /api/analytics/summary - key metrics for the CRM dashboard
router.get('/summary', async (req, res) => {
  const [[salesRow]] = await pool.query(
    `SELECT COALESCE(SUM(total_amount), 0) as total_sales, COUNT(*) as total_orders
     FROM orders WHERE status != 'cancelled'`
  );
  const [[customerRow]] = await pool.query(
    `SELECT COUNT(*) as total_customers FROM users WHERE role = 'customer'`
  );
  const [[productRow]] = await pool.query(`SELECT COUNT(*) as total_products FROM products WHERE is_active = 1`);
  const [[ticketRow]] = await pool.query(`SELECT COUNT(*) as open_tickets FROM tickets WHERE status != 'closed'`);

  const [lowStock] = await pool.query(
    `SELECT id, name, stock FROM products WHERE is_active = 1 AND stock <= 10 ORDER BY stock ASC LIMIT 10`
  );

  const [recentOrders] = await pool.query(
    `SELECT o.id, o.total_amount, o.status, o.created_at, u.name as customer_name
     FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC LIMIT 5`
  );

  const [salesByStatus] = await pool.query(
    `SELECT status, COUNT(*) as count, COALESCE(SUM(total_amount),0) as amount FROM orders GROUP BY status`
  );

  const [topProducts] = await pool.query(
    `SELECT oi.product_name, SUM(oi.quantity) as units_sold, SUM(oi.quantity * oi.price) as revenue
     FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.status != 'cancelled'
     GROUP BY oi.product_name ORDER BY units_sold DESC LIMIT 5`
  );

  res.json({
    totalSales: Number(salesRow.total_sales),
    totalOrders: salesRow.total_orders,
    totalCustomers: customerRow.total_customers,
    totalProducts: productRow.total_products,
    openTickets: ticketRow.open_tickets,
    lowStock,
    recentOrders,
    salesByStatus,
    topProducts,
  });
});

module.exports = router;
