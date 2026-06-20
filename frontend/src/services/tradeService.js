import axios from 'axios';

export const buyStock = async (stockId, quantity) => {
  const response = await axios.post('/api/trade/buy', { stockId, quantity });
  return response.data;
};

export const sellStock = async (stockId, quantity) => {
  const response = await axios.post('/api/trade/sell', { stockId, quantity });
  return response.data;
};

export const getPortfolio = async () => {
  const response = await axios.get('/api/portfolio');
  return response.data;
};

export const getTransactionHistory = async (page = 1, limit = 10, type = '') => {
  const response = await axios.get('/api/portfolio/history', {
    params: { page, limit, type }
  });
  return response.data;
};
