import React, { useEffect, useState } from 'react';
import api from '../../api';

const AdminSweetRow = ({ sweet, onDelete, onEdit }) => (
  <div className="card admin-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <strong>{sweet.name}</strong>
      <div className="muted">{sweet.category} • ${sweet.price} • Qty: {sweet.quantity}</div>
    </div>
    <div style={{ display: 'flex', gap: 8 }}>
      <button className="btn btn-outline" onClick={() => onEdit(sweet)}>Edit</button>
      <button className="btn btn-ghost" onClick={() => onDelete(sweet.id)}>Delete</button>
    </div>
  </div>
);

const SweetEditor = ({ sweet, onClose, onSaved }) => {
  const [name, setName] = useState(sweet?.name || '');
  const [category, setCategory] = useState(sweet?.category || '');
  const [price, setPrice] = useState(sweet?.price || '');
  const [quantity, setQuantity] = useState(sweet?.quantity || '');

  const handleSave = async () => {
    try {
      await api.put(`/api/sweets/${sweet.id}`, { name, category, price, quantity });
      onSaved();  // Refresh the list or update locally
      onClose();  // Close the editor dialog after save
    } catch (err) {
      console.error('Failed to save', err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        // Token invalid/expired: clear and broadcast
        localStorage.removeItem('token');
        try { window.dispatchEvent(new CustomEvent('auth:expired')); } catch (e) {}
        alert('Your session expired or is invalid. Please login again.');
      } else {
        alert('Failed to save the sweet. Please try again!');
      }
    }
  };

  return (
    <div className="card">
      <h3>Edit Sweet</h3>
      <label>Name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <label>Category</label>
      <input value={category} onChange={(e) => setCategory(e.target.value)} />
      <label>Price</label>
      <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
      <label>Quantity</label>
      <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      <div className="actions">
        <button className="btn btn-primary" onClick={handleSave}>Save</button>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};


const AdminList = () => {
  const [sweets, setSweets] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); // Check if user is admin

  const fetchSweets = async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      setSweets([]);
      setError('You must be signed in (as an admin) to view this page. Please sign in.');
      return;
    }

    // Quick client-side check: decode token payload to confirm admin role (best-effort)
    try {
      const payloadStr = token.split('.')[1];
      const payloadJson = JSON.parse(atob(payloadStr.replace(/-/g, '+').replace(/_/g, '/')));
      const role = payloadJson?.role;

      let roleNormalized = '';
      if (Array.isArray(role)) {
        roleNormalized = String(role[0] || '').trim().toUpperCase();
      } else if (role != null) {
        roleNormalized = String(role).trim().toUpperCase();
      }

      if (roleNormalized !== 'ADMIN') {
        setLoading(false);
        setSweets([]);
        setError('You must be signed in as an ADMIN to access this page.');
        return;
      } else {
        setIsAdmin(true); // Set the user as admin
      }
    } catch (e) {
      // decoding failed; allow the request to be attempted and handled by server
    }

    try {
      const res = await api.get('/api/sweets');
      setSweets(res.data);
    } catch (err) {
      console.error('Failed to fetch sweets:', err);
      setSweets([]);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        // Token missing/invalid/unauthorized
        localStorage.removeItem('token');
        setError('You must be signed in (as an admin) to view this page. Please sign in.');
      } else {
        setError('Failed to load sweets. Ensure the backend is running and REACT_APP_API_URL is configured correctly.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto refresh after sweet added
  const handleSweetAdded = () => {
    fetchSweets();
  };

  useEffect(() => {
    fetchSweets();
    window.addEventListener('sweets:changed', handleSweetAdded); // Listen for the custom event
    return () => {
      window.removeEventListener('sweets:changed', handleSweetAdded); // Clean up event listener
    };
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this sweet?");
    if (!confirmDelete) return;

    try {
      setSweets(sweets.filter(sweet => sweet.id !== id)); // Optimistic UI update
      await api.delete(`/api/sweets/${id}`);
    } catch (err) {
      console.error('Failed to delete sweet:', err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        localStorage.removeItem('token');
        setError('Your session is not valid. Please login again.');
      } else {
        alert('Failed to delete sweet. Please try again!');
      }
    }
  };

  return (
    <div>
      <h2>Manage Sweets</h2>

      {loading && <div className="card"><p className="muted">Loading sweets...</p></div>}
      {error && (
        <div className="card">
          <p className="muted">{error}</p>
          {(error.toLowerCase().includes('login') || error.toLowerCase().includes('sign in')) && (
            <div style={{ marginTop: 8 }}>
              <button className="btn btn-primary" onClick={() => window.location.href = '/login'}>Go to Login</button>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sweets.map((s) => (
          <AdminSweetRow key={s.id} sweet={s} onDelete={handleDelete} onEdit={(s) => setEditing(s)} />
        ))}
      </div>

      {editing && <SweetEditor sweet={editing} onClose={() => setEditing(null)} onSaved={() => fetchSweets()} />}
    </div>
  );
};

export default AdminList;
