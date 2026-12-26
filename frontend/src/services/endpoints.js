import api from './api.js';

const unwrap = async (request) => (await request).data.data;

export const authAPI = {
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  me: () => unwrap(api.get('/auth/me')),
  logout: () => unwrap(api.post('/auth/logout')),
};

export const bookingAPI = {
  create: async (payload) => (await api.post('/bookings', payload)).data,
  track: (payload) => unwrap(api.post('/bookings/track', payload)),
  list: (params) => unwrap(api.get('/bookings', { params })),
  get: (id) => unwrap(api.get(`/bookings/${id}`)),
  updateStatus: (id, status) => unwrap(api.patch(`/bookings/${id}/status`, { status })),
  updateNotes: (id, internalNotes) => unwrap(api.patch(`/bookings/${id}/notes`, { internalNotes })),
  remove: (id) => unwrap(api.delete(`/bookings/${id}`)),
};

export const roomAPI = {
  listPublic: () => unwrap(api.get('/rooms')),
  getPublic: (id) => unwrap(api.get(`/rooms/${id}`)),
  listAll: () => unwrap(api.get('/rooms/admin/all')),
  create: (payload) => unwrap(api.post('/rooms', payload)),
  update: (id, payload) => unwrap(api.put(`/rooms/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/rooms/${id}`)),
};

export const serviceAPI = {
  listPublic: () => unwrap(api.get('/services')),
  listAll: () => unwrap(api.get('/services/admin/all')),
  create: (payload) => unwrap(api.post('/services', payload)),
  update: (id, payload) => unwrap(api.put(`/services/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/services/${id}`)),
};

export const galleryAPI = {
  listPublic: () => unwrap(api.get('/gallery')),
  listAll: () => unwrap(api.get('/gallery/admin/all')),
  create: (payload) => unwrap(api.post('/gallery', payload)),
  update: (id, payload) => unwrap(api.put(`/gallery/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/gallery/${id}`)),
};

export const contactAPI = {
  send: (payload) => unwrap(api.post('/contact', payload)),
  list: (params) => unwrap(api.get('/contact', { params })),
  markRead: (id, read) => unwrap(api.patch(`/contact/${id}/read`, { read })),
  remove: (id) => unwrap(api.delete(`/contact/${id}`)),
};

export const settingsAPI = {
  getPublic: () => unwrap(api.get('/settings')),
  getAdmin: () => unwrap(api.get('/settings/admin')),
  update: (payload) => unwrap(api.put('/settings', payload)),
};

export const dashboardAPI = {
  stats: () => unwrap(api.get('/dashboard')),
};
