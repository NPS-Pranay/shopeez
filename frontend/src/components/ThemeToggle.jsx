import React from 'react';
import { useTheme } from '../hooks/useTheme';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="btn btn-outline-secondary d-flex align-items-center justify-content-center border-0 rounded-circle"
      style={{ width: '40px', height: '40px', color: 'var(--text-primary)', transition: 'var(--transition-smooth)' }}
      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
    >
      {theme === 'light' ? (
        <i className="bi bi-moon-fill fs-5"></i>
      ) : (
        <i className="bi bi-sun-fill fs-5 text-warning"></i>
      )}
    </button>
  );
};
export default ThemeToggle;
