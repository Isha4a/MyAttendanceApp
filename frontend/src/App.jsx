import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import TeacherCourses from './pages/TeacherCourses';
import TeacherRollCall from './pages/TeacherRollCall';
import AdminDashboard from './pages/AdminDashboard';

// Keeps someone who isn't logged in (or whose role doesn't match) off a
// protected page. The API itself still enforces this server-side via
// authenticate + requireRole — this is just so the UI doesn't show a bare
// error screen for an obviously-unauthenticated visit.
function ProtectedRoute({ role, children }) {
  const token = localStorage.getItem('my-attendance_token');
  const user = JSON.parse(localStorage.getItem('my-attendance_user') || 'null');
  if (!token || !user) return <Navigate to="/" replace />;
  if (role && user.role !== role) return <Navigate to={`/${user.role.toLowerCase()}`} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/student"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher"
          element={
            <ProtectedRoute role="TEACHER">
              <TeacherCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/:courseId"
          element={
            <ProtectedRoute role="TEACHER">
              <TeacherRollCall />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
