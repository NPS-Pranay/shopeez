import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Register = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Form validations
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all inputs');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      const result = await register(name, email, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Registration failed. Make sure backend service is active.');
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
        maxWidth: '440px', 
        backgroundColor: '#121826',
        border: '1px solid rgba(255,255,255,0.06)'
      }}>
        {/* Header */}
        <div className="text-center mb-4">
          <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
            <i className="bi bi-graph-up-arrow text-primary fs-3"></i>
            <span className="fw-bold fs-4 text-white" style={{ letterSpacing: '-0.5px' }}>ShopEZ Stocks</span>
          </Link>
          <h4 className="fw-bold m-0 text-white">Create Account</h4>
          <span className="text-secondary small">Start practicing virtual equity trading today</span>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 border-0 bg-danger bg-opacity-25 text-danger">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name input */}
          <div className="mb-3">
            <label className="form-label small text-secondary fw-semibold">Trader Name</label>
            <input
              type="text"
              className="form-control form-premium-control w-100"
              style={{ backgroundColor: '#0b0f19', border: '1px solid rgba(255,255,255,0.08)' }}
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Email input */}
          <div className="mb-3">
            <label className="form-label small text-secondary fw-semibold">Email Address</label>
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

          {/* Password input */}
          <div className="row g-2 mb-4">
            <div className="col-6">
              <label className="form-label small text-secondary fw-semibold">Password</label>
              <input
                type="password"
                className="form-control form-premium-control w-100"
                style={{ backgroundColor: '#0b0f19', border: '1px solid rgba(255,255,255,0.08)' }}
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <label className="form-label small text-secondary fw-semibold">Confirm Password</label>
              <input
                type="password"
                className="form-control form-premium-control w-100"
                style={{ backgroundColor: '#0b0f19', border: '1px solid rgba(255,255,255,0.08)' }}
                placeholder="••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-premium-primary w-100 py-2.5 fw-semibold mb-3"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Creating Trader Account...
              </>
            ) : (
              'Create Trader Account'
            )}
          </button>
        </form>

        <div className="text-center text-secondary small mt-3">
          Already registered? <Link to="/login" className="text-primary fw-medium text-decoration-none">Sign In</Link>
        </div>
      </div>
    </div>
  );
};
export default Register;
