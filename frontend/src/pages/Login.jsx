import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Frontend validations
    if (!email || !password) {
      setError('Please enter all credentials');
      return;
    }

    try {
      setLoading(true);
      const result = await login(email, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Network connection failed. Make sure server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      backgroundColor: '#070a13',
      backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(13, 110, 253, 0.1) 0%, transparent 60%)',
      minHeight: '100vh',
      color: '#f8fafc'
    }} className="d-flex align-items-center justify-content-center p-3">
      
      <div className="card-premium p-4 w-100 animate-fade-in" style={{ 
        maxWidth: '420px', 
        backgroundColor: '#121826',
        border: '1px solid rgba(255,255,255,0.06)'
      }}>
        {/* Header */}
        <div className="text-center mb-4">
          <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
            <i className="bi bi-graph-up-arrow text-primary fs-3"></i>
            <span className="fw-bold fs-4 text-white" style={{ letterSpacing: '-0.5px' }}>ShopEZ Stocks</span>
          </Link>
          <h4 className="fw-bold m-0 text-white">Welcome Back</h4>
          <span className="text-secondary small">Access your stock simulation terminal</span>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 border-0 bg-danger bg-opacity-25 text-danger">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email input */}
          <div className="mb-3">
            <label className="form-label small text-secondary fw-semibold">Email Address</label>
            <div className="position-relative">
              <input
                type="email"
                className="form-control form-premium-control w-100"
                style={{ backgroundColor: '#0b0f19', border: '1px solid rgba(255,255,255,0.08)' }}
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div className="mb-4">
            <label className="form-label small text-secondary fw-semibold">Password</label>
            <input
              type="password"
              className="form-control form-premium-control w-100"
              style={{ backgroundColor: '#0b0f19', border: '1px solid rgba(255,255,255,0.08)' }}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-premium-primary w-100 py-2.5 fw-semibold mb-3"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Verifying Session...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="text-center text-secondary small mt-3">
          Don't have an account? <Link to="/register" className="text-primary fw-medium text-decoration-none">Sign Up</Link>
        </div>
      </div>
    </div>
  );
};
export default Login;
