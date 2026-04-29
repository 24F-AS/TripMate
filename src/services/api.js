import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const userAPI = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  getByEmail: (email) => api.get(`/users/${email}`),
  update: (email, data) => api.put(`/users/${email}`, data),
  changePassword: (email, data) => api.put(`/users/${email}/change-password`, data),
  viewById: (id) => api.get(`/users/view/${id}`),
  uploadAvatar: (email, formData) =>
    api.post(`/users/${email}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const tripAPI = {
  create: (data) => api.post('/trips', data),
  getByEmail: (email) => api.get(`/trips/${email}`),
  getById: (id) => api.get(`/trip/${id}`),
  update: (id, data) => api.put(`/trips/${id}`, data),
  delete: (id, email) => api.delete(`/trips/${id}`, { params: { email } }),
};

export const exploreAPI = {
  explore: (params) => api.get('/explore', { params }),
};

export const connectionAPI = {
  send: (data) => api.post('/connections/send', data),
  accept: (id) => api.put(`/connections/accept/${id}`),
  reject: (id) => api.put(`/connections/reject/${id}`),
  getByEmail: (email) => api.get(`/connections/${email}`),
  getPending: (email) => api.get(`/connections/pending/${email}`),
};

export const messageAPI = {
  send: (data) => api.post('/messages', data),
  getByUserId: (id) => api.get(`/messages/${id}`),
  getConversation: (userId1, userId2) => api.get(`/messages/conversation/${userId1}/${userId2}`),
  markRead: (senderId, receiverId) => api.put(`/messages/read/${senderId}/${receiverId}`),
};
