// src/components/Dashboard/SweetList.js
import React, { useState, useEffect } from 'react';
import api from '../../api';
import SweetCard from './SweetCard';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../UI/ToastContext';

const SweetList = () => {
  const [sweets, setSweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchSweets = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          // If not authenticated, invite the user to sign in
          setSweets([]);
          setLoading(false);
          return;
        }
        const response = await api.get('/api/sweets');
        setSweets(response.data);
        setLoading(false);
        // collect categories for the filter dropdown
        const cats = Array.from(new Set(response.data.map((x) => x.category))).filter(Boolean);
        setCategories(cats);
      } catch (error) {
        console.error('Error fetching sweets:', error);
        setLoading(false);
        showToast('Failed to load sweets. Please try again.');
      }
    };

    fetchSweets();
  }, [showToast]);

  const handlePurchase = async (id) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return showToast('Please sign in to make a purchase.');

      const res = await api.post(`/api/sweets/${id}/purchase`);
      showToast(res.data?.message || 'Purchased successfully');
      setSweets((s) => s.map((x) => (x.id === id ? { ...x, quantity: Math.max(0, x.quantity - 1) } : x)));
    } catch (err) {
      console.error('Purchase failed', err);
      showToast('Purchase failed. Try again.');
    }
  };

  return (
    <div>
      <h2>Available Sweets</h2>
      {!localStorage.getItem('token') && !loading && (
        <div className="card">
          <p className="muted">You are not signed in. Please <button className="btn btn-outline" onClick={() => navigate('/login')}>Sign in</button> or <button className="btn btn-primary" onClick={() => navigate('/register')}>Create an account</button> to view and purchase sweets.</p>
        </div>
      )}

      <div className="grid">
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
          <input aria-label="Search sweets" placeholder="Search sweets..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.04)', background: 'var(--glass)', color: 'inherit' }} />
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 10, borderRadius: 8, background: 'var(--glass)', color: 'inherit', border: '1px solid rgba(255,255,255,0.04)' }}>
            <option value="">All</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div className="card" key={i} style={{ height: 180 }}>
                <div style={{ height: 120 }} className="skeleton" />
                <div style={{ height: 10, marginTop: 12 }} className="skeleton" />
                <div style={{ height: 10, marginTop: 8, width: '60%' }} className="skeleton" />
              </div>
            ))
          : (() => {
              const filtered = sweets
                .filter((s) => (category ? s.category === category : true))
                .filter((s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.category.toLowerCase().includes(query.toLowerCase()));

              if (filtered.length === 0) {
                return <div className="card"><p className="muted">No sweets found.</p></div>;
              }

              return filtered.map((sweet) => <SweetCard key={sweet.id} sweet={sweet} onPurchase={handlePurchase} />);
            })()}
      </div>
    </div>
  );
};

export default SweetList;
