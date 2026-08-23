const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { myCourses, createSession, submitAttendance } = require('../controllers/teacherController');

router.use(authenticate, requireRole('TEACHER'));
router.get('/courses', myCourses);
router.post('/sessions', createSession);
router.post('/sessions/:sessionId/attendance', submitAttendance);

module.exports = router;
