export function logger(req, res, next) {
  const startTime = Date.now();
  const shortId = req.id ? req.id.slice(0, 8) : '--------';

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const requestPath = req.originalUrl ? req.originalUrl.split('?')[0] : req.url;
    console.log(`[${timestamp}] ${shortId} ${req.method} ${requestPath} ${res.statusCode} - ${durationMs}ms`);
  });

  next();
}
