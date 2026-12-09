import axios from 'axios';
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 15000,
});
api.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    if (
      error.response?.status === 401 &&
      (!error.config.url.startsWith('/auth/') ||
        error.config.url === '/auth/me')
    )
      window.dispatchEvent(new Event('session-expired'));
    return Promise.reject(
      new Error(
        error.response?.data?.message || 'Unable to connect. Please try again.',
      ),
    );
  },
);
export default api;
