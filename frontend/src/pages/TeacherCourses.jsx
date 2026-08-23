import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { teacherApi } from '../api/client';
import { getCurrentUser, logout } from '../components/ui';

export default function TeacherCourses() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    teacherApi
      .myCourses()
      .then(setCourses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 max-w-lg mx-auto flex flex-col">
      <div className="px-5 pt-12 pb-6" style={{ background: 'linear-gradient(160deg, #0c4a6e 0%, #0891b2 100%)' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-cyan-200 text-xs">Good morning 👋</p>
            <h2
              className="font-display font-700 text-white text-xl"
              style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}
            >
              {user?.name || 'Teacher'}
            </h2>
          </div>
          <button
            onClick={() => logout(navigate)}
            className="text-xs text-cyan-200 border border-cyan-400 rounded-full px-3 py-1 hover:bg-cyan-800 transition-all"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="px-4 pt-5 pb-8 flex flex-col gap-4">
        <p className="text-xs font-600 uppercase tracking-widest text-slate-400" style={{ letterSpacing: '0.1em', fontSize: 11 }}>
          My Courses
        </p>

        {loading && <p className="text-sm text-slate-400">Loading your courses…</p>}
        {error && <p className="text-sm text-rose-500">{error}</p>}
        {!loading && courses.length === 0 && !error && (
          <p className="text-sm text-slate-400">You aren't assigned to any courses yet.</p>
        )}

        {courses.map((course, i) => (
          <div
            key={course.id}
            className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 animate-slide-up"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <span
                  className="font-mono text-xs font-500 px-2 py-0.5 rounded-md text-white bg-cyan-600"
                  style={{ fontFamily: "'DM Mono', monospace", fontSize: 10 }}
                >
                  {course.code}
                </span>
                <h3 className="font-display font-600 text-slate-800 text-base mt-1.5" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  {course.name}
                </h3>
                <p className="text-slate-400 text-xs">{course.studentCount} students enrolled</p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/teacher/${course.id}`)}
              className="w-full py-2.5 rounded-xl font-display font-600 text-sm text-white transition-all"
              style={{ fontFamily: "'Outfit', sans-serif", background: 'linear-gradient(135deg, #0891b2, #0e7490)' }}
            >
              Take Attendance →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
