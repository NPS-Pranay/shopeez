import axios from 'axios';

export const getStocks = async (search = '', sector = '', page = 1, limit = 10) => {
  const response = await axios.get('/api/stocks', {
    params: { search, sector, page, limit }
  });
  return response.data;
};

export const getStockById = async (id) => {
  const response = await axios.get(`/api/stocks/${id}`);
  return response.data;
};

export const createStock = async (stockData) => {
  const response = await axios.post('/api/stocks', stockData);
  return response.data;
};

export const updateStock = async (id, stockData) => {
  const response = await axios.put(`/api/stocks/${id}`, stockData);
  return response.data;
};

export const deleteStock = async (id) => {
  const response = await axios.delete(`/api/stocks/${id}`);
  return response.data;
};
