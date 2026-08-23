const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { hashPassword, verifyPassword } = require('../utils/hash');

async function register(req, res) {
  const { name, email, password, role, rollNumber } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'name, email, password, role are required' });
  }
  // NOTE: ADMIN accounts must never be self-service — anyone hitting this public
  // endpoint could otherwise grant themselves full admin access. Admins are
  // provisioned via the seed script or directly by an existing admin.
  if (!['STUDENT', 'TEACHER'].includes(role)) {
    return res.status(400).json({ error: 'role must be STUDENT or TEACHER' });
  }
  if (role === 'STUDENT' && !rollNumber) {
    return res.status(400).json({ error: 'rollNumber is required for students' });
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = await hashPassword(password);
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role, rollNumber: role === 'STUDENT' ? rollNumber : null },
    });
    return res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    if (err.code === 'P2002' && err.meta?.target?.includes('rollNumber')) {
      return res.status(409).json({ error: 'Roll number already registered' });
    }
    throw err;
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );

  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, rollNumber: user.rollNumber },
  });
}

module.exports = { register, login };
