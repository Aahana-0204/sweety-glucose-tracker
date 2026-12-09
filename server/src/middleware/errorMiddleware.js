module.exports = (error, req, res, _next) => {
  let status = error.status || 500;
  let message = error.message;
  if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON request body.';
  }
  if (error.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
  }
  if (status >= 500) {
    message = 'Something went wrong. Please try again.';
    console.error('Request failed:', error.code || error.name);
  }
  res.status(status).json({ success: false, message });
};
