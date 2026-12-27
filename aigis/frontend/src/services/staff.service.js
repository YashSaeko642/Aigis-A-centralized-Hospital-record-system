import { http } from './http';
export const shift = () => http.get('/staff/shift');
export const clock = (action) => http.post('/staff/clock', { action });
export const searchPatients = (q) => http.get(`/staff/patients/search?q=${encodeURIComponent(q)}`);
export const schedules = () => http.get('/staff/schedule');
export const saveSchedule = (body) => http.post('/staff/schedule', body);
export const cancelSchedule = (id) => http.delete(`/staff/schedule/${id}`);
