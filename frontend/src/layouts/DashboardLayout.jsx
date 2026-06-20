import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export const DashboardLayout = () => {
  return (
    <div className="d-flex w-100" style={{ minHeight: '100vh' }}>
      {/* Sidebar - hidden on screens < 992px */}
      <div className="d-none d-lg-block">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <Navbar />
        
        {/* Main View Area */}
        <main className="flex-grow-1 p-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <div className="container-fluid p-0 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
export default DashboardLayout;
