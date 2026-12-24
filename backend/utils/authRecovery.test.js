const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const authController = require("../controllers/authController");

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    cookies: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    cookie(name, val, opts) {
      this.cookies[name] = { val, opts };
    },
    clearCookie(name) {
      delete this.cookies[name];
    },
  };
  return res;
};

test("Registration, duplicate email, sign-in, and full password recovery with local mail sink", async () => {
  const store = new Map();
  let capturedResetUrl = null;
  const originalFetch = global.fetch;

  // Local mail sink via mocked Resend API
  process.env.RESEND_API_KEY = "test_resend_key";
  process.env.EMAIL_FROM = "PlacementHub <noreply@placementhub.example>";
  process.env.FRONTEND_URL = "https://placement-hub-rouge-rho.vercel.app";

  global.fetch = async (_url, opts) => {
    const payload = JSON.parse(opts.body);
    const match = payload.html.match(/https:\/\/[^\s"<]+\/reset-password\?token=[a-f0-9]+/);
    capturedResetUrl = match ? match[0] : null;
    return {
      ok: true,
      status: 200,
      json: async () => ({ id: "req_test_123" }),
    };
  };

  // Stub User model methods against in-memory store
  const origFindOne = User.findOne;
  const origCreate = User.create;
  const origFindOneAndUpdate = User.findOneAndUpdate;

  User.findOne = async (query) => {
    if (query.email) {
      return store.get(query.email) || null;
    }
    return null;
  };

  User.create = async (doc) => {
    const record = {
      _id: "user_1",
      id: "user_1",
      role: "Student",
      tokenVersion: 0,
      ...doc,
      async save() {
        store.set(this.email, this);
        return this;
      },
    };
    store.set(record.email, record);
    return record;
  };

  User.findOneAndUpdate = async (filter, update) => {
    for (const u of store.values()) {
      if (
        u.resetPasswordToken === filter.resetPasswordToken &&
        u.resetPasswordExpires &&
        u.resetPasswordExpires > filter.resetPasswordExpires.$gt
      ) {
        Object.assign(u, update.$set);
        if (update.$inc?.tokenVersion) {
          u.tokenVersion = (u.tokenVersion || 0) + update.$inc.tokenVersion;
        }
        return u;
      }
    }
    return null;
  };

  try {
    // 1. Register with mixed-case email
    const regRes = createMockRes();
    await authController.registerUser(
      { body: { name: "Test Student", email: "  Student@Example.COM ", password: "Password123!" } },
      regRes
    );
    assert.equal(regRes.statusCode, 201);
    assert.equal(regRes.body.data.email, "student@example.com");
    assert.ok(regRes.cookies.ph_token);

    // 2. Duplicate registration returns 409
    const dupRes = createMockRes();
    await authController.registerUser(
      { body: { name: "Test Student", email: "student@example.com", password: "Password123!" } },
      dupRes
    );
    assert.equal(dupRes.statusCode, 409);

    // 3. Forgot password -> captures link from local mail sink
    const forgotRes = createMockRes();
    await authController.forgotPassword({ body: { email: "student@example.com" } }, forgotRes);
    assert.equal(forgotRes.statusCode, 200);
    assert.ok(capturedResetUrl, "Expected reset URL in local mail sink");

    const rawToken = new URL(capturedResetUrl).searchParams.get("token");
    assert.ok(rawToken);

    // 4. Reset password once -> succeeds & increments tokenVersion
    const resetRes = createMockRes();
    await authController.resetPassword({ body: { token: rawToken, password: "NewPassword456!" } }, resetRes);
    assert.equal(resetRes.statusCode, 200);
    assert.equal(store.get("student@example.com").tokenVersion, 1);

    // 5. Reuse same token -> rejected (400)
    const reuseRes = createMockRes();
    await authController.resetPassword({ body: { token: rawToken, password: "AnotherPassword789!" } }, reuseRes);
    assert.equal(reuseRes.statusCode, 400);

    // 6. Old password rejected, new password signs in
    const oldLoginRes = createMockRes();
    await authController.loginUser({ body: { email: "student@example.com", password: "Password123!" } }, oldLoginRes);
    assert.equal(oldLoginRes.statusCode, 401);

    const newLoginRes = createMockRes();
    await authController.loginUser(
      { body: { email: "student@example.com", password: "NewPassword456!", rememberMe: true } },
      newLoginRes
    );
    assert.equal(newLoginRes.statusCode, 200);
    assert.ok(newLoginRes.body.data.token);

    // 7. Unknown email & provider outage return neutral 200 response
    const unknownRes = createMockRes();
    await authController.forgotPassword({ body: { email: "unknown@example.com" } }, unknownRes);
    assert.equal(unknownRes.statusCode, 200);

    global.fetch = async () => ({ ok: false, status: 500 });
    store.get("student@example.com").lastResetRequestAt = null;
    const outageRes = createMockRes();
    await authController.forgotPassword({ body: { email: "student@example.com" } }, outageRes);
    assert.equal(outageRes.statusCode, 200);
    assert.equal(outageRes.body.message, unknownRes.body.message);
  } finally {
    global.fetch = originalFetch;
    User.findOne = origFindOne;
    User.create = origCreate;
    User.findOneAndUpdate = origFindOneAndUpdate;
    delete process.env.RESEND_API_KEY;
  }
});
