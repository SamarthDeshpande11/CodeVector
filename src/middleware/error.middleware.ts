import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  status?: number;
  details?: any;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log the full stack trace for developer visibility
  console.error('[Error Handler] Caught exception:', err);

  const status = err.statusCode || err.status || 500;
  const message = err.message || 'An unexpected error occurred';

  res.status(status).json({
    success: false,
    error: {
      message,
      status,
      details: err.details || null,
    },
  });
}
