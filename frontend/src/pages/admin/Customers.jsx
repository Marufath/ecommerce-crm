import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/customers', { params: { search } })
      .then((res) => setCustomers(res.data))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div>
      <h1>Customer Profiles</h1>
      <input
        className="search-input"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {loading ? (
        <p>Loading customers...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Orders</th>
              <th>Lifetime Value</th>
              <th>Joined</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.order_count}</td>
                <td>${Number(c.lifetime_value).toFixed(2)}</td>
                <td>{new Date(c.created_at).toLocaleDateString()}</td>
                <td>
                  <Link to={`/admin/customers/${c.id}`}>View profile</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
