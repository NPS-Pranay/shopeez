import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { buyStock, sellStock } from '../services/tradeService';
import { formatCurrency } from '../utils/formatters';

export const TradeModal = ({ stock, initialType = 'BUY', onClose, onTradeSuccess }) => {
  const { user, updateWalletBalance } = useAuth();
  const [tradeType, setTradeType] = useState(initialType); // 'BUY' or 'SELL'
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [ownedShares, setOwnedShares] = useState(0);

  useEffect(() => {
    // If user holds this stock, fetch owned shares from portfolio
    const fetchOwnedShares = async () => {
      try {
        const response = await fetch('/api/portfolio');
        const data = await response.json();
        if (data.success && data.data?.holdings) {
          const holding = data.data.holdings.find(h => h.stockId === stock._id);
          setOwnedShares(holding ? holding.quantity : 0);
        }
      } catch (err) {
        console.error('Failed to get owned shares', err);
      }
    };
    if (user && stock) {
      fetchOwnedShares();
    }
  }, [stock, user]);

  if (!stock) return null;

  const currentPrice = stock.currentPrice;
  const qtyNum = parseInt(quantity) || 0;
  const totalCost = qtyNum * currentPrice;

  // Input Validation
  const validateTrade = () => {
    if (qtyNum <= 0) {
      return 'Quantity must be a positive integer';
    }
    if (tradeType === 'BUY') {
      if (totalCost > user.walletBalance) {
        return `Insufficient funds. Cost: ${formatCurrency(totalCost)}, Available: ${formatCurrency(user.walletBalance)}`;
      }
    } else {
      if (qtyNum > ownedShares) {
        return `Insufficient shares. Owned: ${ownedShares}, Tried to sell: ${qtyNum}`;
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationError = validateTrade();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      let response;
      if (tradeType === 'BUY') {
        response = await buyStock(stock._id, qtyNum);
      } else {
        response = await sellStock(stock._id, qtyNum);
      }

      if (response.success) {
        setSuccessMsg(response.message);
        // Update wallet balance in global auth context immediately
        updateWalletBalance(response.data.walletBalance);
        
        // Update local owned shares
        if (tradeType === 'BUY') {
          setOwnedShares(prev => prev + qtyNum);
        } else {
          setOwnedShares(prev => prev - qtyNum);
        }
        
        setQuantity('');
        
        // Notify parent to update details
        if (onTradeSuccess) {
          onTradeSuccess();
        }
      } else {
        setError(response.message || 'Transaction failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop d-flex align-items-center justify-content-center" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      zIndex: 1050,
      backdropFilter: 'blur(4px)'
    }}>
      <div className="card-premium animate-fade-in p-4 mx-3" style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="m-0 fw-bold">Trade {stock.symbol}</h4>
          <button onClick={onClose} className="btn-close" style={{ filter: 'var(--text-primary) === "#f8fafc" ? "invert(1)" : "none"' }}></button>
        </div>

        <div className="mb-3 text-secondary small">
          {stock.companyName} &bull; {stock.sector}
        </div>

        {/* Tab Toggle between BUY/SELL */}
        <div className="row g-0 mb-4 rounded-3 p-1" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <div className="col-6">
            <button
              type="button"
              className={`btn w-100 py-2 border-0 rounded-3 fw-bold ${tradeType === 'BUY' ? 'btn-success text-white' : 'text-secondary bg-transparent'}`}
              onClick={() => { setTradeType('BUY'); setError(''); setSuccessMsg(''); }}
            >
              Buy
            </button>
          </div>
          <div className="col-6">
            <button
              type="button"
              className={`btn w-100 py-2 border-0 rounded-3 fw-bold ${tradeType === 'SELL' ? 'btn-danger text-white' : 'text-secondary bg-transparent'}`}
              onClick={() => { setTradeType('SELL'); setError(''); setSuccessMsg(''); }}
            >
              Sell
            </button>
          </div>
        </div>

        {/* Alert States */}
        {error && <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">{error}</div>}
        {successMsg && <div className="alert alert-success py-2 px-3 small rounded-3 mb-3">{successMsg}</div>}

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          {/* Key Metrics */}
          <div className="card-glass p-3 mb-4 rounded-3 d-flex flex-column gap-2" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="d-flex justify-content-between small">
              <span className="text-secondary">Current Price</span>
              <span className="fw-bold">{formatCurrency(currentPrice)}</span>
            </div>
            <div className="d-flex justify-content-between small">
              <span className="text-secondary">Available Cash</span>
              <span className="fw-bold text-success">{formatCurrency(user.walletBalance)}</span>
            </div>
            <div className="d-flex justify-content-between small">
              <span className="text-secondary">Shares Owned</span>
              <span className="fw-bold">{ownedShares} shares</span>
            </div>
          </div>

          {/* Inputs */}
          <div className="mb-4">
            <label className="form-label small fw-medium text-secondary">Number of Shares</label>
            <input
              type="number"
              min="1"
              step="1"
              className="form-control form-premium-control w-100"
              placeholder="0"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                setError('');
              }}
              required
            />
          </div>

          {/* Total Calculation */}
          <div className="d-flex justify-content-between align-items-center mb-4 py-2 border-top border-bottom" style={{ borderColor: 'var(--border-color) !important' }}>
            <span className="text-secondary fw-medium">Estimated {tradeType === 'BUY' ? 'Cost' : 'Earnings'}</span>
            <span className="fs-4 fw-bold text-primary">{formatCurrency(totalCost)}</span>
          </div>

          {/* Buttons */}
          <div className="d-flex gap-3 justify-content-end">
            <button
              type="button"
              className="btn btn-outline-secondary rounded-3 px-4"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`btn px-4 ${tradeType === 'BUY' ? 'btn-premium-success' : 'btn-premium-danger'}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Processing...
                </>
              ) : (
                tradeType === 'BUY' ? 'Place Buy Order' : 'Place Sell Order'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default TradeModal;
