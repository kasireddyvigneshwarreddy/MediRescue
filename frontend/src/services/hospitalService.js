import api from './api';

export const hospitalService = {
  async list(params = {}) {
    const { data } = await api.get('/hospitals', { params });
    return data.data;
  },
  async listPage(params = {}) {
    const { data } = await api.get('/hospitals', { params });
    return data;
  },
  async getFilters() {
    const { data } = await api.get('/hospitals/filters');
    return data.data;
  },
  async getById(id) {
    const { data } = await api.get(`/hospitals/${id}`);
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/hospitals', payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/hospitals/${id}`, payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await api.delete(`/hospitals/${id}`);
    return data;
  },
};
