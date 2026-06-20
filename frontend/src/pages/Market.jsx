import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStocks } from '../services/stockService';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import TradeModal from '../components/TradeModal';

export const Market = () => {
  const [stocks, setStocks] = useState([]);
  const [sectors, setSectors] = useState([]);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStocks, setTotalStocks] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Trade Modal control states
  const [selectedStock, setSelectedStock] = useState(null);
  const [modalType, setModalType] = useState('BUY');

  // Trigger search execution
  useEffect(() => {
    fetchStocksList();
  }, [search, sector, page]);

  const fetchStocksList = async () => {
    try {
      setLoading(true);
      const res = await getStocks(search, sector, page, 8);
      if (res.success) {
        setStocks(res.data.stocks);
        setSectors(res.data.sectors || []);
        setTotalPages(res.data.pagination.totalPages);
        setTotalStocks(res.data.pagination.totalStocks);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve market catalog.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTrade = (stock, type) => {
    setSelectedStock(stock);
    setModalType(type);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="container-fluid p-0">
      
      {/* Title */}
      <div className="mb-4">
        <h2 className="fw-bold m-0 text-gradient">Equities Market</h2>
        <p className="text-secondary small m-0">Explore and trade indices, equities, and tech assets.</p>
      </div>

      {error && <div className="alert alert-danger rounded-3">{error}</div>}

      {/* Filters block */}
      <div className="card-premium p-3 mb-4">
        <div className="row g-3 align-items-center">
          {/* Search bar */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0" style={{ borderColor: 'var(--border-color)' }}>
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control form-premium-control border-start-0"
                style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                placeholder="Search symbol or name..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1); // reset to page 1 on search
                }}
              />
            </div>
          </div>

          {/* Sector Selector */}
          <div className="col-12 col-md-4 col-lg-3">
            <select
              className="form-select form-premium-control"
              value={sector}
              onChange={(e) => {
                setSector(e.target.value);
                setPage(1); // reset to page 1 on sector filter
              }}
            >
              <option value="">All Sectors</option>
              {sectors.map((sec, idx) => (
                <option key={idx} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          <div className="col text-end text-secondary small">
            Displaying <span className="fw-semibold text-primary">{stocks.length}</span> of <span className="fw-semibold">{totalStocks}</span> stocks
          </div>
        </div>
      </div>

      {/* Main Stock Table */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '300px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading Catalog...</span>
          </div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-premium align-middle">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Company Name</th>
                <th>Sector</th>
                <th className="text-end">Current Price</th>
                <th className="text-end">Day Change</th>
                <th className="text-center">Trade Actions</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((stock) => (
                <tr key={stock._id}>
                  <td>
                    <Link to={`/stock/${stock._id}`} className="fw-bold text-primary text-decoration-none">
                      {stock.symbol}
                    </Link>
                  </td>
                  <td>
                    <div className="fw-medium">{stock.companyName}</div>
                  </td>
                  <td>
                    <span className="badge bg-secondary bg-opacity-25 text-secondary px-2.5 py-1.5 rounded-3 fw-medium" style={{ fontSize: '12px' }}>
                      {stock.sector}
                    </span>
                  </td>
                  <td className="text-end fw-bold">
                    {formatCurrency(stock.currentPrice)}
                  </td>
                  <td className="text-end">
                    <span className={stock.changePercent >= 0 ? 'badge-profit' : 'badge-loss'}>
                      <i className={`bi ${stock.changePercent >= 0 ? 'bi-caret-up-fill' : 'bi-caret-down-fill'} me-1`}></i>
                      {formatPercentage(stock.changePercent)}
                    </span>
                  </td>
                  <td className="text-center">
                    <div className="d-flex justify-content-center gap-2">
                      <button
                        onClick={() => handleOpenTrade(stock, 'BUY')}
                        className="btn btn-sm btn-premium-success px-3"
                      >
                        Buy
                      </button>
                      <button
                        onClick={() => handleOpenTrade(stock, 'SELL')}
                        className="btn btn-sm btn-premium-danger px-3"
                      >
                        Sell
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {stocks.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-secondary">
                    <i className="bi bi-search fs-2 d-block mb-2"></i>
                    No stocks match the search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination control footer */}
      {!loading && totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-4">
          <button
            className="btn btn-outline-secondary rounded-3 px-3"
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
          >
            <i className="bi bi-chevron-left me-1"></i>Previous
          </button>
          
          <span className="text-secondary small">
            Page <span className="fw-bold text-primary">{page}</span> of <span className="fw-bold">{totalPages}</span>
          </span>

          <button
            className="btn btn-outline-secondary rounded-3 px-3"
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
          >
            Next<i className="bi bi-chevron-right ms-1"></i>
          </button>
        </div>
      )}

      {/* Trade Dialog overlay */}
      {selectedStock && (
        <TradeModal
          stock={selectedStock}
          initialType={modalType}
          onClose={() => setSelectedStock(null)}
          onTradeSuccess={fetchStocksList}
        />
      )}
    </div>
  );
};
export default Market;
