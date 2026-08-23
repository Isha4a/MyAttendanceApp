import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

/**
 * Subscribes to real-time attendance updates for the logged-in student.
 * Drop this into whatever component renders your Figma "live percentage gauge".
 */
export function useLiveAttendance() {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('my-attendance_token');
    if (!token) return;

    const socket = io(SOCKET_URL, { auth: { token } });
    socket.on('attendance:update', (payload) => {
      setUpdates((prev) => [payload, ...prev].slice(0, 50));
    });

    return () => socket.disconnect();
  }, []);

  return updates;
}
