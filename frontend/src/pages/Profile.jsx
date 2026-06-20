import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency, formatDate } from '../utils/formatters';
import axios from 'axios';

export const Profile = () => {
  const { user, updateWalletBalance } = useAuth();
  
  // Wallet Top-up state
  const [topupAmount, setTopupAmount] = useState('5000');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupSuccess, setTopupSuccess] = useState('');
  const [topupError, setTopupError] = useState('');

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdError, setPwdError] = useState('');

  const handleTopup = async (e) => {
    e.preventDefault();
    setTopupError('');
    setTopupSuccess('');

    const amt = parseFloat(topupAmount);
    if (isNaN(amt) || amt <= 0) {
      setTopupError('Please enter a valid positive number');
      return;
    }

    try {
      setTopupLoading(true);
      const res = await axios.post('/api/auth/topup', { amount: amt });
      if (res.data.success) {
        setTopupSuccess(res.data.message);
        // update context state
        updateWalletBalance(res.data.data.walletBalance);
      } else {
        setTopupError(res.data.message || 'Topup failed');
      }
    } catch (err) {
      setTopupError(err.response?.data?.message || 'Topup request failed');
    } finally {
      setTopupLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPwdError('New passwords do not match');
      return;
    }

    try {
      setPwdLoading(true);
      // Simulating password change API for security demo
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPwdSuccess('Password changed successfully! (Simulation)');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwdError('Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      
      {/* Title */}
      <div className="mb-4">
        <h2 className="fw-bold m-0 text-gradient">Trader Profile</h2>
        <p className="text-secondary small m-0">Manage your trader credentials and wallet balances.</p>
      </div>

      <div className="row g-4">
        {/* Left column: Profile Details & Wallet Top-up */}
        <div className="col-12 col-lg-6">
          
          {/* Identity details */}
          <div className="card-premium p-4 mb-4">
            <h5 className="fw-bold mb-4">Account Information</h5>
            
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="rounded-circle d-flex align-items-center justify-content-center text-white bg-primary fw-bold" style={{ width: '64px', height: '64px', fontSize: '24px' }}>
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="fw-bold text-white m-0">{user?.name}</h4>
                <span className="text-secondary small">{user?.email}</span>
                <div className="mt-1">
                  <span className={`badge ${user?.role === 'ADMIN' ? 'bg-danger' : 'bg-secondary'}`}>{user?.role}</span>
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-3 pt-3 border-top" style={{ borderColor: 'var(--border-color) !important' }}>
              <div className="d-flex justify-content-between">
                <span className="text-secondary small">Member Since</span>
                <span className="fw-medium text-white">{formatDate(user?.createdAt, false)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-secondary small">Virtual Portfolio Wallet</span>
                <span className="fw-bold text-success">{formatCurrency(user?.walletBalance)}</span>
              </div>
            </div>
          </div>

          {/* Topup Card */}
          <div className="card-premium p-4">
            <h5 className="fw-bold mb-3">Add Simulation Funds</h5>
            <p className="text-secondary small mb-4">Top up your wallet balance instantly to continue practicing stock acquisitions.</p>

            {topupSuccess && <div className="alert alert-success py-2 px-3 small rounded-3 mb-3">{topupSuccess}</div>}
            {topupError && <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">{topupError}</div>}

            <form onSubmit={handleTopup}>
              <div className="mb-4">
                <label className="form-label small text-secondary fw-semibold">Amount to Add (USD)</label>
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0" style={{ borderColor: 'var(--border-color)' }}>$</span>
                  <input
                    type="number"
                    min="1"
                    step="100"
                    className="form-control form-premium-control border-start-0"
                    placeholder="5000"
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-premium-success w-100 py-2 fw-semibold"
                disabled={topupLoading}
              >
                {topupLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Crediting Wallet...
                  </>
                ) : (
                  'Deposit Virtual Cash'
                )}
              </button>
            </form>
          </div>

        </div>

        {/* Right column: Change Password */}
        <div className="col-12 col-lg-6">
          <div className="card-premium p-4 h-100">
            <h5 className="fw-bold mb-4">Account Security</h5>
            <p className="text-secondary small mb-4">Change your account login password below.</p>

            {pwdSuccess && <div className="alert alert-success py-2 px-3 small rounded-3 mb-3">{pwdSuccess}</div>}
            {pwdError && <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">{pwdError}</div>}

            <form onSubmit={handlePasswordChange}>
              <div className="mb-3">
                <label className="form-label small text-secondary fw-semibold">Current Password</label>
                <input
                  type="password"
                  className="form-control form-premium-control w-100"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small text-secondary fw-semibold">New Password</label>
                <input
                  type="password"
                  className="form-control form-premium-control w-100"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small text-secondary fw-semibold">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control form-premium-control w-100"
                  placeholder="••••••••"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-premium-primary w-100 py-2.5 fw-semibold"
                disabled={pwdLoading}
              >
                {pwdLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Updating Password...
                  </>
                ) : (
                  'Change Password'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;
