const test = require("node:test");
const assert = require("node:assert/strict");
const resolveMongoUri = require("./mongoUri");

test("accepts the documented MONGO_URI variable", () => {
  assert.equal(resolveMongoUri({ MONGO_URI: "mongodb://localhost/test" }), "mongodb://localhost/test");
});

test("prefers MONGODB_URI when both aliases are configured", () => {
  assert.equal(resolveMongoUri({
    MONGO_URI: "mongodb://localhost/legacy",
    MONGODB_URI: "mongodb://localhost/current",
  }), "mongodb://localhost/current");
});

test("fails clearly when no MongoDB URI is configured", () => {
  assert.throws(() => resolveMongoUri({}), /MONGO_URI or MONGODB_URI/);
});