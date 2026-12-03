const jwt = require('jsonwebtoken');
const User = require('../models/User');

function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    return res.status(400).json({ message: 'Cet email est déjà utilisé' });
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: createToken(user), user });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = email ? await User.findOne({ email: email.toLowerCase() }) : null;
  if (!user || !(await user.comparePassword(password || ''))) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  }
  res.json({ token: createToken(user), user });
}

async function me(req, res) {
  res.json(req.user);
}

module.exports = { register, login, me };
