import api from './api';

export const patientService = {
  async getProfile() {
    const { data } = await api.get('/patients/me');
    return data.data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/patients/me', payload);
    return data.data;
  },
  async getDashboard(params = {}) {
    const { data } = await api.get('/patients/me/dashboard', { params });
    return data.data;
  },
  async listAll(params = {}) {
    const { data } = await api.get('/patients', { params });
    return data.data;
  },
  async listAllPage(params = {}) {
    const { data } = await api.get('/patients', { params });
    return data;
  },
};

export const adminService = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data.data;
  },
  async listUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },
  async listUsersPage(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async toggleUserStatus(id, isActive) {
    const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
    return data.data;
  },
  async listMessages(params = {}) {
    const { data } = await api.get('/admin/messages', { params });
    return data;
  },
  async updateMessageStatus(id, status) {
    const { data } = await api.patch(`/admin/messages/${id}/status`, { status });
    return data.data;
  },
};

export const contactService = {
  async submit(payload) {
    const { data } = await api.post('/contact', payload);
    return data;
  },
};
