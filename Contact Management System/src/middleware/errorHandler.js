const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  let statusCode = err.statusCode || 500;
  let message =
    err.message || 'Internal Server Error';
  if (err.name === 'ValidationError') {
    statusCode = 400;

    const errors = Object.values(err.errors).map(
      (error) => ({
        field: error.path,
        message: error.message,
      })
    );

    return res.status(statusCode).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  if (err.code === 11000) {
    statusCode = 400;

    const field = Object.keys(
      err.keyPattern || {}
    )[0];

    message = `${field || 'Field'} already exists`;
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;