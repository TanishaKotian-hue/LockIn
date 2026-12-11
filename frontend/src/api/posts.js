import api from './axios';

export const getPosts = (params) => api.get('/posts', { params });
export const createPost = (data) => api.post('/posts', data);
export const getPostById = (id) => api.get(`/posts/${id}`);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);
export const toggleUpvote = (id) => api.put(`/posts/${id}/upvote`);
export const reportPost = (id, data) => api.post(`/posts/${id}/report`, data);
