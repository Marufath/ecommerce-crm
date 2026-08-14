import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';

const STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderHistory() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [details, setDetails] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  async function toggleExpand(orderId) {
    if (expanded === orderId) {
      setExpanded(null);
      return;
    }
    setExpanded(orderId);
    if (!details[orderId]) {
      const res = await api.get(`/orders/${orderId}`);
      setDetails((d) => ({ ...d, [orderId]: res.data }));
    }
  }

  if (loading) return <div className="page">Loading orders...</div>;

  return (
    <div className="page">
      <h1>My orders</h1>
      {location.state?.justPlaced && (
        <div className="alert-success">Order #{location.state.justPlaced} placed successfully!</div>
      )}
      {orders.length === 0 ? (
        <p>You haven't placed any orders yet.</p>
      ) : (
        <div className="order-list">
          {orders.map((o) => (
            <div key={o.id} className="order-card">
              <div className="order-card-header" onClick={() => toggleExpand(o.id)}>
                <span>Order #{o.id}</span>
                <span>{new Date(o.created_at).toLocaleDateString()}</span>
                <span className={`status-pill status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
                <span>${Number(o.total_amount).toFixed(2)}</span>
              </div>
              {expanded === o.id && details[o.id] && (
                <div className="order-card-body">
                  <p>
                    Shipping to: {details[o.id].shipping_name}, {details[o.id].shipping_address} (
                    {details[o.id].shipping_phone})
                  </p>
                  <ul>
                    {details[o.id].items.map((item) => (
                      <li key={item.id}>
                        {item.product_name} × {item.quantity} — ${Number(item.price * item.quantity).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
