export const todayStr = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD in server local time
export const nowHHMM = () => new Date().toTimeString().slice(0, 5);
export const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const isSunday = (dateStr) => new Date(dateStr + 'T00:00').getDay() === 0;
