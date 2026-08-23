const prisma = require('../config/db');
const { calculatePercentage } = require('../services/predictorService');
const { broadcastAttendanceUpdate } = require('../services/socketService');

// Powers the "My Courses" screen — real courses this teacher teaches.
async function myCourses(req, res) {
  const courses = await prisma.course.findMany({
    where: { teacherId: req.user.id },
    include: { _count: { select: { enrollments: true } } },
    orderBy: { code: 'asc' },
  });

  return res.json(
    courses.map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      studentCount: c._count.enrollments,
    }))
  );
}

// FR-2.1: create a session and load the roster, everyone defaulted to Present
async function createSession(req, res) {
  const { courseId, scheduledAt, isDoubleLab } = req.body;
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.teacherId !== req.user.id) {
    return res.status(403).json({ error: 'You do not teach this course' });
  }

  const session = await prisma.classSession.create({
    data: { courseId, teacherId: req.user.id, scheduledAt: new Date(scheduledAt), isDoubleLab: !!isDoubleLab },
  });

  const enrollments = await prisma.enrollment.findMany({ where: { courseId }, include: { student: true } });

  // FR-2.1: default every student to PRESENT for quick single-tap correction by the teacher
  await prisma.attendanceRecord.createMany({
    data: enrollments.map((e) => ({ sessionId: session.id, studentId: e.studentId, status: 'PRESENT' })),
  });

  return res.status(201).json({
    sessionId: session.id,
    roster: enrollments.map((e) => ({ studentId: e.studentId, name: e.student.name, status: 'PRESENT' })),
  });
}

// FR-2.2: teacher submits/edits the roll call; push live updates via WebSocket
async function submitAttendance(req, res) {
  const { sessionId } = req.params;
  const { records } = req.body; // [{ studentId, status }]

  const session = await prisma.classSession.findUnique({ where: { id: sessionId } });
  if (!session || session.teacherId !== req.user.id) {
    return res.status(403).json({ error: 'Not your session' });
  }

  // Bulk-update in a transaction to satisfy NFR-1 (sub-300ms for 100 students) and
  // the "Database Concurrency" constraint (transactional locking against races).
  await prisma.$transaction(
    records.map((r) =>
      prisma.attendanceRecord.update({
        where: { sessionId_studentId: { sessionId, studentId: r.studentId } },
        data: { status: r.status },
      })
    )
  );

  await prisma.classSession.update({ where: { id: sessionId }, data: { status: 'COMPLETED' } });

  // Recompute each affected student's live percentage for this course and push it
  const updates = [];
  for (const r of records) {
    const marks = await prisma.attendanceRecord.findMany({
      where: { studentId: r.studentId, session: { courseId: session.courseId, status: 'COMPLETED' } },
    });
    const present = marks.filter((m) => m.status !== 'ABSENT').length;
    updates.push({
      studentId: r.studentId,
      courseId: session.courseId,
      percentage: calculatePercentage(present, marks.length),
      status: r.status,
    });
  }
  broadcastAttendanceUpdate(session.courseId, updates);

  return res.json({ sessionId, updated: updates.length });
}

module.exports = { myCourses, createSession, submitAttendance };
