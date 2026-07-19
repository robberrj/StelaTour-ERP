import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: any;
}

export function createError(message: string, status = 500, code?: string): ApiError {
  const err: ApiError = new Error(message);
  err.status = status;
  err.code = code;
  return err;
}

export function errorMiddleware(err: ApiError, req: Request, res: Response, next: NextFunction): void {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[ERROR] ${status} - ${message}`, err.stack);
  }

  res.status(status).json({
    success: false,
    error: message,
    code: err.code,
    details: err.details,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}
