const T = 'aigis_token', R = 'aigis_role';
export const session = {
  get token() { return localStorage.getItem(T); },
  get role() { return localStorage.getItem(R); },
  setToken: (v) => localStorage.setItem(T, v),
  setRole: (v) => localStorage.setItem(R, v),
  clearRole: () => localStorage.removeItem(R),
  clear: () => { localStorage.removeItem(T); localStorage.removeItem(R); },
};
