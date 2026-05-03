import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import ClientForm from './components/ClientForm';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ChangePassword from './components/ChangePassword';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './components/AdminDashboard';
import ManageCountries from './components/ManageCountries';
import ManagePricing from './components/ManagePricing';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  return (
    <Router>
      <ToastContainer theme="dark" position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/" element={<ClientForm />} />
        
        {/* Auth Routes */}
        <Route path="/admin/login" element={!token ? <Login onLogin={setToken} /> : <Navigate to="/admin/dashboard" />} />
        <Route path="/admin/forgot-password" element={<ForgotPassword />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={token ? <AdminLayout onLogout={() => setToken(null)} /> : <Navigate to="/admin/login" />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="countries" element={<ManageCountries />} />
          <Route path="pricing" element={<ManagePricing />} />
          <Route path="change-password" element={<ChangePassword />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
