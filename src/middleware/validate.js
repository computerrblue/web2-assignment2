// Takes the validation function of a model and returns a middleware that uses it.
// partial = true is for PATCH: only the fields that were sent are checked.
function validate(getErrors, { partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body;
    const isObject =
      typeof body === 'object' && body !== null && !Array.isArray(body);
    const details = isObject
      ? getErrors(body, { partial })
      : ['request body must be a JSON object'];

    if (details.length > 0) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details },
      });
    }
    next();
  };
}

module.exports = validate;
