import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../api/client';
import { logout } from '../components/ui';

const STATUS_BADGE = {
  present: { bg: '#ecfdf5', text: '#059669', label: 'Present' },
  absent: { bg: '#fff1f2', text: '#e11d48', label: 'Absent' },
  late: { bg: '#fffbeb', text: '#b45309', label: 'Late' },
};

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('audit');
  const [stats, setStats] = useState(null);
  const [audit, setAudit] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [overrideModal, setOverrideModal] = useState(null);
  const [newStatus, setNewStatus] = useState('present');
  const [reason, setReason] = useState('');
  const [addHoliday, setAddHoliday] = useState(false);
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayName, setNewHolidayName] = useState('');

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.auditLogs(), adminApi.listHolidays(), adminApi.listUsers()])
      .then(([s, a, h, u]) => {
        setStats(s);
        setAudit(a);
        setHolidays(h);
        setUsers(u);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function refreshAudit() {
    setAudit(await adminApi.auditLogs());
  }

  async function handleDeleteHoliday(id) {
    await adminApi.deleteHoliday(id);
    setHolidays((prev) => prev.filter((h) => h.id !== id));
  }

  async function handleAddHoliday() {
    if (!newHolidayDate || !newHolidayName) return;
    const created = await adminApi.addHoliday({ date: newHolidayDate, description: newHolidayName });
    setHolidays((prev) => [...prev, created]);
    setNewHolidayDate('');
    setNewHolidayName('');
    setAddHoliday(false);
  }

  async function handleApplyOverride() {
    if (!overrideModal || !reason.trim()) return;
    await adminApi.overrideAttendance(overrideModal.attendanceRecordId, { newStatus: newStatus.toUpperCase(), reason });
    setOverrideModal(null);
    setReason('');
    await refreshAudit();
  }

  return (
    <div className="min-h-screen bg-slate-50 max-w-2xl mx-auto flex flex-col">
      {/* Header */}
      <div className="px-5 pt-12 pb-5" style={{ background: 'linear-gradient(160deg, #1e293b 0%, #334155 100%)' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-slate-400 text-xs">Admin Panel</p>
            <h2 className="font-display font-700 text-white text-xl" style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}>
              My Attendance
            </h2>
          </div>
          <button
            onClick={() => logout(navigate)}
            className="text-xs text-slate-300 border border-slate-600 rounded-full px-3 py-1 hover:bg-slate-700 transition-all"
          >
            Sign out
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Students', value: stats?.students ?? '—', icon: '🎓' },
            { label: 'Teachers', value: stats?.teachers ?? '—', icon: '👩‍🏫' },
            { label: 'Overrides', value: stats?.overrides ?? '—', icon: '✏️' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl px-3 py-3 text-center" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <p className="text-lg mb-0.5">{stat.icon}</p>
              <p className="font-display font-700 text-white text-base" style={{ fontFamily: "'Outfit', sans-serif" }}>
                {stat.value}
              </p>
              <p className="text-slate-400 text-xs">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-slate-200 bg-white px-4 sticky top-0 z-10 shadow-sm">
        {[
          { id: 'audit', label: 'Audit Log', icon: '📋' },
          { id: 'holidays', label: 'Holidays', icon: '📅' },
          { id: 'users', label: 'Users', icon: '👥' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-600 border-b-2 transition-all"
            style={{ borderColor: tab === t.id ? '#4f46e5' : 'transparent', color: tab === t.id ? '#4f46e5' : '#94a3b8' }}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 px-4 py-4 overflow-y-auto pb-8">
        {loading && <p className="text-sm text-slate-400">Loading…</p>}
        {error && <p className="text-sm text-rose-500">{error}</p>}

        {/* Audit Log */}
        {!loading && tab === 'audit' && (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-slate-400 mb-1">Manual overrides — newest first</p>
            {audit.length === 0 && <p className="text-sm text-slate-400">No overrides recorded yet.</p>}
            {audit.map((entry, i) => {
              const fromCfg = STATUS_BADGE[entry.from] || STATUS_BADGE.present;
              const toCfg = STATUS_BADGE[entry.to] || STATUS_BADGE.present;
              return (
                <div
                  key={entry.id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 animate-slide-up"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-display font-600 text-slate-800 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        {entry.student}
                      </p>
                      <p className="font-mono text-xs text-slate-400" style={{ fontFamily: "'DM Mono', monospace" }}>
                        {entry.course} · {formatDate(entry.timestamp)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-xs px-2 py-0.5 rounded-full font-500" style={{ background: fromCfg.bg, color: fromCfg.text }}>
                        {fromCfg.label}
                      </span>
                      <span className="text-slate-300 text-xs">→</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-500" style={{ background: toCfg.bg, color: toCfg.text }}>
                        {toCfg.label}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mb-2 italic">"{entry.reason}"</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400">
                      by <strong className="text-slate-600">{entry.by}</strong>
                    </p>
                    <button
                      onClick={() => {
                        setOverrideModal(entry);
                        setNewStatus(entry.to);
                        setReason('');
                      }}
                      className="text-xs text-indigo-600 font-500 hover:underline"
                    >
                      Override →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Holidays */}
        {!loading && tab === 'holidays' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-slate-400">Official academic calendar</p>
              <button onClick={() => setAddHoliday(true)} className="text-xs text-white px-3 py-1.5 rounded-full font-600" style={{ background: '#4f46e5' }}>
                + Add Holiday
              </button>
            </div>

            {addHoliday && (
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-4 animate-slide-up">
                <p className="font-display font-600 text-indigo-900 text-sm mb-3" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  New Holiday
                </p>
                <input
                  type="date"
                  value={newHolidayDate}
                  onChange={(e) => setNewHolidayDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-sm mb-2 outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={newHolidayName}
                  onChange={(e) => setNewHolidayName(e.target.value)}
                  placeholder="Holiday name"
                  className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-sm mb-3 outline-none focus:border-indigo-500"
                />
                <div className="flex gap-2">
                  <button onClick={() => setAddHoliday(false)} className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-500">
                    Cancel
                  </button>
                  <button onClick={handleAddHoliday} className="flex-1 py-2 rounded-xl text-white text-sm font-600" style={{ background: '#4f46e5' }}>
                    Add
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {[...holidays]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((h, i) => (
                  <div
                    key={h.id}
                    className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center justify-between animate-slide-up"
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <div>
                      <p className="font-display font-600 text-slate-800 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        {h.description}
                      </p>
                      <p className="font-mono text-xs text-slate-400" style={{ fontFamily: "'DM Mono', monospace" }}>
                        {formatDate(h.date)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteHoliday(h.id)}
                      className="text-rose-400 hover:text-rose-600 transition-colors text-sm px-2 py-1 rounded-lg hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Users */}
        {!loading && tab === 'users' && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-slate-400 mb-1">All registered users</p>
            {users.map((u, i) => (
              <div
                key={u.id}
                className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center gap-3 animate-slide-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-display font-700 text-sm text-white flex-shrink-0"
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    background: u.role === 'ADMIN' ? '#7c3aed' : u.role === 'TEACHER' ? '#0891b2' : '#4f46e5',
                  }}
                >
                  {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-600 text-slate-800 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    {u.name}
                  </p>
                  <p className="font-mono text-xs text-slate-400" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {u.rollNumber || u.email} · {u.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Override Modal */}
      {overrideModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.4)' }} onClick={() => setOverrideModal(null)}>
          <div className="w-full max-w-lg bg-white rounded-t-3xl p-6 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4" />
            <h3 className="font-display font-700 text-slate-900 text-lg mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
              Manual Override
            </h3>
            <p className="text-slate-500 text-sm mb-4">
              <strong>{overrideModal.student}</strong> · {overrideModal.course}
            </p>

            <div className="mb-4">
              <p className="text-xs font-500 text-slate-500 mb-2">Current status</p>
              <span
                className="text-sm px-3 py-1 rounded-full font-500"
                style={{ background: STATUS_BADGE[overrideModal.to]?.bg, color: STATUS_BADGE[overrideModal.to]?.text }}
              >
                {STATUS_BADGE[overrideModal.to]?.label}
              </span>
            </div>

            <div className="mb-4">
              <p className="text-xs font-500 text-slate-500 mb-2">Change to</p>
              <div className="flex gap-2">
                {['present', 'late', 'absent'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setNewStatus(s)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-600 border-2 transition-all capitalize"
                    style={{
                      borderColor: newStatus === s ? STATUS_BADGE[s].text : '#e2e8f0',
                      background: newStatus === s ? STATUS_BADGE[s].bg : 'white',
                      color: newStatus === s ? STATUS_BADGE[s].text : '#94a3b8',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <p className="text-xs font-500 text-slate-500 mb-2">
                Reason <span className="text-rose-400">*</span>
              </p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Explain the reason for this change…"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 text-sm resize-none outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setOverrideModal(null)}
                className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-display font-600 text-sm"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Cancel
              </button>
              <button
                onClick={handleApplyOverride}
                disabled={!reason.trim()}
                className="flex-1 py-3 rounded-xl text-white font-display font-700 text-sm transition-all disabled:opacity-40"
                style={{ fontFamily: "'Outfit', sans-serif", background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
              >
                Apply Override
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
