import api from './api';
export const reportService = {
  get: (type, date) => api.get(`/reports/${type}`, { params: { date } }),
};
