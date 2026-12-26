import { http } from './http';
export const me = () => http.get('/auth/me');
export const login = (body) => http.post('/auth/login', body);
export const signup = (body) => http.post('/auth/signup', body);
export const changePassword = (currentPassword, newPassword) => http.post('/auth/change-password', { currentPassword, newPassword });
