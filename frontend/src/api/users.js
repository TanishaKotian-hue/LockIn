import api from './axios';

export const searchUsers = (params) => api.get('/users', { params });
export const getStudentPartners = (params) => api.get('/users/partners', { params });
export const getConnections = () => api.get('/users/connections');
export const getPendingRequests = () => api.get('/users/connections/pending');
export const sendConnectionRequest = (userId) => api.post(`/users/connections/${userId}`);
export const respondToConnection = (connectionId, status) =>
  api.put(`/users/connections/${connectionId}`, { status });
export const setupProfile = (formData) =>
  api.post('/users/profile/setup', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const updateProfile = (formData) =>
  api.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const changePassword = (data) => api.put('/users/change-password', data);
export const getUserById = (id) => api.get(`/users/${id}`);
