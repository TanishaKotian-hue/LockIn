import api from './axios';

export const getConversations = () => api.get('/messages/conversations');
export const getOrCreatePrivateConversation = (userId) =>
  api.post(`/messages/conversations/${userId}`);
export const getGroupConversation = (groupId) => api.get(`/messages/group/${groupId}`);
export const getMessages = (conversationId, params) =>
  api.get(`/messages/${conversationId}`, { params });
export const sendMessage = (conversationId, data) =>
  api.post(`/messages/${conversationId}`, data);
export const markAsRead = (conversationId) => api.put(`/messages/${conversationId}/read`);
