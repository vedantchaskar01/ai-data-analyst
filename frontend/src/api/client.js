import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'https://ai-data-analyst-do3u.onrender.com/api';

const apiClient = axios.create({
  baseURL: API_BASE,
});

export const fetchDbInfo = async () => {
  const { data } = await apiClient.get('/db-info');
  return data;
};

export const runQuery = async (query) => {
  const { data } = await apiClient.post('/query', { query });
  return data;
};
