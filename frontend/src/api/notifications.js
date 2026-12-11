import api from './axios';

export const getNotifications = (params) => api.get('/notifications', { params });
export const markAllAsRead = () => api.put('/notifications/read-all');
export const markAsRead = (id) => api.put(`/notifications/${id}/read`);
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);
