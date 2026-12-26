export const generateUhid = () => 'AIG-' + Math.floor(10000000 + Math.random() * 90000000);
export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
