import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { EMAIL_REGEX } from '../utils/validators.js';

const COOKIE_NAME = 'adminToken';

function signToken(admin) {
  return jwt.sign({ id: admin._id, role: admin.role }, env.jwtSecret, { expiresIn: '7d' });
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password || !EMAIL_REGEX.test(String(email).trim())) {
    throw new AppError('Please provide a valid email address and password.', 400);
  }

  const admin = await Admin.findOne({ email: String(email).trim().toLowerCase() }).select('+passwordHash');
  if (!admin || !(await bcrypt.compare(String(password), admin.passwordHash))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(admin);
  setAuthCookie(res, token);
  return sendSuccess(res, {
    admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
  }, 'Signed in successfully.');
}

export async function me(req, res) {
  return sendSuccess(res, { admin: req.admin });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, { path: '/', sameSite: 'strict', secure: env.nodeEnv === 'production' });
  return sendSuccess(res, null, 'Signed out successfully.');
}
