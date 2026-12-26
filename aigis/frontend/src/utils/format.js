export const fmtDate = (d, o) => new Date(d).toLocaleDateString('en-IN', o || { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const dayLabel = (s) => {
  const d = new Date(s + 'T00:00'); const t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((d - t) / 864e5);
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' });
};
