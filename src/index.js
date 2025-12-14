// src/index.js
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';  // Import React Router
import App from './App';  // Import your main App component
import { ToastProvider } from './components/UI/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import './index.css';  // Include CSS styles (optional)

// React 18+ uses createRoot instead of ReactDOM.render
const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </Router>
  </React.StrictMode>
);
