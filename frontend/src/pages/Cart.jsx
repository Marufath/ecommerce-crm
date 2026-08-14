import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, total, updateQuantity, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return <div className="page">Loading cart...</div>;

  if (items.length === 0) {
    return (
      <div className="page">
        <h1>Your cart</h1>
        <p>Your cart is empty. <Link to="/">Browse products</Link></p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Your cart</h1>
      <div className="cart-list">
        {items.map((item) => (
          <div key={item.id} className="cart-row">
            <img src={item.image_url} alt={item.name} />
            <div className="cart-row-info">
              <h3>{item.name}</h3>
              <p>${Number(item.price).toFixed(2)} each</p>
            </div>
            <input
              type="number"
              min={1}
              max={item.stock}
              value={item.quantity}
              onChange={(e) => updateQuantity(item.id, Math.max(1, Number(e.target.value)))}
            />
            <p className="line-total">${(Number(item.price) * item.quantity).toFixed(2)}</p>
            <button className="btn-link danger" onClick={() => removeFromCart(item.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <p>
          Total: <strong>${total.toFixed(2)}</strong>
        </p>
        <button className="btn-primary" onClick={() => navigate('/checkout')}>
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}
