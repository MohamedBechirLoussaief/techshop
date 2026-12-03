const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function readUser(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
      req.user = await User.findById(payload.id);
    } catch (err) {
      req.user = null;
    }
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Vous devez être connecté' });
  }
  next();
}

module.exports = { readUser, requireAuth };
