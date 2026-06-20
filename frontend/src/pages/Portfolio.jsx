import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPortfolio } from '../services/tradeService';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import TradeModal from '../components/TradeModal';
import { Doughnut } from 'react-chartjs-2';

export const Portfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Trade Modal overlay triggers
  const [selectedStock, setSelectedStock] = useState(null);
  const [modalType, setModalType] = useState('BUY');

  useEffect(() => {
    fetchPortfolioDetails();
  }, []);

  const fetchPortfolioDetails = async () => {
    try {
      setLoading(true);
      const res = await getPortfolio();
      if (res.success) {
        setPortfolio(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve portfolio details.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTrade = (holding, type) => {
    // Re-pack holding item into Stock format for modal
    const stockPayload = {
      _id: holding.stockId,
      symbol: holding.symbol,
      companyName: holding.companyName,
      currentPrice: holding.currentPrice,
      sector: holding.sector || 'Other'
    };
    setSelectedStock(stockPayload);
    setModalType(type);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Securities Portfolio...</span>
        </div>
      </div>
    );
  }

  const holdings = portfolio?.holdings || [];
  const totalInvestment = portfolio?.totalInvestment || 0;
  const currentValue = portfolio?.currentValue || 0;
  const profitLoss = portfolio?.profitLoss || 0;
  const profitLossPercentage = totalInvestment > 0 ? (profitLoss / totalInvestment) * 100 : 0;

  // Sector doughnut metrics
  const sectorAllocations = {};
  holdings.forEach(h => {
    const sec = h.sector || 'Other';
    sectorAllocations[sec] = (sectorAllocations[sec] || 0) + h.currentValue;
  });

  const sectorChartData = {
    labels: Object.keys(sectorAllocations),
    datasets: [
      {
        data: Object.values(sectorAllocations),
        backgroundColor: [
          '#0d6efd',
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#8b5cf6',
          '#38bdf8',
          '#ec4899'
        ],
        borderWidth: 0
      }
    ]
  };

  return (
    <div className="container-fluid p-0">
      
      {/* Title */}
      <div className="mb-4">
        <h2 className="fw-bold m-0 text-gradient">Securities Portfolio</h2>
        <p className="text-secondary small m-0">Review your asset allocation, valuations, and cost basis statistics.</p>
      </div>

      {error && <div className="alert alert-danger rounded-3">{error}</div>}

      {/* Grid of counter cards */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4">
          <div className="card-premium p-4 h-100">
            <span className="text-secondary small fw-bold text-uppercase d-block mb-1">Current Holdings Value</span>
            <h2 className="fw-bold text-primary mb-2">{formatCurrency(currentValue)}</h2>
            <div className="text-secondary small">Total value of all open stock positions.</div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card-premium p-4 h-100">
            <span className="text-secondary small fw-bold text-uppercase d-block mb-1">Total Cost Basis</span>
            <h2 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>{formatCurrency(totalInvestment)}</h2>
            <div className="text-secondary small">Original amount invested to buy these shares.</div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card-premium p-4 h-100">
            <span className="text-secondary small fw-bold text-uppercase d-block mb-1">Cumulative Return (P&L)</span>
            <h2 className={`fw-bold mb-2 ${profitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
              {formatCurrency(profitLoss)}
            </h2>
            <div>
              {profitLoss >= 0 ? (
                <span className="badge-profit"><i className="bi bi-caret-up-fill me-1"></i>{formatPercentage(profitLossPercentage)}</span>
              ) : (
                <span className="badge-loss"><i className="bi bi-caret-down-fill me-1"></i>{formatPercentage(profitLossPercentage)}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Holdings Table + Doughnut Chart */}
      <div className="row g-4">
        
        {/* Table of Open Positions */}
        <div className="col-12 col-xl-8">
          <div className="card-premium p-4 h-100">
            <h5 className="fw-bold mb-4">Open Positions</h5>

            {holdings.length === 0 ? (
              <div className="text-center py-5 text-secondary">
                <i className="bi bi-briefcase fs-1 d-block mb-3"></i>
                <p className="m-0">Your portfolio is currently empty.</p>
                <Link to="/market" className="btn btn-primary btn-premium-primary rounded-3 mt-3">Browse Equities</Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-premium align-middle">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Quantity</th>
                      <th className="text-end">Avg Cost</th>
                      <th className="text-end">Current Price</th>
                      <th className="text-end">Total Valuation</th>
                      <th className="text-end">Gain / Loss</th>
                      <th className="text-center">Order Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h, idx) => (
                      <tr key={idx}>
                        <td>
                          <Link to={`/stock/${h.stockId}`} className="fw-bold text-primary text-decoration-none d-block">
                            {h.symbol}
                          </Link>
                          <span className="text-secondary small d-none d-md-inline">{h.companyName}</span>
                        </td>
                        <td>
                          <span className="fw-medium">{h.quantity}</span>
                        </td>
                        <td className="text-end">
                          {formatCurrency(h.averagePrice)}
                        </td>
                        <td className="text-end fw-semibold">
                          {formatCurrency(h.currentPrice)}
                        </td>
                        <td className="text-end fw-bold text-primary">
                          {formatCurrency(h.currentValue)}
                        </td>
                        <td className="text-end">
                          <span className={h.profitLoss >= 0 ? 'badge-profit' : 'badge-loss'}>
                            {formatCurrency(h.profitLoss)}
                          </span>
                        </td>
                        <td className="text-center">
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              onClick={() => handleOpenTrade(h, 'BUY')}
                              className="btn btn-sm btn-premium-success px-2 py-1"
                              title="Buy More"
                            >
                              Buy
                            </button>
                            <button
                              onClick={() => handleOpenTrade(h, 'SELL')}
                              className="btn btn-sm btn-premium-danger px-2 py-1"
                              title="Sell Shares"
                            >
                              Sell
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sector doughnut split */}
        {holdings.length > 0 && (
          <div className="col-12 col-xl-4">
            <div className="card-premium p-4 h-100 d-flex flex-column">
              <h5 className="fw-bold mb-4">Portfolio Allocations</h5>
              <div className="flex-grow-1 d-flex align-items-center justify-content-center" style={{ position: 'relative', minHeight: '260px' }}>
                <Doughnut
                  data={sectorChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { color: 'var(--text-secondary)', boxWidth: 12, padding: 15 }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Trade Modal popup overlays */}
      {selectedStock && (
        <TradeModal
          stock={selectedStock}
          initialType={modalType}
          onClose={() => setSelectedStock(null)}
          onTradeSuccess={fetchPortfolioDetails}
        />
      )}
    </div>
  );
};
export default Portfolio;
