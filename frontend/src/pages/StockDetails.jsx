import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getStockById } from '../services/stockService';
import { buyStock, sellStock, getPortfolio } from '../services/tradeService';
import { formatCurrency, formatPercentage, formatMarketCap, formatDate } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const StockDetails = () => {
  const { id } = useParams();
  const { user, updateWalletBalance } = useAuth();
  
  const [stock, setStock] = useState(null);
  const [ownedShares, setOwnedShares] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Side-panel trading card states
  const [tradeType, setTradeType] = useState('BUY'); // 'BUY' or 'SELL'
  const [quantity, setQuantity] = useState('');
  const [tradeLoading, setTradeLoading] = useState(false);
  const [tradeError, setTradeError] = useState('');
  const [tradeSuccess, setTradeSuccess] = useState('');

  useEffect(() => {
    fetchStockAndPortfolioData();
  }, [id]);

  const fetchStockAndPortfolioData = async () => {
    try {
      setLoading(true);
      const stockRes = await getStockById(id);
      if (stockRes.success) {
        setStock(stockRes.data);
      }

      // Check current holdings for this stock
      const portRes = await getPortfolio();
      if (portRes.success && portRes.data?.holdings) {
        const holding = portRes.data.holdings.find(h => h.stockId === stockRes.data._id);
        setOwnedShares(holding ? holding.quantity : 0);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve stock details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading stock details...</span>
        </div>
      </div>
    );
  }

  if (error || !stock) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger rounded-3">{error || 'Stock not found'}</div>
        <Link to="/market" className="btn btn-outline-secondary rounded-3"><i className="bi bi-arrow-left me-2"></i>Back to Market</Link>
      </div>
    );
  }

  // Interactive Chart config
  const chartLabels = stock.historicalData?.map(pt => formatDate(pt.date, false)) || [];
  const chartValues = stock.historicalData?.map(pt => pt.price) || [];

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        fill: true,
        label: `${stock.symbol} Price History`,
        data: chartValues,
        borderColor: stock.changePercent >= 0 ? '#10b981' : '#ef4444',
        backgroundColor: stock.changePercent >= 0 ? 'rgba(16, 185, 129, 0.06)' : 'rgba(239, 68, 68, 0.06)',
        tension: 0.25,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Price: ${formatCurrency(context.parsed.y)}`
        }
      }
    },
    scales: {
      y: { grid: { color: 'var(--border-color)' }, ticks: { color: 'var(--text-secondary)' } },
      x: { grid: { display: false }, ticks: { color: 'var(--text-secondary)' } }
    }
  };

  // Inline Trade Validation
  const qtyNum = parseInt(quantity) || 0;
  const totalCost = qtyNum * stock.currentPrice;

  const handleTradeSubmit = async (e) => {
    e.preventDefault();
    setTradeError('');
    setTradeSuccess('');

    if (qtyNum <= 0) {
      setTradeError('Quantity must be greater than zero');
      return;
    }

    if (tradeType === 'BUY') {
      if (totalCost > user.walletBalance) {
        setTradeError('Insufficient funds to complete purchase');
        return;
      }
    } else {
      if (qtyNum > ownedShares) {
        setTradeError(`Insufficient shares. You only own ${ownedShares}`);
        return;
      }
    }

    try {
      setTradeLoading(true);
      let response;
      if (tradeType === 'BUY') {
        response = await buyStock(stock._id, qtyNum);
      } else {
        response = await sellStock(stock._id, qtyNum);
      }

      if (response.success) {
        setTradeSuccess(response.message);
        updateWalletBalance(response.data.walletBalance);
        
        // Refresh local details
        setQuantity('');
        fetchStockAndPortfolioData();
      } else {
        setTradeError(response.message);
      }
    } catch (err) {
      setTradeError(err.response?.data?.message || 'Transaction failed');
    } finally {
      setTradeLoading(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      
      {/* Navigation header */}
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <Link to="/market" className="btn btn-outline-secondary border-0 d-inline-flex align-items-center gap-2 p-0 text-secondary" style={{ backgroundColor: 'transparent' }}>
          <i className="bi bi-arrow-left"></i>
          <span>Back to Market Catalog</span>
        </Link>
        <span className="small text-secondary">Last updated: {formatDate(stock.updatedAt)}</span>
      </div>

      {/* Stock Identity card */}
      <div className="card-premium p-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-12 col-md-8">
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <span className="fs-1 fw-bold text-white bg-primary bg-opacity-25 text-primary px-3 py-1 rounded-3">
                {stock.symbol}
              </span>
              <div>
                <h3 className="fw-bold m-0 text-white">{stock.companyName}</h3>
                <span className="text-secondary small">{stock.sector} Sector &bull; Common Stock</span>
              </div>
            </div>
          </div>
          
          <div className="col-12 col-md-4 text-md-end">
            <h1 className="fw-bold m-0">{formatCurrency(stock.currentPrice)}</h1>
            <span className={stock.changePercent >= 0 ? 'badge-profit' : 'badge-loss'}>
              <i className={`bi ${stock.changePercent >= 0 ? 'bi-caret-up-fill' : 'bi-caret-down-fill'} me-1`}></i>
              {formatPercentage(stock.changePercent)}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Chart + Trading Card Panel Grid */}
      <div className="row g-4">
        
        {/* Chart Panel */}
        <div className="col-12 col-lg-8">
          <div className="card-premium p-4 d-flex flex-column" style={{ height: '450px' }}>
            <h5 className="fw-bold mb-4">Price Performance History</h5>
            <div className="flex-grow-1" style={{ position: 'relative', minHeight: '300px' }}>
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Additional details */}
          <div className="card-premium p-4 mt-4">
            <h5 className="fw-bold mb-3">Key Equity Statistics</h5>
            <div className="row g-3">
              <div className="col-6 col-md-3">
                <span className="text-secondary small d-block mb-1">Market Capitalization</span>
                <span className="fw-semibold text-white">{formatMarketCap(stock.marketCap)}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="text-secondary small d-block mb-1">Trading Volume</span>
                <span className="fw-semibold text-white">{stock.volume.toLocaleString()}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="text-secondary small d-block mb-1">Asset Status</span>
                <span className="badge bg-success bg-opacity-25 text-success">Active / Tradable</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="text-secondary small d-block mb-1">Exchange</span>
                <span className="fw-semibold text-secondary">Virtual USD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Embedded Terminal trading card */}
        <div className="col-12 col-lg-4">
          <div className="card-premium p-4 h-100" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <h5 className="fw-bold mb-4 text-white">Execution Terminal</h5>

            {tradeError && <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">{tradeError}</div>}
            {tradeSuccess && <div className="alert alert-success py-2 px-3 small rounded-3 mb-3">{tradeSuccess}</div>}

            <form onSubmit={handleTradeSubmit}>
              {/* Tab Selector */}
              <div className="row g-0 mb-4 rounded-3 p-1" style={{ backgroundColor: 'var(--bg-primary)' }}>
                <div className="col-6">
                  <button
                    type="button"
                    className={`btn w-100 py-2 border-0 rounded-3 fw-bold ${tradeType === 'BUY' ? 'btn-success text-white' : 'text-secondary bg-transparent'}`}
                    onClick={() => { setTradeType('BUY'); setTradeError(''); setTradeSuccess(''); }}
                  >
                    Buy Shares
                  </button>
                </div>
                <div className="col-6">
                  <button
                    type="button"
                    className={`btn w-100 py-2 border-0 rounded-3 fw-bold ${tradeType === 'SELL' ? 'btn-danger text-white' : 'text-secondary bg-transparent'}`}
                    onClick={() => { setTradeType('SELL'); setTradeError(''); setTradeSuccess(''); }}
                  >
                    Sell Shares
                  </button>
                </div>
              </div>

              {/* Account Summary Cards */}
              <div className="card-glass p-3 mb-4 rounded-3 d-flex flex-column gap-2" style={{ backgroundColor: 'var(--bg-primary)' }}>
                <div className="d-flex justify-content-between small">
                  <span className="text-secondary">Buying Power</span>
                  <span className="fw-bold text-success">{formatCurrency(user.walletBalance)}</span>
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-secondary">Holdings Position</span>
                  <span className="fw-bold text-primary">{ownedShares} shares</span>
                </div>
              </div>

              {/* Share count Input */}
              <div className="mb-4">
                <label className="form-label small fw-medium text-secondary">Quantity</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className="form-control form-premium-control w-100"
                  placeholder="0"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    setTradeError('');
                  }}
                  required
                />
              </div>

              {/* Cost summary card */}
              <div className="d-flex justify-content-between align-items-center mb-4 py-2 border-top border-bottom" style={{ borderColor: 'var(--border-color) !important' }}>
                <span className="text-secondary fw-medium">Estimated {tradeType === 'BUY' ? 'Cost' : 'Earnings'}</span>
                <span className="fs-4 fw-bold text-primary">{formatCurrency(totalCost)}</span>
              </div>

              <button
                type="submit"
                className={`btn w-100 py-2.5 fw-bold ${tradeType === 'BUY' ? 'btn-premium-success' : 'btn-premium-danger'}`}
                disabled={tradeLoading}
              >
                {tradeLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Executing...
                  </>
                ) : (
                  tradeType === 'BUY' ? 'Place Buy Order' : 'Place Sell Order'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StockDetails;
