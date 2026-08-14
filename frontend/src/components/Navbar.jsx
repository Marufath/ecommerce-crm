import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          ShopHub
        </Link>
        <div className="nav-links">
          <Link to="/">Products</Link>
          {user && <Link to="/orders">My Orders</Link>}
          {user && <Link to="/support">Support</Link>}
          {user && (
            <Link to="/cart" className="cart-link">
              Cart{itemCount > 0 && <span className="badge">{itemCount}</span>}
            </Link>
          )}
          {user?.role === 'admin' && <Link to="/admin">CRM Dashboard</Link>}
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn-link" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn-primary-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
