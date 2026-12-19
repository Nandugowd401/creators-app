const { verifyToken } = require('../utils/authUtils');
const { findCreatorById } = require('../store/dataStore');

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
  const creator = await findCreatorById(decoded.id);
  if (!creator) {
    return res.status(401).json({ error: 'Account not found.' });
  }
  req.creator = creator;
  req.creatorId = creator._id ? String(creator._id) : creator.id;
  next();
}

module.exports = { requireAuth };
