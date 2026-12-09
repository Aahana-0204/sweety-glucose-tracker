import api from './api';
export const readingService = {
  list: (params = {}) => api.get('/readings', { params }),
  save: (data, id) =>
    id ? api.put(`/readings/${id}`, data) : api.post('/readings', data),
  remove: (id) => api.delete(`/readings/${id}`),
};
