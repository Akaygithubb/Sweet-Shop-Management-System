// src/App.js
import React from 'react';
import { useAuth } from './contexts/AuthContext';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import SweetList from './components/Dashboard/SweetList';
import AdminDashboard from './components/Admin/AdminDashboard';
import { Link } from 'react-router-dom';


function App() {
  const { isAuthenticated: loggedIn } = useAuth();

  return (
    <div className="app-container">
      <Header />
      <main>
        <div className="hero">
          <div className="hero-left">
            <h1>Sweet treats for every occasion</h1>
            <p>Discover hand-crafted candies and treats — secure checkout and quick delivery.</p>
            <div className="hero-actions">
              <Link to="/dashboard" className="btn btn-primary">Shop now</Link>
              {!loggedIn && <Link to="/register" className="btn btn-outline">Create account</Link>}
            </div>
          </div>
          {/* hero-right removed decorative SVG per request */}
        </div>

        <Routes>
          <Route path="/" element={<div><h1>Welcome to Sweet Shop</h1><p>Use the links above to navigate to Login, Register, Dashboard, or Admin pages.</p></div>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<SweetList />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>

        <div className="footer">Built with ❤️ using Prisma + Express + React</div>
      </main>
    </div>
  );
}

export default App;
