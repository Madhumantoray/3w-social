const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validatePassword } = require('../lib/password');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error('Server auth secret is not configured');
    err.statusCode = 500;
    throw err;
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const formatUser = (user) => ({
  id: user._id.toString(),
  username: user.username,
  email: user.email,
  createdAt: user.createdAt,
});

const signup = async (req, res, next) => {
  try {
    const rawUsername = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!rawUsername || !rawEmail || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    if (rawUsername.length < 3 || rawUsername.length > 30) {
      return res.status(400).json({ message: 'Username must be between 3 and 30 characters' });
    }

    if (!USERNAME_REGEX.test(rawUsername)) {
      return res
        .status(400)
        .json({ message: 'Username can only contain letters, numbers, dots, underscores, and hyphens' });
    }

    if (!EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // Length is checked in bytes here, not characters: bcryptjs silently ignores
    // anything past the 72nd byte, so a longer password would be stored as its
    // first 72 bytes and any other password sharing that prefix would sign in.
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.ok) {
      return res.status(400).json({ message: passwordCheck.message });
    }

    const existingEmail = await User.findOne({ email: rawEmail }).lean();
    if (existingEmail) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const existingUsername = await User.findOne({ username: rawUsername }).lean();
    if (existingUsername) {
      return res.status(409).json({ message: 'Username is already taken' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: rawUsername,
      email: rawEmail,
      passwordHash,
    });

    const token = signToken(user);

    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!rawEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: rawEmail });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);

    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  signup,
  login,
};
