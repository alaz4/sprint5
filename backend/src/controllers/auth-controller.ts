import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '../models/User';

const INVALID_CREDENTIALS_MSG = 'Invalid email or password';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password } = req.body ?? {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({ error: { message: 'name, email and password are required' } });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: { message: 'Password must be at least 6 characters' } });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: { message: 'Email already in use' } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    return res.status(201).json(user);
  } catch (err: any) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: { message: 'Email already in use' } });
    }
    if (err?.name === 'ValidationError') {
      return res.status(400).json({ error: { message: err.message } });
    }
    return next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({ error: { message: 'email and password are required' } });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: { message: INVALID_CREDENTIALS_MSG } });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: { message: INVALID_CREDENTIALS_MSG } });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error('JWT_SECRET is not configured'));
    }

    const expiresIn = (process.env.JWT_EXPIRES_IN || '1h') as SignOptions['expiresIn'];
    const token = jwt.sign({ sub: String(user._id) }, secret, { expiresIn });

    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    return res.json(user);
  } catch (err) {
    return next(err);
  }
}
