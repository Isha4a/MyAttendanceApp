/**
 * Seeds a demo admin, teacher, two students, one course, and one holiday
 * so you can hit the API immediately after `npm run prisma:migrate`.
 * Run with: npm run seed
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hash = (pw) => bcrypt.hash(pw, 12);

  const admin = await prisma.user.create({
    data: { name: 'Admin User', email: 'admin@my-attendance.dev', passwordHash: await hash('Admin@123'), role: 'ADMIN' },
  });

  const teacher = await prisma.user.create({
    data: { name: 'Prof. Rao', email: 'teacher@my-attendance.dev', passwordHash: await hash('Teach@123'), role: 'TEACHER' },
  });

  const course = await prisma.course.create({
    data: { code: 'CS301', name: 'Database Systems', teacherId: teacher.id },
  });

  const student1 = await prisma.user.create({
    data: {
      name: 'Aisha Khan', email: 'aisha@my-attendance.dev', passwordHash: await hash('Student@123'),
      role: 'STUDENT', rollNumber: 'CS21B001',
    },
  });
  const student2 = await prisma.user.create({
    data: {
      name: 'Rohan Verma', email: 'rohan@my-attendance.dev', passwordHash: await hash('Student@123'),
      role: 'STUDENT', rollNumber: 'CS21B002',
    },
  });

  await prisma.enrollment.createMany({
    data: [
      { studentId: student1.id, courseId: course.id },
      { studentId: student2.id, courseId: course.id },
    ],
  });

  await prisma.holiday.create({
    data: { date: new Date(new Date().getFullYear(), 9, 2), description: 'Gandhi Jayanti' },
  });

  // A scheduled (not yet completed) session so the Student "Timetable" tab and
  // Teacher "Take Attendance" flow both have real data right after seeding.
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  await prisma.classSession.create({
    data: { courseId: course.id, teacherId: teacher.id, scheduledAt: tomorrow, status: 'SCHEDULED' },
  });

  console.log('Seed complete:', { admin: admin.email, teacher: teacher.email, students: [student1.email, student2.email] });
}

main().finally(() => prisma.$disconnect());
