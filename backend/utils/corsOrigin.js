const createCorsOriginValidator = (allowedOrigins) => (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }

  return callback(new Error("Origin is not allowed by CORS"));
};

module.exports = createCorsOriginValidator;