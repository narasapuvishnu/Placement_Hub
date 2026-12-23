const test = require("node:test");
const assert = require("node:assert/strict");
const createCorsOriginValidator = require("./corsOrigin");

test("allows requests without an Origin header", () => {
  const validateOrigin = createCorsOriginValidator(["https://placementhub.example"]);

  validateOrigin(undefined, (error, allowed) => {
    assert.equal(error, null);
    assert.equal(allowed, true);
  });
});

test("allows configured origins", () => {
  const validateOrigin = createCorsOriginValidator(["https://placementhub.example"]);

  validateOrigin("https://placementhub.example", (error, allowed) => {
    assert.equal(error, null);
    assert.equal(allowed, true);
  });
});

test("rejects origins that are not configured", () => {
  const validateOrigin = createCorsOriginValidator(["https://placementhub.example"]);

  validateOrigin("https://untrusted.example", (error, allowed) => {
    assert.match(error.message, /not allowed by CORS/);
    assert.equal(allowed, undefined);
  });
});