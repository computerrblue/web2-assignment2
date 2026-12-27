function logger(req, res, next) {
  const startedAt = Date.now();

  // "finish" fires after the response is sent, when the final status is known.
  res.on('finish', () => {
    const time = new Date(startedAt).toISOString();
    const shortId = req.id.slice(0, 8);
    const duration = Date.now() - startedAt;
    console.log(
      `[${time}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
    );
  });

  next();
}

module.exports = logger;
