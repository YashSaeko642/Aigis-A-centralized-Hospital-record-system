import { http } from './http';
export const shift = () => http.get('/staff/shift');
export const clock = (action) => http.post('/staff/clock', { action });
export const searchPatients = (q) => http.get(`/staff/patients/search?q=${encodeURIComponent(q)}`);
