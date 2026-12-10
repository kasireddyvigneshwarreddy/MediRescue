import api from './api';

export const doctorService = {
  async list(params = {}) {
    const { data } = await api.get('/doctors', { params });
    return data.data;
  },
  async listPage(params = {}) {
    const { data } = await api.get('/doctors', { params });
    return data;
  },
  async getSpecializations() {
    const { data } = await api.get('/doctors/specializations');
    return data.data;
  },
  async getById(id) {
    const { data } = await api.get(`/doctors/${id}`);
    return data.data;
  },
  async getAvailableSlots(id, date) {
    const { data } = await api.get(`/doctors/${id}/slots`, { params: { date } });
    return data.data;
  },
  async getDoctorDashboard(params = {}) {
    const { data } = await api.get('/doctors/dashboard/me', { params });
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/doctors', payload);
    return data.data;
  },
  async updateAvailability(id, windows) {
    const { data } = await api.put(`/doctors/${id}/availability`, { windows });
    return data.data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/doctors/${id}`, payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await api.delete(`/doctors/${id}`);
    return data;
  },
};
