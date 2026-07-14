import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Camera, Users, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();
  
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="app-header glass-panel">
      <div className="header-brand">
        <h1 className="text-gradient">Expensely</h1>
        <p className="text-muted">Snap Receipts, Track Smarter</p>
      </div>
      
      <nav className="header-nav">
        <Link to="/" className={`btn btn-glass ${isActive('/')}`}>
          <Home size={20} className="nav-icon" /> 
          Dashboard
        </Link>
        
        <Link to="/scanner" className={`btn btn-glass ${isActive('/scanner')}`}>
          <Camera size={20} className="nav-icon" /> 
          Scanner
        </Link>
        
        <Link to="/groups" className={`btn btn-glass ${isActive('/groups')}`}>
          <Users size={20} className="nav-icon" /> 
          Groups
        </Link>
        
        <Link to="/settings" className={`btn btn-glass ${isActive('/settings')}`}>
          <Settings size={20} className="nav-icon" /> 
          Settings
        </Link>

        <button onClick={async () => {
          try {
            await logout();
          } catch (err) {
            toast.error('Failed to log out: ' + err.message);
          }
        }} className="btn btn-glass text-danger" style={{ marginTop: 'auto', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'rgba(239, 68, 68, 0.8)' }}>
          <LogOut size={20} className="nav-icon" />
          Logout
        </button>
      </nav>
    </header>
  );
};

export default Sidebar;
