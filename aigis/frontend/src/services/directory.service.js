import { http } from './http';
export const doctors = () => http.get('/directory/doctors');
export const slots = (doctorId, date) => http.get(`/directory/slots?doctor=${doctorId}&date=${date}`);
