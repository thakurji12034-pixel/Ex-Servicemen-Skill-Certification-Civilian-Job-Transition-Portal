import client, { API_BASE_URL } from './client.js';

export const authApi = {
  register: (payload) => client.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => client.post('/auth/login', payload).then((r) => r.data),
  me: () => client.get('/auth/me').then((r) => r.data),
};

export const publicApi = {
  overview: () => client.get('/public/overview').then((r) => r.data),
  skills: (params) => client.get('/public/skills', { params }).then((r) => r.data),
  trainings: (params) => client.get('/public/trainings', { params }).then((r) => r.data),
  jobs: (params) => client.get('/public/jobs', { params }).then((r) => r.data),
  jobById: (id) => client.get(`/public/jobs/${id}`).then((r) => r.data),
  references: (params) => client.get('/public/references', { params }).then((r) => r.data),
};

export const veteranApi = {
  dashboard: () => client.get('/veteran/dashboard').then((r) => r.data),
  updateProfile: (payload) => client.put('/veteran/profile', payload).then((r) => r.data),
  addMapping: (mappingId) => client.post('/veteran/skills/add', { mappingId }).then((r) => r.data),
  enrolTraining: (id, payload) => client.post(`/veteran/trainings/${id}/enrol`, payload).then((r) => r.data),
  applyJob: (id, payload) => client.post(`/veteran/jobs/${id}/apply`, payload).then((r) => r.data),
  markRead: () => client.patch('/veteran/notifications/read').then((r) => r.data),
};

export const documentApi = {
  list: () => client.get('/documents').then((r) => r.data),
  upload: (formData) =>
    client.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  share: (id, payload) => client.patch(`/documents/${id}/share`, payload).then((r) => r.data),
  delete: (id) => client.delete(`/documents/${id}`).then((r) => r.data),
  downloadBlob: async (id) => {
    const res = await client.get(`/documents/${id}/download`, { responseType: 'blob' });
    return res.data;
  },
  downloadUrl: (id) => `${API_BASE_URL}/documents/${id}/download`,
};

export const employerApi = {
  dashboard: () => client.get('/employer/dashboard').then((r) => r.data),
  updateProfile: (payload) => client.put('/employer/profile', payload).then((r) => r.data),
  createJob: (payload) => client.post('/employer/jobs', payload).then((r) => r.data),
  updateJob: (id, payload) => client.put(`/employer/jobs/${id}`, payload).then((r) => r.data),
  deleteJob: (id) => client.delete(`/employer/jobs/${id}`).then((r) => r.data),
  searchVeterans: (params) => client.get('/employer/veterans', { params }).then((r) => r.data),
  updateAppStatus: (id, payload) => client.patch(`/employer/applications/${id}/status`, payload).then((r) => r.data),
};

export const adminApi = {
  analytics: () => client.get('/admin/analytics').then((r) => r.data),
  veterans: () => client.get('/admin/veterans').then((r) => r.data),
  verifyVeteran: (id, payload) => client.patch(`/admin/veterans/${id}/verify`, payload).then((r) => r.data),
  verifyDocument: (id, payload) => client.patch(`/admin/documents/${id}/verify`, payload).then((r) => r.data),
  employers: () => client.get('/admin/employers').then((r) => r.data),
  approveEmployer: (id, payload) => client.patch(`/admin/employers/${id}/approve`, payload).then((r) => r.data),
  createTraining: (payload) => client.post('/admin/trainings', payload).then((r) => r.data),
  deleteTraining: (id) => client.delete(`/admin/trainings/${id}`).then((r) => r.data),
  jobs: () => client.get('/admin/jobs').then((r) => r.data),
  createJob: (payload) => client.post('/admin/jobs', payload).then((r) => r.data),
  deleteJob: (id) => client.delete(`/admin/jobs/${id}`).then((r) => r.data),
  users: () => client.get('/admin/users').then((r) => r.data),
  updateUserStatus: (id, status) => client.patch(`/admin/users/${id}/status`, { status }).then((r) => r.data),
  logs: () => client.get('/admin/logs').then((r) => r.data),
};
