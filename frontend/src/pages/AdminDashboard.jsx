import React, { useState, useEffect } from 'react';
import { getUsers, getTransactions, deleteUser, getPlatformAnalytics } from '../services/adminService';
import { createStock, updateStock, deleteStock, getStocks } from '../services/stockService';
import { formatCurrency, formatDate } from '../utils/formatters';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, users, transactions, stocks

  // Global state variables
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [transList, setTransList] = useState([]);
  const [stocksList, setStocksList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Stock CRUD inputs
  const [newSymbol, setNewSymbol] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newSector, setNewSector] = useState('');
  const [newMarketCap, setNewMarketCap] = useState('');
  const [crudLoading, setCrudLoading] = useState(false);

  // Stock update inputs
  const [editingStockId, setEditingStockId] = useState(null);
  const [updatePriceVal, setUpdatePriceVal] = useState('');
  const [updateChangePercent, setUpdateChangePercent] = useState('');

  useEffect(() => {
    loadTabData();
  }, [activeTab]);

  const loadTabData = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMsg('');

      if (activeTab === 'analytics') {
        const res = await getPlatformAnalytics();
        if (res.success) setAnalytics(res.data);
      } else if (activeTab === 'users') {
        const res = await getUsers();
        if (res.success) setUsersList(res.data);
      } else if (activeTab === 'transactions') {
        const res = await getTransactions();
        if (res.success) setTransList(res.data);
      } else if (activeTab === 'stocks') {
        const res = await getStocks('', '', 1, 100);
        if (res.success) setStocksList(res.data.stocks);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load administrative details. Is the server active?');
    } finally {
      setLoading(false);
    }
  };

  // Trader Deletion
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? All their portfolio holdings and transactions will be permanently deleted.')) {
      return;
    }
    try {
      setLoading(true);
      const res = await deleteUser(userId);
      if (res.success) {
        setSuccessMsg(res.message);
        setUsersList(prev => prev.filter(u => u._id !== userId));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete user');
    } finally {
      setLoading(false);
    }
  };

  // Stock Creation
  const handleCreateStock = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setError('');

    if (!newSymbol || !newCompany || !newPrice || !newSector || !newMarketCap) {
      setError('Please fill in all stock attributes');
      return;
    }

    try {
      setCrudLoading(true);
      const res = await createStock({
        symbol: newSymbol,
        companyName: newCompany,
        currentPrice: parseFloat(newPrice),
        sector: newSector,
        marketCap: parseFloat(newMarketCap),
        volume: 1000000,
        changePercent: 0
      });

      if (res.success) {
        setSuccessMsg(`Successfully created stock ${res.data.symbol}`);
        setStocksList(prev => [...prev, res.data].sort((a, b) => a.symbol.localeCompare(b.symbol)));
        
        // Reset form
        setNewSymbol('');
        setNewCompany('');
        setNewPrice('');
        setNewSector('');
        setNewMarketCap('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to seed new stock definitions');
    } finally {
      setCrudLoading(false);
    }
  };

  // Stock price update
  const handleUpdatePrice = async (stockId) => {
    setSuccessMsg('');
    setError('');

    const priceNum = parseFloat(updatePriceVal);
    const changeNum = parseFloat(updateChangePercent) || 0;

    if (isNaN(priceNum) || priceNum < 0) {
      setError('Please input a valid price');
      return;
    }

    try {
      setCrudLoading(true);
      const res = await updateStock(stockId, {
        currentPrice: priceNum,
        changePercent: changeNum
      });

      if (res.success) {
        setSuccessMsg(`Successfully updated price for ${res.data.symbol}`);
        setStocksList(prev => prev.map(s => s._id === stockId ? res.data : s));
        setEditingStockId(null);
        setUpdatePriceVal('');
        setUpdateChangePercent('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update stock pricing');
    } finally {
      setCrudLoading(false);
    }
  };

  // Stock Deletion
  const handleDeleteStock = async (stockId) => {
    if (!window.confirm('Are you sure you want to delete this stock? Users owning this stock will see it as a deleted asset.')) {
      return;
    }
    try {
      setLoading(true);
      const res = await deleteStock(stockId);
      if (res.success) {
        setSuccessMsg(res.message);
        setStocksList(prev => prev.filter(s => s._id !== stockId));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      
      {/* Title */}
      <div className="mb-4">
        <h2 className="fw-bold m-0 text-danger"><i className="bi bi-shield-lock-fill me-2"></i>Administration Portal</h2>
        <p className="text-secondary small m-0">Secure control panel to audit users, manage equities, and review metrics.</p>
      </div>

      {error && <div className="alert alert-danger rounded-3 mb-3">{error}</div>}
      {successMsg && <div className="alert alert-success rounded-3 mb-3">{successMsg}</div>}

      {/* Tab Navigation header */}
      <div className="card-premium p-2 mb-4 d-flex gap-2 flex-wrap" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <button
          className={`btn ${activeTab === 'analytics' ? 'btn-primary btn-premium-primary' : 'btn-outline-secondary border-0 text-secondary'}`}
          onClick={() => setActiveTab('analytics')}
        >
          <i className="bi bi-pie-chart me-2"></i>Platform Analytics
        </button>
        <button
          className={`btn ${activeTab === 'users' ? 'btn-primary btn-premium-primary' : 'btn-outline-secondary border-0 text-secondary'}`}
          onClick={() => setActiveTab('users')}
        >
          <i className="bi bi-people me-2"></i>Trader Registry
        </button>
        <button
          className={`btn ${activeTab === 'transactions' ? 'btn-primary btn-premium-primary' : 'btn-outline-secondary border-0 text-secondary'}`}
          onClick={() => setActiveTab('transactions')}
        >
          <i className="bi bi-receipt me-2"></i>Transaction Log
        </button>
        <button
          className={`btn ${activeTab === 'stocks' ? 'btn-primary btn-premium-primary' : 'btn-outline-secondary border-0 text-secondary'}`}
          onClick={() => setActiveTab('stocks')}
        >
          <i className="bi bi-collection-play me-2"></i>Stock Catalog
        </button>
      </div>

      {/* Main Tab displays */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '300px' }}>
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading Admin Data...</span>
          </div>
        </div>
      ) : (
        <>
          {/* TAB: ANALYTICS */}
          {activeTab === 'analytics' && analytics && (
            <div className="animate-fade-in">
              <div className="row g-4 mb-4">
                <div className="col-6 col-md-3">
                  <div className="card-premium p-4 text-center">
                    <h5 className="text-secondary small text-uppercase mb-2">Total Traders</h5>
                    <h2 className="fw-bold text-white m-0">{analytics.metrics.users}</h2>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="card-premium p-4 text-center">
                    <h5 className="text-secondary small text-uppercase mb-2">Equities Listed</h5>
                    <h2 className="fw-bold text-white m-0">{analytics.metrics.stocks}</h2>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="card-premium p-4 text-center">
                    <h5 className="text-secondary small text-uppercase mb-2">Trades Placed</h5>
                    <h2 className="fw-bold text-white m-0">{analytics.metrics.transactions}</h2>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="card-premium p-4 text-center">
                    <h5 className="text-secondary small text-uppercase mb-2">Total Cash Traded</h5>
                    <h2 className="fw-bold text-success m-0">{formatCurrency(analytics.metrics.volume)}</h2>
                  </div>
                </div>
              </div>

              <div className="card-premium p-4">
                <h5 className="fw-bold mb-3">Equity Distribution by Industry</h5>
                <div className="table-responsive">
                  <table className="table table-premium m-0">
                    <thead>
                      <tr>
                        <th>Sector Name</th>
                        <th className="text-end">Assets Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.sectors.map((sec, idx) => (
                        <tr key={idx}>
                          <td><span className="fw-bold">{sec._id || 'Unclassified'}</span></td>
                          <td className="text-end fw-semibold text-primary">{sec.count} stocks</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TRADER REGISTRY */}
          {activeTab === 'users' && (
            <div className="table-responsive animate-fade-in">
              <table className="table table-premium align-middle">
                <thead>
                  <tr>
                    <th>Trader Name</th>
                    <th>Email Address</th>
                    <th>Account Role</th>
                    <th className="text-end">Wallet Cash</th>
                    <th>Registration Date</th>
                    <th className="text-center">Control</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u) => (
                    <tr key={u._id}>
                      <td className="fw-bold">{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'ADMIN' ? 'bg-danger text-white' : 'bg-secondary bg-opacity-25 text-secondary'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="text-end fw-bold text-success">{formatCurrency(u.walletBalance)}</td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td className="text-center">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="btn btn-sm btn-outline-danger border-0 rounded-3"
                          disabled={u.role === 'ADMIN'}
                          title="Delete Trader Account"
                        >
                          <i className="bi bi-trash-fill"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB: TRANSACTION LOG */}
          {activeTab === 'transactions' && (
            <div className="table-responsive animate-fade-in">
              <table className="table table-premium align-middle">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Trader Identity</th>
                    <th>Symbol</th>
                    <th>Trade Type</th>
                    <th className="text-end">Quantity</th>
                    <th className="text-end">Unit Price</th>
                    <th className="text-end">Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transList.map((t, idx) => (
                    <tr key={t._id || idx}>
                      <td>{formatDate(t.createdAt)}</td>
                      <td>
                        <div className="fw-bold">{t.userId?.name || 'Deleted User'}</div>
                        <span className="text-secondary small">{t.userId?.email || 'N/A'}</span>
                      </td>
                      <td>
                        <span className="fw-bold text-white bg-primary bg-opacity-25 text-primary px-2.5 py-1.5 rounded-3">
                          {t.symbol}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${t.transactionType === 'BUY' ? 'bg-success bg-opacity-25 text-success' : 'bg-danger bg-opacity-25 text-danger'} fw-bold`}>
                          {t.transactionType}
                        </span>
                      </td>
                      <td className="text-end fw-semibold">{t.quantity} shrs</td>
                      <td className="text-end">{formatCurrency(t.purchasePrice)}</td>
                      <td className="text-end fw-bold text-primary">{formatCurrency(t.totalAmount)}</td>
                    </tr>
                  ))}

                  {transList.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-secondary">
                        <i className="bi bi-journal-text fs-2 d-block mb-2"></i>
                        No transactions have occurred on this system yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB: STOCK CATALOG */}
          {activeTab === 'stocks' && (
            <div className="row g-4 animate-fade-in">
              {/* Left Column: Create new stock */}
              <div className="col-12 col-lg-4">
                <div className="card-premium p-4">
                  <h5 className="fw-bold mb-4">List New Equity</h5>
                  <form onSubmit={handleCreateStock}>
                    <div className="mb-3">
                      <label className="form-label small text-secondary fw-semibold">Stock Symbol</label>
                      <input
                        type="text"
                        className="form-control form-premium-control"
                        placeholder="e.g. NFLX"
                        value={newSymbol}
                        onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small text-secondary fw-semibold">Company Name</label>
                      <input
                        type="text"
                        className="form-control form-premium-control"
                        placeholder="e.g. Netflix Inc."
                        value={newCompany}
                        onChange={(e) => setNewCompany(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small text-secondary fw-semibold">Initial Price (USD)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.1"
                        className="form-control form-premium-control"
                        placeholder="450.00"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small text-secondary fw-semibold">Sector Category</label>
                      <input
                        type="text"
                        className="form-control form-premium-control"
                        placeholder="e.g. Technology"
                        value={newSector}
                        onChange={(e) => setNewSector(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-4">
                      <label className="form-label small text-secondary fw-semibold">Market Capitalization (USD)</label>
                      <input
                        type="number"
                        className="form-control form-premium-control"
                        placeholder="e.g. 195000000000"
                        value={newMarketCap}
                        onChange={(e) => setNewMarketCap(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary btn-premium-primary w-100 py-2"
                      disabled={crudLoading}
                    >
                      {crudLoading ? 'Listing Asset...' : 'List Stock Asset'}
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: List & Edit existing stocks */}
              <div className="col-12 col-lg-8">
                <div className="card-premium p-4 h-100">
                  <h5 className="fw-bold mb-4">Listed Stocks Editor</h5>
                  <div className="table-responsive">
                    <table className="table table-premium align-middle">
                      <thead>
                        <tr>
                          <th>Symbol</th>
                          <th>Company</th>
                          <th className="text-end">Price</th>
                          <th className="text-end">Day %</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stocksList.map((s) => (
                          <tr key={s._id}>
                            <td><span className="fw-bold text-white">{s.symbol}</span></td>
                            <td><span className="small text-secondary">{s.companyName}</span></td>
                            <td className="text-end fw-bold">
                              {editingStockId === s._id ? (
                                <input
                                  type="number"
                                  step="0.01"
                                  className="form-control form-control-sm text-end form-premium-control d-inline-block"
                                  style={{ width: '90px' }}
                                  value={updatePriceVal}
                                  placeholder={s.currentPrice}
                                  onChange={(e) => setUpdatePriceVal(e.target.value)}
                                />
                              ) : (
                                formatCurrency(s.currentPrice)
                              )}
                            </td>
                            <td className="text-end">
                              {editingStockId === s._id ? (
                                <input
                                  type="number"
                                  step="0.01"
                                  className="form-control form-control-sm text-end form-premium-control d-inline-block"
                                  style={{ width: '80px' }}
                                  value={updateChangePercent}
                                  placeholder={s.changePercent}
                                  onChange={(e) => setUpdateChangePercent(e.target.value)}
                                />
                              ) : (
                                <span className={s.changePercent >= 0 ? 'text-success' : 'text-danger'}>
                                  {s.changePercent >= 0 ? '+' : ''}{s.changePercent.toFixed(2)}%
                                </span>
                              )}
                            </td>
                            <td className="text-center">
                              <div className="d-flex justify-content-center gap-2">
                                {editingStockId === s._id ? (
                                  <>
                                    <button
                                      onClick={() => handleUpdatePrice(s._id)}
                                      className="btn btn-sm btn-success px-2.5 py-1"
                                      disabled={crudLoading}
                                    >
                                      Save
                                    </button>
                                    <button
                                      onClick={() => { setEditingStockId(null); setUpdatePriceVal(''); setUpdateChangePercent(''); }}
                                      className="btn btn-sm btn-outline-secondary px-2.5 py-1"
                                      disabled={crudLoading}
                                    >
                                      X
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      onClick={() => { setEditingStockId(s._id); setUpdatePriceVal(s.currentPrice); setUpdateChangePercent(s.changePercent); }}
                                      className="btn btn-sm btn-outline-primary px-2.5 py-1"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteStock(s._id)}
                                      className="btn btn-sm btn-outline-danger border-0 rounded-circle"
                                      title="Delete Stock Asset"
                                    >
                                      <i className="bi bi-trash-fill"></i>
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default AdminDashboard;
