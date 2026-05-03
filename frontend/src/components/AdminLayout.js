import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MapPin, DollarSign, Key, LogOut, Package } from 'lucide-react';
import { toast } from 'react-toastify';

const AdminLayout = ({ onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    onLogout();
    toast.success("Logged out successfully");
    navigate('/admin/login');
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <Package size={28} color="var(--primary-color)" />
          Logistox
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/admin/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink to="/admin/countries" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <MapPin size={20} />
            Countries
          </NavLink>
          <NavLink to="/admin/pricing" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <DollarSign size={20} />
            Manage Pricing
          </NavLink>
          <NavLink to="/admin/change-password" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <Key size={20} />
            Change Password
          </NavLink>
        </nav>
        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <button onClick={handleLogout} className="btn" style={{ width: '100%', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' }}>
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
