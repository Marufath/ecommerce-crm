import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/summary').then((res) => setData(res.data));
  }, []);

  if (!data) return <p>Loading analytics...</p>;

  return (
    <div>
      <h1>Analytics Dashboard</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Total Sales</span>
          <span className="stat-value">${data.totalSales.toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Orders</span>
          <span className="stat-value">{data.totalOrders}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Customers</span>
          <span className="stat-value">{data.totalCustomers}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Products Listed</span>
          <span className="stat-value">{data.totalProducts}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Open Tickets</span>
          <span className="stat-value">{data.openTickets}</span>
        </div>
      </div>

      <div className="admin-two-col">
        <div className="panel">
          <h3>Low Stock Alerts</h3>
          {data.lowStock.length === 0 ? (
            <p>All products are well stocked.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {data.lowStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className={p.stock === 0 ? 'out-stock' : 'low-stock'}>{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel">
          <h3>Top Selling Products</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Units sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.topProducts.map((p) => (
                <tr key={p.product_name}>
                  <td>{p.product_name}</td>
                  <td>{p.units_sold}</td>
                  <td>${Number(p.revenue).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3>Recent Orders</h3>
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Total</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.recentOrders.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.customer_name}</td>
                <td>
                  <span className={`status-pill status-${o.status}`}>{o.status}</span>
                </td>
                <td>${Number(o.total_amount).toFixed(2)}</td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
