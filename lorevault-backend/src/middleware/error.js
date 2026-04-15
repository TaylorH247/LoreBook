export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = Number(err.status || 500);
  const message = err.expose ? err.message : 'Server error';

  // eslint-disable-next-line no-console
  console.error(err);

  res.status(status).json({ error: message });
}
