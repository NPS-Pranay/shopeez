import axios from 'axios';

export const getUsers = async () => {
  const response = await axios.get('/api/admin/users');
  return response.data;
};

export const getTransactions = async () => {
  const response = await axios.get('/api/admin/transactions');
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await axios.delete(`/api/admin/user/${id}`);
  return response.data;
};

export const getPlatformAnalytics = async () => {
  const response = await axios.get('/api/admin/analytics');
  return response.data;
};
