import { http } from './http';
export const appointments = () => http.get('/doctor/appointments');
export const setStatus = (id, status) => http.patch(`/doctor/appointments/${id}`, { status });
export const surgeries = () => http.get('/doctor/surgeries');
export const createSurgery = (body) => http.post('/doctor/surgeries', body);
export const patients = () => http.get('/doctor/patients');
export const addRecord = (patientId, body) => http.post(`/doctor/patients/${patientId}/records`, body);
export const updateClinicalSummary = (patientId, body) => http.patch(`/doctor/patients/${patientId}/clinical-summary`, body);
