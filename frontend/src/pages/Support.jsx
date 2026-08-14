import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Support() {
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ subject: '', message: '' });
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get('/tickets')
      .then((res) => setTickets(res.data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function openTicket(id) {
    const res = await api.get(`/tickets/${id}`);
    setSelected(res.data);
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;
    const res = await api.post('/tickets', form);
    setForm({ subject: '', message: '' });
    load();
    openTicket(res.data.ticketId);
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim()) return;
    await api.post(`/tickets/${selected.id}/messages`, { message: reply });
    setReply('');
    const res = await api.get(`/tickets/${selected.id}`);
    setSelected(res.data);
    load();
  }

  return (
    <div className="page">
      <h1>Support</h1>
      <div className="checkout-grid">
        <div>
          <div className="panel">
            <h3>New inquiry</h3>
            <form onSubmit={handleCreate} className="inventory-form">
              <input
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
              <textarea
                placeholder="Describe your issue..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <button className="btn-primary-sm" type="submit">
                Submit ticket
              </button>
            </form>
          </div>

          <div className="panel">
            <h3>My tickets</h3>
            {loading ? (
              <p>Loading...</p>
            ) : tickets.length === 0 ? (
              <p>No support tickets yet.</p>
            ) : (
              <ul>
                {tickets.map((t) => (
                  <li key={t.id} className="clickable-row" onClick={() => openTicket(t.id)}>
                    {t.subject} — <span className={`status-pill status-${t.status}`}>{t.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="panel">
          {!selected ? (
            <p>Select a ticket to see the conversation.</p>
          ) : (
            <div>
              <h3>{selected.subject}</h3>
              <div className="ticket-thread">
                {selected.messages.map((m) => (
                  <div key={m.id} className={`ticket-message ${m.sender_role}`}>
                    <strong>{m.sender_role === 'admin' ? 'Support team' : 'You'}</strong>
                    <p>{m.message}</p>
                  </div>
                ))}
              </div>
              {selected.status !== 'closed' && (
                <form onSubmit={sendReply} className="ticket-reply-form">
                  <textarea
                    placeholder="Add a reply..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                  />
                  <button className="btn-primary-sm" type="submit">
                    Send
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
