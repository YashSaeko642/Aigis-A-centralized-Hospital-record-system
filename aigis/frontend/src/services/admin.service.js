import { http } from './http';
export const overview = () => http.get('/admin/overview');
export const users = () => http.get('/admin/users');
export const hospitals = () => http.get('/admin/hospitals');
export const audit = () => http.get('/admin/audit');
export const createUser = (body) => http.post('/admin/users', body);
export const updateUser = (id, body) => http.patch(`/admin/users/${id}`, body);
