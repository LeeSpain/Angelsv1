import { Request, Response, NextFunction } from 'express';

// ---------------------------------------------------------------------------
// Middleware: requestLogger
// Logs method, path, status code, response time, and user ID (if present).
// Uses only console — no external dependencies.
// ---------------------------------------------------------------------------
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  // Capture the original end method so we can log after the response is sent
  const originalEnd = res.end;

  res.end = function (this: Response, ...args: any[]): Response {
    const duration = Date.now() - start;
    const userId = req.user?.id ?? 'anon';
    const status = res.statusCode;

    const logLine = [
      `[${new Date().toISOString()}]`,
      req.method,
      req.originalUrl,
      status,
      `${duration}ms`,
      `user=${userId}`,
    ].join(' ');

    // Use appropriate log level based on status code
    if (status >= 500) {
      console.error(logLine);
    } else if (status >= 400) {
      console.warn(logLine);
    } else {
      console.log(logLine);
    }

    return originalEnd.apply(this, args as any);
  } as any;

  next();
}
