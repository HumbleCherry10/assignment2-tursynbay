import { HttpError } from '../utils/httpError.js';

export function validate(validatorFn, options = {}) {
  return (req, res, next) => {
    if (req.body === null || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return next(new HttpError(400, 'Request body must be a JSON object'));
    }

    const { errors, data } = validatorFn(req.body, options);

    if (errors.length > 0) {
      return next(new HttpError(400, 'Validation failed', errors));
    }

    req.body = data;
    return next();
  };
}
