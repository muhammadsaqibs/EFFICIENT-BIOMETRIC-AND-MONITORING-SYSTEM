import axios from 'axios';

// Configuration: Point to your Node.js Backend (Vite uses import.meta.env)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const resolveFileUrl = (relativePath) => {
  if (!relativePath) return '';
  const base = API_BASE_URL.replace(/\/api\/?$/, '');
  if (relativePath.startsWith('http')) return relativePath;
  return `${base}${relativePath.startsWith('/') ? '' : '/'}${relativePath}`;
};

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Create separate instance for face operations with longer timeout
// Face recognition can take 15-30 seconds depending on image size
const faceClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,  // 30 seconds for face operations
});

// Shared interceptor setup function
const setupInterceptors = (client) => {
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    console.log('REQUEST LOG:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      timeout: config.timeout,
      hasToken: !!token,
      isFormData: config.data instanceof FormData,
    });
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.code === 'ECONNABORTED') {
        console.error('⏱️ Request timeout:', {
          url: error.config?.url,
          timeout: error.config?.timeout,
          message: 'Request took too long - check backend status'
        });
      } else if (error.response?.status === 400) {
        console.error('400 Bad Request:', {
          url: error.config?.url,
          method: error.config?.method,
          message: error.response?.data?.message,
          error: error.response?.data?.error,
        });
      } else if (error.response?.status === 401) {
        console.error('401 Unauthorized:', error.response?.data?.message);
      }
      return Promise.reject(error);
    }
  );
};

// Setup interceptors for both clients
setupInterceptors(apiClient);
setupInterceptors(faceClient);

// ========================
// 🔐 AUTHENTICATION APIs
// ========================

export const authService = {
  /**
   * Sign up a new user
   * @param {Object} credentials - { username, email, password }
   * @returns {Promise} - { success: boolean, userId, message }
   */
  signup: (credentials) => {
    return apiClient.post('/auth/signup', credentials);
  },

  login: (username, password) => {
    return apiClient.post('/auth/login', { username, password });
  },

  logout: () => {
    localStorage.removeItem('authToken');
    return Promise.resolve();
  },

  // Get current user info
  getCurrentUser: () => {
    return apiClient.get('/auth/me');
  },
};

// ========================
// 👤 FACE VERIFICATION APIs
// ========================

export const faceService = {
  /**
   * Verify a face image against registered faces
   * @param {File | Blob} imageData - Image from webcam
   * @param {string} userId - Current user ID
   * @returns {Promise} - { status: "VALID" | "INVALID" | "NO_FACE", confidence: 0-100, timestamp }
   */
  verifyFace: (imageData, userId) => {
    const formData = new FormData();
    formData.append('image', imageData);
    formData.append('userId', userId);

    return faceClient.post('/verify-face', formData);
  },

  /**
   * Register a new face encoding
   * @param {File | Blob} imageData - Face image
   * @param {string} userId - User ID
   * @returns {Promise} - { success: boolean, encoding: [...], message }
   */
  registerFace: (imageData, userId) => {
    const formData = new FormData();
    formData.append('image', imageData);
    formData.append('userId', userId);

    return faceClient.post('/register-face', formData);
  },

  /**
   * Register face with ID card during signup
   * @param {File | Blob} idCardImage - ID card image
   * @param {File | Blob} faceImage - Face image
   * @param {string} userId - User ID
   * @returns {Promise} - { success: boolean, encoding: [...], message }
   */
  registerFaceWithIdCard: (idCardImage, faceImage, userId) => {
    const formData = new FormData();
    formData.append('idCard', idCardImage);
    formData.append('face', faceImage);
    formData.append('userId', userId);

    return faceClient.post('/register-face-with-idcard', formData);
  },

  /**
   * Report a suspicious face (unauthorized detection)
   * @param {File | Blob} imageData - Suspicious face image
   * @param {string} userId - User ID who was verified
   * @param {number} confidence - Confidence score
   * @returns {Promise} - { success: boolean, reportId, message }
   */
  reportSuspiciousFace: (imageData, userId, confidence) => {
    const formData = new FormData();
    formData.append('image', imageData);
    formData.append('userId', userId);
    formData.append('confidence', confidence);

    return apiClient.post('/report-suspicious-face', formData);
  },
};

// ========================
// 📊 LOGGING & EVENTS APIs
// ========================

export const eventService = {
  /**
   * Log a verification event
   * @param {Object} eventData - { userId, status: "VALID" | "INVALID" | "NO_FACE", timestamp, confidence }
   * @returns {Promise}
   */
  logEvent: (eventData) => {
    return apiClient.post('/log-event', eventData);
  },

  /**
   * Get event history for user
   * @param {string} userId - User ID
   * @param {number} limit - Number of events to fetch
   * @returns {Promise} - Array of events
   */
  getUserEvents: (userId, limit = 50) => {
    return apiClient.get(`/events/user/${userId}?limit=${limit}`);
  },

  /**
   * Get all events (Admin)
   * @param {Object} filters - { status, userId, dateRange }
   * @returns {Promise} - Array of events
   */
  getAllEvents: (filters = {}) => {
    return apiClient.get('/events/all', { params: filters });
  },
};

// ========================
// 📱 REAL-TIME MONITORING
// ========================

export const monitoringService = {
  /**
   * Get live monitoring data
   * @returns {Promise} - { activeUsers, failedAttempts, systemHealth }
   */
  getLiveStats: () => {
    return apiClient.get('/monitoring/stats');
  },

  /**
   * Get admin alerts
   * @returns {Promise} - Array of recent alerts
   */
  getAlerts: () => {
    return apiClient.get('/monitoring/alerts');
  },

  /**
   * Get suspicious faces detected by the system (Admin only)
   * @param {Object} filters - { date, userId, limit, offset }
   * @returns {Promise} - { faces: [...], total: number }
   */
  getSuspiciousFaces: (filters = {}) => {
    return apiClient.get('/monitoring/suspicious-faces', { params: filters });
  },

  getIncidents: (params = {}) => {
    return apiClient.get('/monitoring/incidents', { params });
  },

  getLogs: (params = {}) => {
    return apiClient.get('/monitoring/logs', { params });
  },

  /**
   * Delete a suspicious face record (Admin only)
   * @param {string} faceId - Suspicious face record ID
   * @returns {Promise} - { success: boolean }
   */
  deleteSuspiciousFace: (faceId) => {
    return apiClient.delete(`/monitoring/suspicious-faces/${faceId}`);
  },
};

// ========================
// 🛡️ ERROR HANDLING
// ========================

// Global error handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
