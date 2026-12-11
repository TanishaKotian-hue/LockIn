import api from './axios';

export const getStats = () => api.get('/admin/stats');
export const getUsers = (params) => api.get('/admin/users', { params });
export const blockUser = (id) => api.put(`/admin/users/${id}/block`);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const getGroups = (params) => api.get('/admin/groups', { params });
export const deleteGroup = (id) => api.delete(`/admin/groups/${id}`);
export const getPosts = (params) => api.get('/admin/posts', { params });
export const deletePost = (id) => api.delete(`/admin/posts/${id}`);
export const getMaterials = (params) => api.get('/admin/materials', { params });
export const deleteMaterial = (id) => api.delete(`/admin/materials/${id}`);
export const getReports = (params) => api.get('/admin/reports', { params });
export const resolveReport = (id, data) => api.put(`/admin/reports/${id}`, data);
