export const Logo = ({ size = 28 }) => (
  <svg width={size} height={size * 1.03} viewBox="0 0 120 124" aria-hidden>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7dffe0" /><stop offset="1" stopColor="#6a8dff" /></linearGradient></defs>
    <path d="M60 6 108 24v38c0 28-20 46-48 56C32 108 12 90 12 62V24z" fill="none" stroke="url(#lg)" strokeWidth="7" strokeLinejoin="round" />
    <path d="M60 38v40M40 58h40" stroke="url(#lg)" strokeWidth="9" strokeLinecap="round" />
  </svg>
);
