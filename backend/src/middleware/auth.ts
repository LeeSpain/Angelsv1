import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface TokenPayload {
  id: string;
  email: string;
  role: string;
  name: string;
}

// Extend Express Request so downstream handlers can access `req.user`
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

// ---------------------------------------------------------------------------
// JWT Secret
// ---------------------------------------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  console.warn(
    '[AUTH] WARNING: JWT_SECRET is not set. Using insecure dev fallback. ' +
    'Set JWT_SECRET in your environment before deploying to production.',
  );
  return '__dev_fallback_secret_do_not_use_in_production__';
})();

export { JWT_SECRET };

// ---------------------------------------------------------------------------
// Middleware: authenticateToken
// ---------------------------------------------------------------------------
export function authenticateToken(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Provide a Bearer token.' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token.' });
    return;
  }
}
