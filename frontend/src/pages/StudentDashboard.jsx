import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentApi } from '../api/client';
import { useLiveAttendance } from '../hooks/useLiveAttendance';
import { CircularGauge, LiveDot, getStatusColor, initials, getCurrentUser, logout } from '../components/ui';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessions, setSessions] = useState([]);
  const liveUpdates = useLiveAttendance();

  useEffect(() => {
    studentApi
      .myAttendance()
      .then((r) => setReport(r))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [liveUpdates.length]); // refetch whenever a live push arrives

  useEffect(() => {
    if (activeTab === 'timetable') {
      studentApi.upcomingSessions().then(setSessions).catch(console.error);
    }
  }, [activeTab]);

  const overallPct =
    report.length === 0 ? 0 : Math.round(report.reduce((a, c) => a + c.predictor.percentage, 0) / report.length);
  const overallColor = getStatusColor(overallPct);
  const justUpdatedCourseId = liveUpdates[0]?.courseId;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 max-w-lg mx-auto relative">
      {/* Top bar */}
      <div className="px-5 pt-12 pb-4" style={{ background: 'linear-gradient(160deg, #1e1b4b 0%, #3730a3 100%)' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-indigo-200 text-xs font-500">Good morning 👋</p>
            <h2
              className="font-display font-700 text-white text-xl"
              style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}
            >
              {user?.name || 'Student'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {justUpdatedCourseId && <LiveDot />}
            <div
              className="w-9 h-9 rounded-full bg-indigo-400 flex items-center justify-center font-display font-700 text-white text-sm"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {initials(user?.name)}
            </div>
          </div>
        </div>

        {!loading && report.length > 0 && (
          <div
            className="rounded-2xl p-4 flex items-center gap-4"
            style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
          >
            <CircularGauge pct={overallPct} size={72} />
            <div>
              <p className="text-indigo-100 text-xs mb-0.5">Overall Attendance</p>
              <p className="font-display font-700 text-white text-lg" style={{ fontFamily: "'Outfit', sans-serif" }}>
                {overallColor.label}
              </p>
              <p className="text-indigo-200 text-xs mt-0.5">{report.length} Courses</p>
            </div>
          </div>
        )}
      </div>

      {/* Dashboard tab */}
      {activeTab === 'dashboard' && (
        <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto flex flex-col gap-3">
          <p
            className="text-xs font-600 uppercase tracking-widest text-slate-400 mb-1"
            style={{ letterSpacing: '0.1em', fontSize: 11 }}
          >
            Your Courses
          </p>

          {loading && <p className="text-sm text-slate-400 px-1">Loading your attendance…</p>}
          {error && <p className="text-sm text-rose-500 px-1">{error}</p>}
          {!loading && report.length === 0 && !error && (
            <p className="text-sm text-slate-400 px-1">No enrollments yet — check back once you're added to a course.</p>
          )}

          {report.map((course, i) => {
            const pct = course.predictor.percentage;
            const predictor = course.predictor;
            const safe = predictor.status === 'SURPLUS';
            const bannerBg = safe ? '#ecfdf5' : pct >= 60 ? '#fffbeb' : '#fff1f2';
            const bannerText = safe ? '#059669' : pct >= 60 ? '#b45309' : '#e11d48';
            const icon = safe ? '✅' : pct >= 60 ? '⚠️' : '🚨';

            return (
              <div
                key={course.courseId}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-slide-up"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="p-4 flex items-center gap-4">
                  <CircularGauge pct={pct} size={72} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="font-mono text-xs font-500 px-1.5 py-0.5 rounded-md text-white bg-indigo-600"
                        style={{ fontFamily: "'DM Mono', monospace", fontSize: 10 }}
                      >
                        {course.courseCode}
                      </span>
                      {course.courseId === justUpdatedCourseId && <LiveDot />}
                    </div>
                    <h3
                      className="font-display font-600 text-slate-800 text-sm leading-tight"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      {course.courseName}
                    </h3>
                    <p className="text-slate-400 text-xs mt-0.5 font-mono" style={{ fontFamily: "'DM Mono', monospace" }}>
                      {course.present}/{course.total} classes
                    </p>
                  </div>
                </div>

                <div className="mx-3 mb-3 px-3 py-2 rounded-xl flex items-center gap-2" style={{ background: bannerBg }}>
                  <span className="text-sm">{icon}</span>
                  <p className="text-xs font-500 flex-1" style={{ color: bannerText }}>
                    {predictor.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Timetable tab */}
      {activeTab === 'timetable' && (
        <div className="flex-1 px-5 pt-5 pb-24 overflow-y-auto">
          <h2 className="font-display font-700 text-slate-900 text-xl mb-4" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Upcoming Classes
          </h2>
          {sessions.length === 0 && <p className="text-sm text-slate-400">No scheduled sessions yet.</p>}
          {sessions.map((s) => {
            const when = new Date(s.scheduledAt);
            const now = new Date();
            const isDone = s.status === 'COMPLETED';
            const isLive = !isDone && Math.abs(when - now) < 60 * 60 * 1000;
            return (
              <div key={s.id} className="flex gap-4 mb-4">
                <div className="w-20 flex-shrink-0 text-right">
                  <span className="font-mono text-xs text-slate-400" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {when.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    <br />
                    {when.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                  </span>
                </div>
                <div
                  className="flex-1 rounded-xl px-3 py-2.5 border-l-4 border border-slate-100"
                  style={{
                    borderLeftColor: isDone ? '#10b981' : isLive ? '#4f46e5' : '#e2e8f0',
                    background: isLive ? '#eef2ff' : 'white',
                  }}
                >
                  <p className="font-display font-600 text-slate-800 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    {s.courseCode} — {s.courseName}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {isLive && <LiveDot />}
                    {isDone && <span className="text-xs text-emerald-500 font-500">Attended</span>}
                    {!isDone && !isLive && <span className="text-xs text-slate-400">Upcoming</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Profile tab */}
      {activeTab === 'profile' && (
        <div className="flex-1 flex flex-col items-center pt-8 px-6 pb-24">
          <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
            <span className="font-display font-700 text-indigo-600 text-2xl" style={{ fontFamily: "'Outfit', sans-serif" }}>
              {initials(user?.name)}
            </span>
          </div>
          <h2 className="font-display font-700 text-slate-900 text-xl" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {user?.name}
          </h2>
          <p className="text-slate-500 text-sm">{user?.rollNumber || '—'}</p>
          <p className="text-slate-400 text-xs mt-1">{user?.email}</p>

          <button
            onClick={() => logout(navigate)}
            className="mt-6 w-full py-3 rounded-xl border-2 border-rose-200 text-rose-500 font-display font-600 text-sm transition-all hover:bg-rose-50"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Sign Out
          </button>
        </div>
      )}

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg border-t border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="flex">
          {[
            { id: 'dashboard', icon: '📊', label: 'Dashboard' },
            { id: 'timetable', icon: '📅', label: 'Timetable' },
            { id: 'profile', icon: '👤', label: 'Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex flex-col items-center py-3 gap-0.5 transition-all"
              style={{ color: activeTab === tab.id ? '#4f46e5' : '#94a3b8' }}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-xs font-500">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
