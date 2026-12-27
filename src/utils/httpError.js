export class HttpError extends Error {
  constructor(status, message, details = null, headers = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = Array.isArray(details) && details.length > 0 ? details : null;
    this.headers = headers;
  }
}
