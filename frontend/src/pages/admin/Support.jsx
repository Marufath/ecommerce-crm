import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const STATUSES = ['open', 'in_progress', 'closed'];

export default function Support() {
  const [tickets, setTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get('/tickets', { params: statusFilter ? { status: statusFilter } : {} })
      .then((res) => setTickets(res.data))
      .finally(() => setLoading(false));
  }

  useEffect(load, [statusFilter]);

  async function openTicket(id) {
    const res = await api.get(`/tickets/${id}`);
    setSelected(res.data);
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

  async function updateStatus(status) {
    await api.put(`/tickets/${selected.id}/status`, { status });
    const res = await api.get(`/tickets/${selected.id}`);
    setSelected(res.data);
    load();
  }

  return (
    <div>
      <h1>Support System</h1>
      <div className="admin-two-col">
        <div className="panel">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {loading ? (
            <p>Loading tickets...</p>
          ) : tickets.length === 0 ? (
            <p>No tickets found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Customer</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} onClick={() => openTicket(t.id)} className="clickable-row">
                    <td>{t.subject}</td>
                    <td>{t.customer_name}</td>
                    <td>
                      <span className={`status-pill status-${t.status}`}>{t.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel">
          {!selected ? (
            <p>Select a ticket to view the conversation.</p>
          ) : (
            <div>
              <h3>{selected.subject}</h3>
              <p>
                From: {selected.customer_name} ({selected.customer_email})
              </p>
              <select value={selected.status} onChange={(e) => updateStatus(e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <div className="ticket-thread">
                {selected.messages.map((m) => (
                  <div key={m.id} className={`ticket-message ${m.sender_role}`}>
                    <strong>{m.sender_role === 'admin' ? 'Support' : selected.customer_name}</strong>
                    <p>{m.message}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={sendReply} className="ticket-reply-form">
                <textarea
                  placeholder="Type a reply..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <button className="btn-primary-sm" type="submit">
                  Send reply
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
