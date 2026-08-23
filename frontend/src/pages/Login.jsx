import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api/client';

// Figma design wired to the real backend: handleSubmit calls the actual
// /api/auth/login endpoint via authApi, stores the JWT, and routes based on
// the role the SERVER returns (not a UI selection).
export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await authApi.login(form);
      localStorage.setItem('my-attendance_token', token);
      localStorage.setItem('my-attendance_user', JSON.stringify(user));
      window.location.href = `/${user.role.toLowerCase()}`;
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #4f46e5 100%)' }}
    >
      {/* Header */}
      <div className="pt-14 pb-8 px-6 text-center animate-slide-up">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)' }}
        >
          <span className="text-3xl">📊</span>
        </div>
        <h1
          className="font-display font-800 text-white text-3xl"
          style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}
        >
          My Attendance
        </h1>
        <p className="text-indigo-200 mt-1 text-sm">Smart tracking for smarter students</p>
      </div>

      {/* Card */}
      <div
        className="flex-1 mx-4 mb-4 rounded-3xl bg-white shadow-2xl overflow-hidden animate-slide-up"
        style={{ animationDelay: '0.1s' }}
      >
        <div className="p-6">
          <p
            className="text-xs font-600 uppercase tracking-widest text-slate-400 mb-3"
            style={{ letterSpacing: '0.1em', fontSize: 11 }}
          >
            Sign in
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-500 text-slate-600 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>
            <div>
              <label className="block text-sm font-500 text-slate-600 mb-1.5">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-rose-600 -mt-1">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-display font-600 text-white text-base transition-all duration-200"
              style={{
                fontFamily: "'Outfit', sans-serif",
                background: loading ? '#a5b4fc' : 'linear-gradient(135deg, #4f46e5, #6366f1)',
                transform: loading ? 'scale(0.98)' : 'scale(1)',
              }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-4">
            Forgot password? <span className="text-indigo-600 font-500 cursor-pointer">Reset here</span>
          </p>
          <p className="text-center text-xs text-slate-400 mt-2">
            New here?{' '}
            <Link to="/register" className="text-indigo-600 font-500">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
