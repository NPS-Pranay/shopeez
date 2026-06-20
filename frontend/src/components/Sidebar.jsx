import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <div className="sidebar-premium d-flex flex-column p-4 justify-content-between" style={{ width: '260px' }}>
      <div className="d-flex flex-column gap-4">
        {/* Branding header */}
        <NavLink className="d-flex align-items-center gap-3 text-decoration-none" to="/dashboard">
          <i className="bi bi-graph-up-arrow text-primary fs-3"></i>
          <span className="fw-bold fs-4 text-white" style={{ letterSpacing: '-0.5px' }}>ShopEZ Stocks</span>
        </NavLink>
        
        {/* Menu Options */}
        <div className="d-flex flex-column mt-3">
          <span className="text-secondary small fw-bold text-uppercase px-2 mb-2" style={{ letterSpacing: '1px', fontSize: '11px' }}>Menu</span>
          
          <NavLink to="/dashboard" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-grid-fill"></i>
            <span>Dashboard</span>
          </NavLink>
          
          <NavLink to="/market" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-bar-chart-line-fill"></i>
            <span>Market</span>
          </NavLink>
          
          <NavLink to="/portfolio" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-briefcase-fill"></i>
            <span>Portfolio</span>
          </NavLink>
          
          <NavLink to="/transactions" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-journal-text"></i>
            <span>Transactions</span>
          </NavLink>
          
          <NavLink to="/profile" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-person-fill"></i>
            <span>Profile</span>
          </NavLink>

          {/* Admin Block */}
          {user && user.role === 'ADMIN' && (
            <div className="d-flex flex-column mt-4">
              <span className="text-secondary small fw-bold text-uppercase px-2 mb-2" style={{ letterSpacing: '1px', fontSize: '11px' }}>Administration</span>
              <NavLink to="/admin" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''} text-danger`}>
                <i className="bi bi-shield-lock-fill"></i>
                <span>Admin Dashboard</span>
              </NavLink>
            </div>
          )}
        </div>
      </div>

      {/* Logout Footer */}
      <div className="pt-3 border-top" style={{ borderColor: 'rgba(255,255,255,0.08) !important' }}>
        <button 
          onClick={logout}
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 rounded-3 py-2 border-0"
          style={{ transition: 'var(--transition-smooth)' }}
        >
          <i className="bi bi-box-arrow-left"></i>
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
export default Sidebar;
