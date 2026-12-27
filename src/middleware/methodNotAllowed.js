// Takes the list of supported methods for a path, for example 'GET, POST'.
function methodNotAllowed(allowedMethods) {
  return (req, res) => {
    res.status(405).set('Allow', allowedMethods).json({
      error: {
        status: 405,
        message: `Method ${req.method} not allowed. Allowed: ${allowedMethods}`,
      },
    });
  };
}

module.exports = methodNotAllowed;
