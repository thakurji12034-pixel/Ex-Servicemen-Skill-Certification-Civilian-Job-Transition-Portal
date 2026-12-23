export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'Uploaded file exceeds the 2 MB maximum limit' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ success: false, message: 'A duplicate record already exists' });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource identifier format' });
  }
  const status = err?.statusCode || 500;
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err?.message || 'Request failed';
  return res.status(status).json({ success: false, message });
}
