const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { myAttendance, upcomingSessions } = require('../controllers/studentController');

router.use(authenticate, requireRole('STUDENT'));
router.get('/me/attendance', myAttendance);
router.get('/me/sessions/upcoming', upcomingSessions);

module.exports = router;
