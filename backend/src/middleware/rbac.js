/**
 * requireRole('TEACHER', 'ADMIN') -> only those roles may proceed.
 * Must run after `authenticate` (relies on req.user.role).
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: requires role ${allowedRoles.join(' or ')}` });
    }
    next();
  };
}

module.exports = { requireRole };
