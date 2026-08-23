// Thin fetch wrapper around the My Attendance backend.
// Wire your Figma components to these functions — no need to touch fetch() elsewhere.

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('my-attendance_token');
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  if (res.status === 204) return null;
  return res.json();
}

export const authApi = {
  register: (data) => request('/auth/register', { method: 'POST', body: data, auth: false }),
  login: (data) => request('/auth/login', { method: 'POST', body: data, auth: false }),
};

export const teacherApi = {
  myCourses: () => request('/teacher/courses'),
  createSession: (data) => request('/teacher/sessions', { method: 'POST', body: data }),
  submitAttendance: (sessionId, records) =>
    request(`/teacher/sessions/${sessionId}/attendance`, { method: 'POST', body: { records } }),
};

export const studentApi = {
  myAttendance: () => request('/student/me/attendance'),
  upcomingSessions: () => request('/student/me/sessions/upcoming'),
};

export const adminApi = {
  listHolidays: () => request('/admin/holidays'),
  addHoliday: (data) => request('/admin/holidays', { method: 'POST', body: data }),
  deleteHoliday: (id) => request(`/admin/holidays/${id}`, { method: 'DELETE' }),
  overrideAttendance: (id, data) => request(`/admin/attendance/${id}`, { method: 'PATCH', body: data }),
  auditLogs: () => request('/admin/audit-logs'),
  listUsers: () => request('/admin/users'),
  stats: () => request('/admin/stats'),
};
