import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    if (error.response?.status === 429) {
      throw new Error('Too many requests. Please wait a moment and try again.');
    }
    
    if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    }
    
    throw error;
  }
);

// Dashboard API method
export const dashboardAPI = {
  // Get user dashboard data
  getDashboard: async () => {
    const response = await api.get('/auth/dashboard');
    return response.data;
  }
};

// Authentication API methods
export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  }
};

// Assignment API methods
export const assignmentAPI = {
  // Get all assignments
  getAll: async () => {
    const response = await api.get('/assignments');
    return response.data;
  },

  // Get specific assignment by ID
  getById: async (id) => {
    const response = await api.get(`/assignments/${id}`);
    return response.data;
  },

  // Save user progress
  saveProgress: async (progressData) => {
    const response = await api.post('/assignments/progress', progressData);
    return response.data;
  },

  // Get user progress for assignment
  getProgress: async (assignmentId) => {
    const response = await api.get(`/assignments/${assignmentId}/progress`);
    return response.data;
  }
};

// Query API methods
export const queryAPI = {
  // Execute SQL query
  execute: async (queryData) => {
    const response = await api.post('/query/execute', queryData);
    return response.data;
  },

  // Setup sample data for assignment
  setupSampleData: async (setupData) => {
    const response = await api.post('/query/setup', setupData);
    return response.data;
  },

  // Get LLM hint
  getHint: async (hintData) => {
    const response = await api.post('/query/hint', hintData);
    return response.data;
  }
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Backend server is not responding');
  }
};

export default api;