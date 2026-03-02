import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

// ---------------------------------------------------------------------------
// Middleware factory: validate(schema)
// Validates req.body against a Zod schema.
// Returns 400 with structured error details on failure.
// ---------------------------------------------------------------------------
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // parse will throw ZodError if validation fails
      const parsed = schema.parse(req.body);
      // Replace body with the parsed (and potentially transformed) value
      req.body = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const formatted = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        res.status(400).json({
          error: 'Validation failed',
          details: formatted,
        });
        return;
      }

      // Unexpected error - re-throw so global handler catches it
      next(err);
    }
  };
}
