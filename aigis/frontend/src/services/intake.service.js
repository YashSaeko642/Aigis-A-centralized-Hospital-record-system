import { http } from './http';
export const admissions = () => http.get('/intake/admissions');
export const admit = (body) => http.post('/intake/admissions', body);
export const addTreatment = (id, body) => http.post(`/intake/admissions/${id}/treatments`, body);
export const discharge = (id) => http.patch(`/intake/admissions/${id}/discharge`, {});
