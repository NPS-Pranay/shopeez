import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Landing = () => {
  const { user } = useAuth();

  // If already logged in, send them straight to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div style={{ 
      backgroundColor: '#070a13', 
      backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(13, 110, 253, 0.1) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(56, 189, 248, 0.1) 0%, transparent 40%)',
      minHeight: '100vh',
      color: '#f8fafc'
    }} className="d-flex flex-column justify-content-between">
      
      {/* Header */}
      <header className="container py-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-graph-up-arrow text-primary fs-2"></i>
            <span className="fw-bold fs-3 text-white" style={{ letterSpacing: '-0.5px' }}>ShopEZ Stocks</span>
          </div>
          <div className="d-flex gap-3">
            <Link to="/login" className="btn btn-link text-white text-decoration-none fw-medium">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-premium-primary px-4">Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container my-auto py-5">
        <div className="row align-items-center g-5">
          <div className="col-lg-6 text-center text-lg-start">
            <span className="badge bg-primary bg-opacity-25 text-primary border border-primary border-opacity-50 px-3 py-2 rounded-pill fw-semibold mb-3">
              <i className="bi bi-rocket-takeoff me-2"></i>Virtual Stock Trading Platform
            </span>
            <h1 className="display-4 fw-extrabold text-white mb-4" style={{ lineHeight: '1.15', letterSpacing: '-1.5px' }}>
              Master the Markets with Zero Risk
            </h1>
            <p className="lead text-secondary mb-5" style={{ fontSize: '1.15rem' }}>
              Practice trading popular equities using $10,000 in virtual portfolio cash. Analyze real-time trends, review performance history, and track progress using advanced interactive metrics.
            </p>
            <div className="d-flex flex-column flex-sm-row justify-content-center justify-content-lg-start gap-3">
              <Link to="/register" className="btn btn-primary btn-premium-primary btn-lg px-5 py-3">
                Create Free Account
              </Link>
              <Link to="/login" className="btn btn-outline-secondary btn-lg px-5 py-3 border-secondary text-white">
                Access Trading Suite
              </Link>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="position-relative p-2" style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '24px',
              boxShadow: '0 30px 60px rgba(0,0,0,0.8)'
            }}>
              <div className="card-glass p-4 text-white" style={{ border: 'none' }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="mb-0 fw-bold">Virtual Portfolio</h5>
                    <span className="small text-secondary">Demo account summary</span>
                  </div>
                  <span className="badge-profit">+14.65% Return</span>
                </div>

                <div className="mb-4">
                  <span className="small text-secondary text-uppercase d-block mb-1">Total Valuation</span>
                  <h2 className="display-6 fw-bold m-0">$11,465.30</h2>
                </div>

                {/* Stock Mock rows */}
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-center justify-content-between p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                    <div className="d-flex align-items-center gap-3">
                      <div className="rounded bg-primary bg-opacity-25 text-primary p-2 fw-bold" style={{ width: '40px', height: '40px', display: 'grid', placeItems: 'center' }}>AAPL</div>
                      <div>
                        <div className="fw-semibold">Apple Inc.</div>
                        <div className="small text-secondary">15 shares</div>
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold">$2,677.50</div>
                      <div className="text-success small"><i className="bi bi-caret-up-fill me-1"></i>+1.25%</div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                    <div className="d-flex align-items-center gap-3">
                      <div className="rounded bg-info bg-opacity-25 text-info p-2 fw-bold" style={{ width: '40px', height: '40px', display: 'grid', placeItems: 'center' }}>NVDA</div>
                      <div>
                        <div className="fw-semibold">NVIDIA Corp.</div>
                        <div className="small text-secondary">8 shares</div>
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold">$3,881.60</div>
                      <div className="text-success small"><i className="bi bi-caret-up-fill me-1"></i>+4.60%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container py-4 border-top border-secondary border-opacity-25 text-center text-secondary small">
        &copy; {new Date().getFullYear()} ShopEZ Stocks. Built for educational and practice purposes. No real currencies or assets are traded.
      </footer>
    </div>
  );
};
export default Landing;
