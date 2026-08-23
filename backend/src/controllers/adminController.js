const prisma = require('../config/db');

// FR-4.1
async function addHoliday(req, res) {
  const { date, description } = req.body;
  const holiday = await prisma.holiday.create({ data: { date: new Date(date), description } });
  return res.status(201).json(holiday);
}

async function deleteHoliday(req, res) {
  await prisma.holiday.delete({ where: { id: req.params.id } });
  return res.status(204).send();
}

async function listHolidays(_req, res) {
  const holidays = await prisma.holiday.findMany({ orderBy: { date: 'asc' } });
  return res.json(holidays);
}

// FR-4.2: manual override with a mandatory reason, logged to AuditLog
async function overrideAttendance(req, res) {
  const { attendanceRecordId } = req.params;
  const { newStatus, reason } = req.body;
  if (!reason || !reason.trim()) {
    return res.status(400).json({ error: 'A reason is required for any manual override' });
  }

  const record = await prisma.attendanceRecord.findUnique({ where: { id: attendanceRecordId } });
  if (!record) return res.status(404).json({ error: 'Attendance record not found' });

  const [updated] = await prisma.$transaction([
    prisma.attendanceRecord.update({
      where: { id: attendanceRecordId },
      data: { status: newStatus, overriddenBy: req.user.id, overrideReason: reason },
    }),
    prisma.auditLog.create({
      data: {
        adminId: req.user.id,
        attendanceRecordId,
        action: 'STATUS_OVERRIDE',
        previousStatus: record.status,
        newStatus,
        reason,
      },
    }),
  ]);

  return res.json(updated);
}

// AuditLog.attendanceRecordId is a plain string, not a Prisma relation, so we
// batch-fetch the referenced records/students/courses ourselves rather than
// altering the schema, and merge them onto each log for the Audit Log screen.
async function auditLogs(_req, res) {
  const logs = await prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' }, include: { admin: true } });

  const recordIds = [...new Set(logs.map((l) => l.attendanceRecordId))];
  const records = await prisma.attendanceRecord.findMany({
    where: { id: { in: recordIds } },
    include: { student: true, session: { include: { course: true } } },
  });
  const recordById = Object.fromEntries(records.map((r) => [r.id, r]));

  return res.json(
    logs.map((l) => {
      const rec = recordById[l.attendanceRecordId];
      return {
        id: l.id,
        timestamp: l.timestamp,
        by: l.admin?.name || 'Unknown admin',
        attendanceRecordId: l.attendanceRecordId,
        student: rec?.student?.name || 'Unknown student',
        course: rec?.session?.course?.code || '—',
        from: (l.previousStatus || '').toLowerCase(),
        to: (l.newStatus || '').toLowerCase(),
        reason: l.reason,
      };
    })
  );
}

// Powers the Users tab.
async function listUsers(_req, res) {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, rollNumber: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });
  return res.json(users);
}

// Powers the header stat pills.
async function stats(_req, res) {
  const [students, teachers, overrides] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.user.count({ where: { role: 'TEACHER' } }),
    prisma.auditLog.count(),
  ]);
  return res.json({ students, teachers, overrides });
}

module.exports = { addHoliday, deleteHoliday, listHolidays, overrideAttendance, auditLogs, listUsers, stats };
