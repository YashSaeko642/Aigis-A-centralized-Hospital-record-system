import { http } from './http';
export const overview = () => http.get('/finance/overview');
export const bills = () => http.get('/finance/bills');
export const updateBill = (id, body) => http.patch(`/finance/bills/${id}`, body);
