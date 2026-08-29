const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

const BCRYPT_SALT_ROUNDS = 12;

function generateToken(user) {
  return jwt.sign(
    {
      id: String(user._id || user.id),
      email: user.email,
      role: user.role || 'operator',
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

async function register({ name, email, password, role = 'operator' }) {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error('An account with this email address already exists.');
    error.statusCode = 409;
    error.code = 'EMAIL_ALREADY_EXISTS';
    throw error;
  }

  // Hash password with bcrypt cost factor 12
  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const newUser = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: ['admin', 'operator'].includes(role) ? role : 'operator',
    lastLogin: new Date(),
  });

  const token = generateToken(newUser);

  return {
    token,
    user: {
      id: String(newUser._id || newUser.id),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      lastLogin: newUser.lastLogin,
      createdAt: newUser.createdAt,
    },
  };
}

async function login({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();

  // Find user and include password
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    const error = new Error('Invalid email or password credentials.');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    const error = new Error('Invalid email or password credentials.');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user);

  return {
    token,
    user: {
      id: String(user._id || user.id),
      name: user.name,
      email: user.email,
      role: user.role,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    },
  };
}

async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User profile not found.');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
  };
}

module.exports = {
  register,
  login,
  getMe,
  generateToken,
};
