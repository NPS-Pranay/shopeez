import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import { formatCurrency } from '../utils/formatters';

export const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg border-bottom px-4" style={{ 
      backgroundColor: 'var(--bg-secondary)', 
      borderColor: 'var(--border-color) !important',
      height: '70px',
      position: 'sticky',
      top: 0,
      zIndex: 99
    }}>
      <div className="container-fluid p-0">
        <Link className="navbar-brand d-flex align-items-center gap-2 d-lg-none" to="/dashboard">
          <i className="bi bi-graph-up-arrow text-primary fs-3"></i>
          <span className="fw-bold fs-4 text-primary" style={{ letterSpacing: '-0.5px' }}>ShopEZ Stocks</span>
        </Link>

        <div className="ms-auto d-flex align-items-center gap-3">
          {/* Wallet Balance Display */}
          {user && (
            <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 border" style={{ 
              backgroundColor: 'var(--bg-primary)',
              borderColor: 'var(--border-color) !important'
            }}>
              <i className="bi bi-wallet2 text-success"></i>
              <span className="text-secondary small fw-medium d-none d-sm-inline">Balance:</span>
              <span className="fw-bold text-success">{formatCurrency(user.walletBalance)}</span>
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Profile Dropdown */}
          {user && (
            <div className="dropdown">
              <button 
                className="btn btn-outline-secondary dropdown-toggle d-flex align-items-center gap-2 border-0" 
                type="button" 
                id="profileDropdown" 
                data-bs-toggle="dropdown" 
                aria-expanded="false"
                style={{ color: 'var(--text-primary)' }}
              >
                <div className="rounded-circle d-flex align-items-center justify-content-center text-white bg-primary fw-bold" style={{ width: '32px', height: '32px', fontSize: '14px' }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="d-none d-md-inline fw-medium">{user.name}</span>
              </button>
              <ul className="dropdown-menu dropdown-menu-end p-2 border shadow" aria-labelledby="profileDropdown" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <li className="px-3 py-2 border-bottom mb-1">
                  <div className="fw-semibold text-primary">{user.name}</div>
                  <div className="text-secondary small">{user.email}</div>
                  <span className={`badge mt-1 ${user.role === 'ADMIN' ? 'bg-danger' : 'bg-secondary'}`} style={{ fontSize: '10px' }}>{user.role}</span>
                </li>
                <li>
                  <Link className="dropdown-item rounded d-flex align-items-center gap-2 py-2" to="/profile" style={{ color: 'var(--text-primary)' }}>
                    <i className="bi bi-person text-secondary"></i> My Profile
                  </Link>
                </li>
                {user.role === 'ADMIN' && (
                  <li>
                    <Link className="dropdown-item rounded d-flex align-items-center gap-2 py-2 text-danger fw-semibold" to="/admin">
                      <i className="bi bi-shield-lock"></i> Admin Panel
                    </Link>
                  </li>
                )}
                <li><hr className="dropdown-divider" style={{ borderColor: 'var(--border-color)' }} /></li>
                <li>
                  <button 
                    onClick={logout} 
                    className="dropdown-item text-danger rounded d-flex align-items-center gap-2 py-2"
                  >
                    <i className="bi bi-box-arrow-right"></i> Sign Out
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
