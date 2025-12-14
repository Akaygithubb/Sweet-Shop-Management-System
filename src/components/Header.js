import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const tokenPresent = isAuthenticated;
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="site-header">
      <div className="brand">
        <Link to="/" className="brand-link">
          <div className="logo">SS</div>
          <div className="brand-text">
            <div className="brand-name">Sweet Shop</div>
            <div className="brand-sub">Hand-crafted confections</div>
          </div>
        </Link>

        <button
          aria-label="Toggle menu"
          className={`menu-toggle ${open ? 'open' : ''}`}
          onClick={() => setOpen((s) => !s)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <nav className={`main-nav ${open ? 'open' : ''}`}>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Shop</Link>
        {!tokenPresent && <Link to="/login" className="muted">Login</Link>}
        {!tokenPresent && <Link to="/register" className="btn btn-sm btn-primary">Sign Up</Link>}
        {tokenPresent && <button className="btn btn-sm" onClick={handleLogout}>Logout</button>}
        <Link to="/admin" className="muted">Admin</Link>
      </nav>
    </header>
  );
}
