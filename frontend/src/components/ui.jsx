// Shared visual building blocks pulled from the Figma design so every page
// stays visually consistent without duplicating markup.

export function LiveDot() {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
      <span className="text-xs text-slate-500 font-mono" style={{ fontFamily: "'DM Mono', monospace" }}>
        LIVE
      </span>
    </span>
  );
}

export function getStatusColor(pct) {
  if (pct >= 75) return { ring: '#10b981', bg: '#ecfdf5', text: '#059669', label: 'Good Standing' };
  if (pct >= 60) return { ring: '#f59e0b', bg: '#fffbeb', text: '#b45309', label: 'At Risk' };
  return { ring: '#f43f5e', bg: '#fff1f2', text: '#e11d48', label: 'Critical' };
}

export function CircularGauge({ pct, size = 90 }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (pct / 100) * circumference;
  const colors = getStatusColor(pct);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 90 90" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="45" cy="45" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          stroke={colors.ring}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${strokeDash} ${circumference}`}
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-display font-700 leading-none"
          style={{ fontSize: size * 0.22, color: colors.text, fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}
        >
          {pct}%
        </span>
      </div>
    </div>
  );
}

export function initials(name = '') {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('my-attendance_user') || 'null');
  } catch {
    return null;
  }
}

export function logout(navigate) {
  localStorage.removeItem('my-attendance_token');
  localStorage.removeItem('my-attendance_user');
  navigate('/');
}
