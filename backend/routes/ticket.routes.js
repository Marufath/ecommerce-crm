const express = require('express');
const pool = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// POST /api/tickets - customer opens a support ticket
router.post('/', async (req, res) => {
  const { subject, message } = req.body;
  if (!subject || !message) {
    return res.status(400).json({ message: 'Subject and message are required.' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query('INSERT INTO tickets (user_id, subject) VALUES (?, ?)', [
      req.user.id,
      subject,
    ]);
    await conn.query('INSERT INTO ticket_messages (ticket_id, sender_role, message) VALUES (?, "customer", ?)', [
      result.insertId,
      message,
    ]);
    await conn.commit();
    res.status(201).json({ message: 'Ticket created.', ticketId: result.insertId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Failed to create ticket.' });
  } finally {
    conn.release();
  }
});

// GET /api/tickets - customer: my tickets, admin: all tickets
router.get('/', async (req, res) => {
  if (req.user.role === 'admin') {
    const { status } = req.query;
    const where = status ? 'WHERE t.status = ?' : '';
    const params = status ? [status] : [];
    const [rows] = await pool.query(
      `SELECT t.*, u.name as customer_name, u.email as customer_email
       FROM tickets t JOIN users u ON u.id = t.user_id
       ${where} ORDER BY t.updated_at DESC`,
      params
    );
    return res.json(rows);
  }
  const [rows] = await pool.query('SELECT * FROM tickets WHERE user_id = ? ORDER BY updated_at DESC', [
    req.user.id,
  ]);
  res.json(rows);
});

// GET /api/tickets/:id - full thread (owner or admin)
router.get('/:id', async (req, res) => {
  const [tickets] = await pool.query(
    `SELECT t.*, u.name as customer_name, u.email as customer_email FROM tickets t
     JOIN users u ON u.id = t.user_id WHERE t.id = ?`,
    [req.params.id]
  );
  if (tickets.length === 0) return res.status(404).json({ message: 'Ticket not found.' });
  const ticket = tickets[0];

  if (ticket.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this ticket.' });
  }

  const [messages] = await pool.query(
    'SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC',
    [req.params.id]
  );
  res.json({ ...ticket, messages });
});

// POST /api/tickets/:id/messages - reply (owner or admin)
router.post('/:id/messages', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ message: 'Message text is required.' });

  const [tickets] = await pool.query('SELECT * FROM tickets WHERE id = ?', [req.params.id]);
  if (tickets.length === 0) return res.status(404).json({ message: 'Ticket not found.' });
  const ticket = tickets[0];

  if (ticket.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to reply to this ticket.' });
  }

  const senderRole = req.user.role === 'admin' ? 'admin' : 'customer';
  await pool.query('INSERT INTO ticket_messages (ticket_id, sender_role, message) VALUES (?, ?, ?)', [
    req.params.id,
    senderRole,
    message,
  ]);

  const newStatus = senderRole === 'admin' ? 'in_progress' : ticket.status;
  await pool.query('UPDATE tickets SET status = ? WHERE id = ?', [newStatus, req.params.id]);

  res.status(201).json({ message: 'Reply added.' });
});

// PUT /api/tickets/:id/status - admin updates ticket status
router.put('/:id/status', requireAdmin, async (req, res) => {
  const { status } = req.body;
  const valid = ['open', 'in_progress', 'closed'];
  if (!valid.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${valid.join(', ')}` });
  }
  await pool.query('UPDATE tickets SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ message: 'Ticket status updated.' });
});

module.exports = router;
