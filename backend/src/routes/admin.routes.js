const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const {
  addHoliday, deleteHoliday, listHolidays, overrideAttendance, auditLogs, listUsers, stats,
} = require('../controllers/adminController');

router.use(authenticate, requireRole('ADMIN'));
router.get('/holidays', listHolidays);
router.post('/holidays', addHoliday);
router.delete('/holidays/:id', deleteHoliday);
router.patch('/attendance/:attendanceRecordId', overrideAttendance);
router.get('/audit-logs', auditLogs);
router.get('/users', listUsers);
router.get('/stats', stats);

module.exports = router;
