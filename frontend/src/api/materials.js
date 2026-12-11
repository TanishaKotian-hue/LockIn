import api from './axios';

export const getMaterials = (params) => api.get('/materials', { params });
export const uploadMaterial = (formData) =>
  api.post('/materials', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getMaterialById = (id) => api.get(`/materials/${id}`);
export const toggleHelpful = (id) => api.put(`/materials/${id}/helpful`);
export const deleteMaterial = (id) => api.delete(`/materials/${id}`);
export const reportMaterial = (id, reason) => api.post(`/materials/${id}/report`, { reason });
