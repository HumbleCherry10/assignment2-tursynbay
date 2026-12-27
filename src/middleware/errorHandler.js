import { HttpError } from '../utils/httpError.js';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid JSON in request body',
      },
    });
  }

  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({
      error: {
        status: 413,
        message: 'Request body is too large',
      },
    });
  }

  if (err instanceof HttpError) {
    Object.entries(err.headers).forEach(([key, value]) => {
      res.set(key, value);
    });

    const error = {
      status: err.status,
      message: err.message,
    };

    if (err.details) {
      error.details = err.details;
    }

    return res.status(err.status).json({ error });
  }

  console.error(`[${req.id || 'unknown'}] Unexpected server error:`, err);

  return res.status(500).json({
    error: {
      status: 500,
      message: 'Internal server error',
      requestId: req.id,
    },
  });
}
