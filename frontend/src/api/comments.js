import api from './axios';

export const getComments = (postId, params) => api.get(`/posts/${postId}/comments`, { params });
export const createComment = (postId, data) => api.post(`/posts/${postId}/comments`, data);
export const updateComment = (id, data) => api.put(`/comments/${id}`, data);
export const deleteComment = (id) => api.delete(`/comments/${id}`);
export const toggleCommentUpvote = (id) => api.put(`/comments/${id}/upvote`);
export const reportComment = (id, data) => api.post(`/comments/${id}/report`, data);
