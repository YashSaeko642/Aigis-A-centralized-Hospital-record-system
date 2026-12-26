import { http } from './http';
// base is the role segment: 'doctor' | 'nurse' | 'finance'
export const get = (base, patientId) => http.get(`/${base}/patients/${patientId}`);
