const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const userRepository = require('../repositories/userRepository');

const JWT_SECRET = process.env.JWT_SECRET || 'campus-lost-found-development-secret';
const JWT_EXPIRES_IN = '2h';

function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeEmail(value) {
  return normalizeText(value).toLowerCase();
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function validateRegisterPayload(payload) {
  const name = normalizeText(payload.name);
  const email = normalizeEmail(payload.email);
  const password = typeof payload.password === 'string' ? payload.password : '';
  const errors = [];

  if (name.length < 2) errors.push('Name must be at least 2 characters.');
  if (!isEmail(email)) errors.push('A valid email is required.');
  if (password.length < 6) errors.push('Password must be at least 6 characters.');

  if (errors.length) throw createHttpError(errors.join(' '), 400);
  return { name, email, password };
}

function validateLoginPayload(payload) {
  const email = normalizeEmail(payload.email);
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!isEmail(email) || !password) {
    throw createHttpError('Email and password are required.', 400);
  }

  return { email, password };
}

async function register(payload) {
  const data = validateRegisterPayload(payload);
  const existingUser = userRepository.findUserByEmail(data.email);
  if (existingUser) {
    throw createHttpError('This email is already registered.', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = userRepository.createUser({
    id: uuidv4(),
    name: data.name,
    email: data.email,
    passwordHash,
    createdAt: new Date().toISOString()
  });

  return {
    token: signToken(user),
    user: sanitizeUser(user)
  };
}

async function login(payload) {
  const data = validateLoginPayload(payload);
  const user = userRepository.findUserByEmail(data.email);
  if (!user) {
    throw createHttpError('Invalid email or password.', 401);
  }

  const passwordMatches = await bcrypt.compare(data.password, user.passwordHash);
  if (!passwordMatches) {
    throw createHttpError('Invalid email or password.', 401);
  }

  return {
    token: signToken(user),
    user: sanitizeUser(user)
  };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw createHttpError('Invalid or expired token.', 401);
  }
}

module.exports = {
  validateRegisterPayload,
  validateLoginPayload,
  register,
  login,
  verifyToken,
  sanitizeUser
};
