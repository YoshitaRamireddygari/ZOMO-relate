import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('relate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Synchronization properties to handle concurrent token refreshes
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Catch expired JWT token errors (401)
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      
      // If a refresh is already in progress, queue subsequent requests
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return API(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('relate_refresh_token');
      if (refreshToken) {
        try {
          // Perform refresh call using a clean Axios instance to prevent interceptor loops
          const res = await axios.post('http://localhost:8080/api/auth/refresh', {
            refreshToken,
          });

          const newAccessToken = res.data.data.token;
          const newRefreshToken = res.data.data.refreshToken;

          localStorage.setItem('relate_token', newAccessToken);
          localStorage.setItem('relate_refresh_token', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          
          processQueue(null, newAccessToken);
          isRefreshing = false;

          return API(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          isRefreshing = false;

          // If the refresh token is also invalid or expired, clear session variables and force login
          localStorage.removeItem('relate_token');
          localStorage.removeItem('relate_refresh_token');
          localStorage.removeItem('relate_current_user');
          window.location.href = '/login';

          return Promise.reject(refreshError);
        }
      } else {
        localStorage.removeItem('relate_token');
        localStorage.removeItem('relate_current_user');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default API;
