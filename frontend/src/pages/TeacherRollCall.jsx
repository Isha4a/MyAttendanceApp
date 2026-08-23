import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { teacherApi } from '../api/client';

const STATUS_CONFIG = {
  PRESENT: { bg: '#ecfdf5', text: '#059669', border: '#6ee7b7', icon: '✓', label: 'P' },
  LATE: { bg: '#fffbeb', text: '#b45309', border: '#fcd34d', icon: '~', label: 'L' },
  ABSENT: { bg: '#fff1f2', text: '#e11d48', border: '#fda4af', icon: '✗', label: 'A' },
};
const CYCLE = ['PRESENT', 'LATE', 'ABSENT'];

export default function TeacherRollCall() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        const courses = await teacherApi.myCourses();
        const match = courses.find((c) => c.id === courseId);
        if (!cancelled) setCourse(match || null);

        const res = await teacherApi.createSession({ courseId, scheduledAt: new Date().toISOString() });
        if (!cancelled) {
          setSessionId(res.sessionId);
          setRoster(res.roster.map((s) => ({ ...s, status: s.status || 'PRESENT' })));
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    start();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  function toggleStatus(studentId) {
    setRoster((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        const next = CYCLE[(CYCLE.indexOf(s.status) + 1) % CYCLE.length];
        return { ...s, status: next };
      })
    );
  }

  const counts = roster.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await teacherApi.submitAttendance(
        sessionId,
        roster.map((s) => ({ studentId: s.studentId, status: s.status }))
      );
      setSubmitted(true);
      setTimeout(() => navigate('/teacher'), 1800);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 max-w-lg mx-auto">
        <p className="text-slate-400 text-sm">Starting roll call…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 max-w-lg mx-auto px-6 text-center">
        <p className="text-rose-500 text-sm">{error}</p>
        <button onClick={() => navigate('/teacher')} className="text-cyan-700 text-sm font-500 underline">
          ‹ Back to courses
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white max-w-lg mx-auto px-6">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="font-display font-700 text-slate-900 text-2xl text-center" style={{ fontFamily: "'Outfit', sans-serif" }}>
          Attendance Submitted!
        </h2>
        <p className="text-slate-500 text-sm text-center mt-2">
          {counts.PRESENT || 0} Present · {counts.LATE || 0} Late · {counts.ABSENT || 0} Absent
        </p>
        <p className="text-slate-400 text-xs text-center mt-1">Notifying students in real time…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 max-w-lg mx-auto flex flex-col">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 sticky top-0 z-10" style={{ background: 'linear-gradient(160deg, #0c4a6e 0%, #0891b2 100%)' }}>
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => navigate('/teacher')} className="text-white/70 hover:text-white text-xl transition-colors">
            ‹
          </button>
          <div className="flex-1">
            <p className="text-cyan-200 text-xs">Roll Call</p>
            <h2
              className="font-display font-700 text-white text-lg"
              style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}
            >
              {course ? `${course.code} — ${course.name}` : 'Class'}
            </h2>
          </div>
        </div>

        <div className="flex gap-2 pb-1">
          {CYCLE.map((status) => (
            <div key={status} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }}>
              <span className="text-white font-display font-700 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                {counts[status] || 0}
              </span>
              <span className="text-white/60 text-xs capitalize">{status.toLowerCase()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-4 mt-3 mb-1 px-3 py-2 rounded-xl bg-cyan-50 border border-cyan-100">
        <p className="text-xs text-cyan-700 font-500">
          Tap a student chip to cycle: <strong>Present → Late → Absent</strong>
        </p>
      </div>

      {/* Student list */}
      <div className="flex-1 px-4 py-3 overflow-y-auto pb-28">
        <div className="flex flex-col gap-2">
          {roster.map((student) => {
            const cfg = STATUS_CONFIG[student.status];
            return (
              <button
                key={student.studentId}
                onClick={() => toggleStatus(student.studentId)}
                className="flex items-center gap-3 w-full rounded-2xl px-4 py-3.5 border-2 transition-all duration-150 text-left active:scale-[0.98]"
                style={{ background: cfg.bg, borderColor: cfg.border }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-display font-700 text-sm flex-shrink-0"
                  style={{ background: cfg.text, color: 'white', fontFamily: "'Outfit', sans-serif" }}
                >
                  {cfg.label}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-600 text-slate-800 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    {student.name}
                  </p>
                </div>
                <span className="font-700 text-lg" style={{ color: cfg.text }}>
                  {cfg.icon}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border-t border-slate-200 px-4 pt-3 pb-6 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-3">
            <span className="text-sm text-slate-600">
              <strong className="text-emerald-600">{counts.PRESENT || 0}</strong> Present
            </span>
            <span className="text-sm text-slate-600">
              <strong className="text-amber-500">{counts.LATE || 0}</strong> Late
            </span>
            <span className="text-sm text-slate-600">
              <strong className="text-rose-500">{counts.ABSENT || 0}</strong> Absent
            </span>
          </div>
          <span className="font-mono text-xs text-slate-400" style={{ fontFamily: "'DM Mono', monospace" }}>
            {roster.length} total
          </span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-3.5 rounded-xl font-display font-700 text-white text-base transition-all active:scale-[0.98] disabled:opacity-60"
          style={{ fontFamily: "'Outfit', sans-serif", background: 'linear-gradient(135deg, #0891b2, #0e7490)' }}
        >
          {submitting ? 'Submitting…' : 'Submit Attendance ✓'}
        </button>
      </div>
    </div>
  );
}
