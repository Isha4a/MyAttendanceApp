const prisma = require('../config/db');
const { buildPredictorReport } = require('../services/predictorService');

// NFR-4: a student may only ever query req.user.id — never another student's records.
async function myAttendance(req, res) {
  const studentId = req.user.id;

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: { course: true },
  });

  const holidays = await prisma.holiday.findMany();

  const report = await Promise.all(
    enrollments.map(async (e) => {
      const marks = await prisma.attendanceRecord.findMany({
        where: { studentId, session: { courseId: e.courseId, status: 'COMPLETED' } },
      });
      const present = marks.filter((m) => m.status !== 'ABSENT').length;
      const total = marks.length;

      const futureSessions = await prisma.classSession.findMany({
        where: { courseId: e.courseId, status: 'SCHEDULED', scheduledAt: { gte: new Date() } },
      });

      return {
        courseId: e.courseId,
        courseCode: e.course.code,
        courseName: e.course.name,
        present,
        total,
        predictor: buildPredictorReport({ present, total, futureSessions, holidays }),
      };
    })
  );

  return res.json(report);
}

// Powers the Timetable tab — real ClassSession rows for the student's enrolled
// courses, not a fabricated weekly schedule (the schema has no such concept).
async function upcomingSessions(req, res) {
  const studentId = req.user.id;

  const enrollments = await prisma.enrollment.findMany({ where: { studentId }, select: { courseId: true } });
  const courseIds = enrollments.map((e) => e.courseId);
  if (courseIds.length === 0) return res.json([]);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sessions = await prisma.classSession.findMany({
    where: { courseId: { in: courseIds }, scheduledAt: { gte: startOfToday } },
    include: { course: true },
    orderBy: { scheduledAt: 'asc' },
    take: 20,
  });

  return res.json(
    sessions.map((s) => ({
      id: s.id,
      courseCode: s.course.code,
      courseName: s.course.name,
      scheduledAt: s.scheduledAt,
      status: s.status,
    }))
  );
}

module.exports = { myAttendance, upcomingSessions };
