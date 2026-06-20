import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getPortfolio, getTransactionHistory } from '../services/tradeService';
import { getStocks } from '../services/stockService';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register ChartJS plugins
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Dashboard = () => {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [recentTrades, setRecentTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Load Portfolio details
        const portRes = await getPortfolio();
        if (portRes.success) {
          setPortfolio(portRes.data);
        }

        // Load Stock list (all stocks for top gainers/losers)
        const stockRes = await getStocks('', '', 1, 100);
        if (stockRes.success) {
          setStocks(stockRes.data.stocks);
        }

        // Load Transaction log (first 4 records)
        const transRes = await getTransactionHistory(1, 4);
        if (transRes.success) {
          setRecentTrades(transRes.data.transactions);
        }
      } catch (err) {
        console.error('Error fetching dashboard metrics', err);
        setError('Could not load dashboard data. Check backend service.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Dashboard...</span>
        </div>
      </div>
    );
  }

  // Aggregate statistics
  const cashBalance = user?.walletBalance || 0;
  const holdingsValue = portfolio?.currentValue || 0;
  const totalPortfolioValue = cashBalance + holdingsValue;
  const profitLoss = portfolio?.profitLoss || 0;
  const totalInvestment = portfolio?.totalInvestment || 0;
  const profitLossPercentage = totalInvestment > 0 ? (profitLoss / totalInvestment) * 100 : 0;

  // Sorting for Gainers/Losers
  const sortedStocks = [...stocks].sort((a, b) => b.changePercent - a.changePercent);
  const topGainers = sortedStocks.slice(0, 3);
  const topLosers = [...sortedStocks].reverse().slice(0, 3);

  // Sector Doughnut chart data
  const sectorCounts = {};
  portfolio?.holdings?.forEach(holding => {
    const sec = holding.sector || 'Other';
    const val = holding.currentValue || 0;
    sectorCounts[sec] = (sectorCounts[sec] || 0) + val;
  });

  const hasHoldings = Object.keys(sectorCounts).length > 0;

  const sectorChartData = {
    labels: hasHoldings ? Object.keys(sectorCounts) : ['No Holdings'],
    datasets: [
      {
        data: hasHoldings ? Object.values(sectorCounts) : [1],
        backgroundColor: hasHoldings ? [
          '#0d6efd',
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#8b5cf6',
          '#38bdf8',
          '#ec4899'
        ] : ['#334155'],
        borderWidth: 0
      }
    ]
  };

  // Mock general index trend for the S&P 500 line chart
  const indexChartData = {
    labels: ['10 Days Ago', '8 Days Ago', '6 Days Ago', '4 Days Ago', '2 Days Ago', 'Today'],
    datasets: [
      {
        fill: true,
        label: 'ShopEZ Benchmark Trend',
        data: [4200, 4240, 4210, 4280, 4310, 4350],
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13, 110, 253, 0.08)',
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 3
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: { display: true, grid: { color: 'var(--border-color)' } },
      x: { display: true, grid: { display: false } }
    }
  };

  return (
    <div className="container-fluid p-0">
      {error && <div className="alert alert-danger rounded-3">{error}</div>}

      {/* Page Title */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-gradient">Trader Dashboard</h2>
          <p className="text-secondary small m-0">Welcome back, {user?.name}. Here is your market standing.</p>
        </div>
        <Link to="/market" className="btn btn-primary btn-premium-primary rounded-3">
          <i className="bi bi-graph-up me-2"></i>Trade Stocks
        </Link>
      </div>

      {/* Counters Grid */}
      <div className="row g-4 mb-4">
        {/* Net Worth */}
        <div className="col-12 col-md-4">
          <div className="card-premium p-4 h-100">
            <span className="text-secondary small fw-bold text-uppercase d-block mb-1">Net Portfolio Valuation</span>
            <h2 className="fw-bold text-primary mb-2">{formatCurrency(totalPortfolioValue)}</h2>
            <div className="text-secondary small">
              Cash: <span className="fw-semibold text-success">{formatCurrency(cashBalance)}</span> &bull; Securities: <span className="fw-semibold">{formatCurrency(holdingsValue)}</span>
            </div>
          </div>
        </div>

        {/* Profit/Loss */}
        <div className="col-12 col-md-4">
          <div className="card-premium p-4 h-100">
            <span className="text-secondary small fw-bold text-uppercase d-block mb-1">Aggregate Return (P&L)</span>
            <h2 className={`fw-bold mb-2 ${profitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
              {formatCurrency(profitLoss)}
            </h2>
            <div className="small">
              {profitLoss >= 0 ? (
                <span className="badge-profit"><i className="bi bi-arrow-up-right me-1"></i>{formatPercentage(profitLossPercentage)}</span>
              ) : (
                <span className="badge-loss"><i className="bi bi-arrow-down-left me-1"></i>{formatPercentage(profitLossPercentage)}</span>
              )}
              <span className="text-secondary ms-2 small">Total Invested: {formatCurrency(totalInvestment)}</span>
            </div>
          </div>
        </div>

        {/* Buying Power */}
        <div className="col-12 col-md-4">
          <div className="card-premium p-4 h-100">
            <span className="text-secondary small fw-bold text-uppercase d-block mb-1">Buying Power (Cash)</span>
            <h2 className="fw-bold text-success mb-2">{formatCurrency(cashBalance)}</h2>
            <div className="text-secondary small">
              Available immediately for mock market purchases.
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-8">
          <div className="card-premium p-4" style={{ height: '380px' }}>
            <h5 className="fw-bold mb-3">Market Benchmark Trend</h5>
            <div className="h-100" style={{ minHeight: '260px', position: 'relative' }}>
              <Line data={indexChartData} options={chartOptions} />
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card-premium p-4 d-flex flex-column" style={{ height: '380px' }}>
            <h5 className="fw-bold mb-3">Securities Sector Distribution</h5>
            <div className="flex-grow-1 d-flex align-items-center justify-content-center" style={{ position: 'relative', minHeight: '180px' }}>
              <Doughnut
                data={sectorChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { color: 'var(--text-secondary)', boxWidth: 12 } } }
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Gainers, Losers and Transaction Log */}
      <div className="row g-4">
        {/* Gainers/Losers Summary */}
        <div className="col-12 col-lg-6">
          <div className="card-premium p-4 h-100">
            <h5 className="fw-bold mb-4">Market Movers</h5>
            <div className="row g-3">
              {/* Gainers */}
              <div className="col-6">
                <h6 className="text-success small fw-bold text-uppercase mb-3"><i className="bi bi-caret-up-fill me-1"></i>Top Gainers</h6>
                <div className="d-flex flex-column gap-2">
                  {topGainers.map(s => (
                    <Link key={s._id} to={`/stock/${s._id}`} className="d-flex justify-content-between p-2 rounded-3 text-decoration-none bg-primary bg-opacity-25" style={{ color: 'var(--text-primary)' }}>
                      <span className="fw-bold">{s.symbol}</span>
                      <span className="text-success fw-semibold">{formatPercentage(s.changePercent)}</span>
                    </Link>
                  ))}
                  {topGainers.length === 0 && <span className="small text-secondary">No stocks seeded</span>}
                </div>
              </div>

              {/* Losers */}
              <div className="col-6">
                <h6 className="text-danger small fw-bold text-uppercase mb-3"><i className="bi bi-caret-down-fill me-1"></i>Top Losers</h6>
                <div className="d-flex flex-column gap-2">
                  {topLosers.map(s => (
                    <Link key={s._id} to={`/stock/${s._id}`} className="d-flex justify-content-between p-2 rounded-3 text-decoration-none bg-primary bg-opacity-25" style={{ color: 'var(--text-primary)' }}>
                      <span className="fw-bold">{s.symbol}</span>
                      <span className="text-danger fw-semibold">{formatPercentage(s.changePercent)}</span>
                    </Link>
                  ))}
                  {topLosers.length === 0 && <span className="small text-secondary">No stocks seeded</span>}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="col-12 col-lg-6">
          <div className="card-premium p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold m-0">Recent Activity</h5>
              <Link to="/transactions" className="small text-primary text-decoration-none fw-medium">View All &rarr;</Link>
            </div>

            <div className="d-flex flex-column gap-3">
              {recentTrades.map((t, idx) => (
                <div key={t._id || idx} className="d-flex align-items-center justify-content-between p-2 rounded-3" style={{ backgroundColor: 'var(--bg-primary)' }}>
                  <div>
                    <span className={`badge me-2 ${t.transactionType === 'BUY' ? 'bg-success bg-opacity-25 text-success' : 'bg-danger bg-opacity-25 text-danger'}`}>
                      {t.transactionType}
                    </span>
                    <span className="fw-bold">{t.symbol}</span>
                    <span className="text-secondary small ms-2">{t.quantity} shrs &bull; {formatCurrency(t.purchasePrice)}</span>
                  </div>
                  <div className="fw-bold text-end">
                    {formatCurrency(t.totalAmount)}
                  </div>
                </div>
              ))}
              {recentTrades.length === 0 && (
                <div className="text-center py-4 text-secondary small">
                  <i className="bi bi-clock-history fs-3 d-block mb-2"></i>
                  No transaction logs found. Go to Market to place your first trade!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
