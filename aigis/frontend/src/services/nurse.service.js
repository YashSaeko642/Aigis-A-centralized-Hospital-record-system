import { http } from './http';
export const ward = () => http.get('/nurse/ward');
export const addVitals = (patientId, body) => http.post(`/nurse/patients/${patientId}/vitals`, body);
