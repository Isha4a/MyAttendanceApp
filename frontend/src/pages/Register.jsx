import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/client';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT', rollNumber: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.role === 'STUDENT' && !form.rollNumber.trim()) {
      setError('Roll number is required for students');
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        rollNumber: form.role === 'STUDENT' ? form.rollNumber : undefined,
      });
      setDone(true);
      setTimeout(() => navigate('/'), 1400);
    } catch (err) {
      setError(err.message || 'Could not create account');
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
        <h1 className="font-display font-800 text-white text-3xl" style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>
          Create Account
        </h1>
        <p className="text-indigo-200 mt-1 text-sm">Join My Attendance in seconds</p>
      </div>

      {/* Card */}
      <div className="flex-1 mx-4 mb-4 rounded-3xl bg-white shadow-2xl overflow-hidden animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="p-6">
          {done ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="text-5xl mb-3">🎉</div>
              <p className="font-display font-700 text-slate-900 text-lg" style={{ fontFamily: "'Outfit', sans-serif" }}>
                Account created!
              </p>
              <p className="text-slate-400 text-sm mt-1">Taking you to sign in…</p>
            </div>
          ) : (
            <>
              <p className="text-xs font-600 uppercase tracking-widest text-slate-400 mb-3" style={{ letterSpacing: '0.1em', fontSize: 11 }}>
                Sign up
              </p>

              {/* Role toggle */}
              <div className="flex gap-2 mb-4">
                {[
                  { id: 'STUDENT', label: '🎓 Student' },
                  { id: 'TEACHER', label: '👩‍🏫 Teacher' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.id })}
                    className="flex-1 py-2.5 rounded-xl text-sm font-600 border-2 transition-all"
                    style={{
                      borderColor: form.role === r.id ? '#4f46e5' : '#e2e8f0',
                      background: form.role === r.id ? '#eef2ff' : 'white',
                      color: form.role === r.id ? '#4338ca' : '#64748b',
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-500 text-slate-600 mb-1.5">Full name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Aisha Khan"
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-500 text-slate-600 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@college.edu"
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500"
                  />
                </div>

                {form.role === 'STUDENT' && (
                  <div>
                    <label className="block text-sm font-500 text-slate-600 mb-1.5">Roll number</label>
                    <input
                      type="text"
                      value={form.rollNumber}
                      onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                      placeholder="CS21B003"
                      required
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-500 text-slate-600 mb-1.5">Password</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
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
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>

              <p className="text-center text-xs text-slate-400 mt-4">
                Already have an account?{' '}
                <Link to="/" className="text-indigo-600 font-500">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
