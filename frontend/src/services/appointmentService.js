import api from './api';

export const appointmentService = {
  async create(payload) {
    const { data } = await api.post('/appointments', payload);
    return data.data;
  },
  async getMine() {
    const { data } = await api.get('/appointments/my');
    return data.data;
  },
  async listAll(params = {}) {
    const { data } = await api.get('/appointments', { params });
    return data.data;
  },
  async listAllPage(params = {}) {
    const { data } = await api.get('/appointments', { params });
    return data;
  },
  async getCalendar(id) {
    const response = await api.get(`/appointments/${id}/calendar`, { responseType: 'blob' });
    return response.data;
  },
  async cancel(id, notes = '') {
    const { data } = await api.patch(`/appointments/${id}/cancel`, { notes });
    return data.data;
  },
  async updateStatus(id, status, notes = '') {
    const { data } = await api.patch(`/appointments/${id}/status`, { status, notes });
    return data.data;
  },
};
