import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
    }
  }
}

export function auth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: { message: 'Unauthorized' } });
  }

  const token = authHeader.slice(7);
  if (!token || token.includes(' ')) {
    return res.status(401).json({ error: { message: 'Unauthorized' } });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET is not configured'));
  }

  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload !== 'object' || payload === null || typeof payload.sub !== 'string') {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    req.user = { id: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ error: { message: 'Unauthorized' } });
  }
}
