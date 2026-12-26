import { http } from './http';
export const search = (query) => http.post('/er/search', { query });
export const access = (patientId, reason) => http.post('/er/access', { patientId, reason });
