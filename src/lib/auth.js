// C:\Projects\haak\src\lib\auth.js
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'dev_please_change_me';

function signJwt(payload, opts = {}) {
  return jwt.sign(payload, SECRET, { expiresIn: '1h', ...opts });
}

function verifyJwt(token) {
  return jwt.verify(token, SECRET);
}

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'missing token' });
  try {
    req.user = verifyJwt(token);
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'invalid token' });
  }
}

module.exports = { signJwt, verifyJwt, authRequired };
