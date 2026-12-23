const resolveMongoUri = (environment) => {
  const uri = environment.MONGODB_URI || environment.MONGO_URI;
  if (!uri) throw new Error("Set MONGO_URI or MONGODB_URI to connect to MongoDB.");
  return uri;
};

module.exports = resolveMongoUri;