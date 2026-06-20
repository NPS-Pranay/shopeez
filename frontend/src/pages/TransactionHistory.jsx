import React, { useState, useEffect } from 'react';
import { getTransactionHistory } from '../services/tradeService';
import { formatCurrency, formatDate } from '../utils/formatters';

export const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [type, setType] = useState(''); // '' (All), 'BUY', 'SELL'
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTrans, setTotalTrans] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, [page, type]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await getTransactionHistory(page, 10, type);
      if (res.success) {
        setTransactions(res.data.transactions);
        setTotalPages(res.data.pagination.totalPages);
        setTotalTrans(res.data.pagination.totalTransactions);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve transaction logs.');
    } finally {
      setLoading(false);
    }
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
        <h2 className="fw-bold m-0 text-gradient">Transaction History</h2>
        <p className="text-secondary small m-0">Review all buy and sell orders placed on this virtual account.</p>
      </div>

      {error && <div className="alert alert-danger rounded-3">{error}</div>}

      {/* Filter and summary bar */}
      <div className="card-premium p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-4 col-lg-3">
            <div className="d-flex align-items-center gap-2">
              <span className="text-secondary small fw-medium">Filter:</span>
              <select
                className="form-select form-premium-control py-1 px-3"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setPage(1); // Reset page to 1
                }}
              >
                <option value="">All Transactions</option>
                <option value="BUY">Buy Orders</option>
                <option value="SELL">Sell Orders</option>
              </select>
            </div>
          </div>
          
          <div className="col text-end text-secondary small">
            Total records: <span className="fw-semibold text-primary">{totalTrans}</span>
          </div>
        </div>
      </div>

      {/* Transactions list */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '260px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading logs...</span>
          </div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-premium align-middle">
            <thead>
              <tr>
                <th>Execution Date</th>
                <th>Symbol</th>
                <th>Type</th>
                <th className="text-end">Quantity</th>
                <th className="text-end">Execution Price</th>
                <th className="text-end">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, idx) => (
                <tr key={t._id || idx}>
                  <td>
                    <div className="fw-medium">{formatDate(t.createdAt)}</div>
                  </td>
                  <td>
                    <span className="fw-bold text-white bg-primary bg-opacity-25 text-primary px-2.5 py-1.5 rounded-3">
                      {t.symbol}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${t.transactionType === 'BUY' ? 'bg-success bg-opacity-25 text-success' : 'bg-danger bg-opacity-25 text-danger'} px-2.5 py-1.5 rounded-3 fw-bold`} style={{ fontSize: '11px' }}>
                      {t.transactionType}
                    </span>
                  </td>
                  <td className="text-end fw-semibold">
                    {t.quantity} shares
                  </td>
                  <td className="text-end">
                    {formatCurrency(t.purchasePrice)}
                  </td>
                  <td className="text-end fw-bold text-primary">
                    {formatCurrency(t.totalAmount)}
                  </td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-secondary">
                    <i className="bi bi-clock-history fs-2 d-block mb-2"></i>
                    No transaction entries found matching this criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination control */}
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
    </div>
  );
};
export default TransactionHistory;
