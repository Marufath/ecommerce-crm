import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { items, total, refreshCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    shipping_address: '',
    shipping_phone: '',
    payment_method: 'cod',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/orders', form);
      await refreshCart();
      navigate('/orders', { state: { justPlaced: res.data.orderId } });
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return <div className="page">Your cart is empty — nothing to check out.</div>;
  }

  return (
    <div className="page checkout-page">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit}>
          {error && <div className="alert-error">{error}</div>}
          <label>
            Full name
            <input required value={form.shipping_name} onChange={update('shipping_name')} />
          </label>
          <label>
            Shipping address
            <input required value={form.shipping_address} onChange={update('shipping_address')} />
          </label>
          <label>
            Phone
            <input required value={form.shipping_phone} onChange={update('shipping_phone')} />
          </label>
          <label>
            Payment method
            <select value={form.payment_method} onChange={update('payment_method')}>
              <option value="cod">Cash on delivery</option>
              <option value="card">Credit / debit card</option>
              <option value="bank_transfer">Bank transfer</option>
            </select>
          </label>
          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? 'Placing order...' : `Place order — $${total.toFixed(2)}`}
          </button>
        </form>

        <div className="order-summary">
          <h3>Order summary</h3>
          {items.map((i) => (
            <div key={i.id} className="summary-row">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span>${(Number(i.price) * i.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
