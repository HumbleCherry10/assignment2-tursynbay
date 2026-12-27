import { HttpError } from '../utils/httpError.js';

export function methodNotAllowed(allowedMethods) {
  const allowHeader = allowedMethods.join(', ');

  return (req, res, next) => {
    next(
      new HttpError(
        405,
        `Method ${req.method} is not allowed. Allowed: ${allowHeader}`,
        null,
        { Allow: allowHeader },
      ),
    );
  };
}
