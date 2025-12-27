import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const assignmentsAPI = {
  getAll: () => api.get('/assignments'),
  getById: (id) => api.get(`/assignments/${id}`),
};

export const executeAPI = {
  executeQuery: (query, assignmentId) => 
    api.post('/execute', { query, assignmentId }),
};

export const hintsAPI = {
  getHint: (assignmentId, userQuery = '') => 
    api.post('/hints', { assignmentId, userQuery }),
};

export const authAPI = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
};

export const attemptsAPI = {
  saveAttempt: (assignmentId, query, success, error, rowCount) =>
    api.post('/attempts', { assignmentId, query, success, error, rowCount }),
  getAttempts: (assignmentId) =>
    api.get(`/attempts/assignment/${assignmentId}`),
  getUserAttempts: () =>
    api.get('/attempts/user'),
};

export default api;

