import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function CustomerDetail() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    api.get(`/customers/${id}`).then((res) => setCustomer(res.data));
  }, [id]);

  if (!customer) return <p>Loading...</p>;

  return (
    <div>
      <p>
        <Link to="/admin/customers">&larr; Back to customers</Link>
      </p>
      <h1>{customer.name}</h1>
      <div className="panel">
        <p>Email: {customer.email}</p>
        <p>Phone: {customer.phone || '—'}</p>
        <p>Address: {customer.address || '—'}</p>
        <p>Customer since: {new Date(customer.created_at).toLocaleDateString()}</p>
      </div>

      <div className="panel">
        <h3>Purchase History</h3>
        {customer.orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {customer.orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>
                    <span className={`status-pill status-${o.status}`}>{o.status}</span>
                  </td>
                  <td>${Number(o.total_amount).toFixed(2)}</td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h3>Support Tickets</h3>
        {customer.tickets.length === 0 ? (
          <p>No tickets filed.</p>
        ) : (
          <ul>
            {customer.tickets.map((t) => (
              <li key={t.id}>
                {t.subject} — <span className={`status-pill status-${t.status}`}>{t.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
