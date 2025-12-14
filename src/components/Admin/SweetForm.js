import React, { useState, useEffect } from 'react';
import api from '../../api';

const SweetForm = () => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [image, setImage] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); // Admin role check

  // Check if the user is an admin
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsAdmin(false);
      return;
    }

    try {
      const payloadStr = token.split('.')[1];
      const payloadJson = JSON.parse(atob(payloadStr.replace(/-/g, '+').replace(/_/g, '/')));
      const role = payloadJson?.role;

      // Normalize role and check if it's 'ADMIN'
      let roleNormalized = '';
      if (Array.isArray(role)) {
        roleNormalized = String(role[0] || '').trim().toUpperCase();
      } else if (role != null) {
        roleNormalized = String(role).trim().toUpperCase();
      }

      if (roleNormalized === 'ADMIN') {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } catch (e) {
      setIsAdmin(false);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        '/api/sweets',
        {
          name,
          category,
          price: Number(price),
          quantity: Number(quantity),
          image: image || undefined,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      // Reset the form after submission
      setName('');
      setCategory('');
      setPrice('');
      setQuantity('');
      setImage('');
      
      // Emit event to notify AdminList for a refresh
      window.dispatchEvent(new CustomEvent('sweets:changed'));
    } catch (error) {
      console.error('Error adding sweet:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>Name</label>
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <label>Category</label>
      <input
        type="text"
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
      />
      <label>Price</label>
      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        required
      />
      <label>Quantity</label>
      <input
        type="number"
        placeholder="Quantity"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        required
      />
      <label>Image URL</label>
      <input
        type="text"
        placeholder="https://... (optional)"
        value={image}
        onChange={(e) => setImage(e.target.value)}
      />
      <div className="actions">
        <button
          className="btn btn-primary"
          type="submit"
          disabled={!isAdmin} // Disable if not admin
          style={{
            backgroundColor: isAdmin ? 'var(--accent)' : '#ddd', // Grey out if not admin
            cursor: isAdmin ? 'pointer' : 'not-allowed',
          }}
        >
          Add Sweet
        </button>
      </div>
    </form>
  );
};

export default SweetForm;
