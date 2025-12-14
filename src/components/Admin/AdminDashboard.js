// src/components/Admin/AdminDashboard.js
import React from 'react';
import SweetForm from './SweetForm';
import AdminList from './SweetListAdmin';

const AdminDashboard = () => {
  return (
    <div>
      <h2>Admin Dashboard</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        <div>
          <AdminList />
        </div>
        <div>
          <SweetForm />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
