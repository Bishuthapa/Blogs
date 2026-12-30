import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { SITE, PASSWORD, auth, emailedLink, signup } from "./client.mjs";

describe("account", () => {
  const email = "carol@example.com";
  let created;

  before(async () => {
    created = await signup("carol", email);
  });

  test("signup creates the account and sends an email", () => {
    assert.equal(created.status, 201);
    assert.equal(created.json.emailSent, true);
  });

  test("the verification link points to this site and works once", async () => {
    const link = await emailedLink(email, "verify-email");
    assert.equal(link.site, SITE);
    assert.equal((await auth("verify-email", { token: link.token })).status, 200);
    assert.equal((await auth("verify-email", { token: link.token })).status, 400);
  });

  test("signup refuses a username that is taken", async () => {
    const reply = await signup("carol", "other@example.com");
    assert.equal(reply.status, 409);
    assert.match(reply.json.message, /Username/);
  });

  test("signup refuses an email that is taken", async () => {
    const reply = await signup("caroline", email);
    assert.equal(reply.status, 409);
    assert.match(reply.json.message, /Email/);
  });

  test("signup refuses a username that is too long", async () => {
    assert.equal((await signup("u".repeat(26), "long@example.com")).status, 400);
  });

  test("signup says when the email could not be sent", async () => {
    const reply = await signup("dave", "fail@example.com");
    assert.equal(reply.status, 201);
    assert.equal(reply.json.emailSent, false);
  });

  test("login does not reveal whether an account exists", async () => {
    const wrongPassword = await auth("login", { email, password: "wrong-pass-1" });
    const noAccount = await auth("login", { email: "nobody@example.com", password: "wrong-pass-1" });
    assert.equal(wrongPassword.status, 401);
    assert.equal(noAccount.status, 401);
    assert.deepEqual(wrongPassword.json, noAccount.json);
  });

  test("forgot password does not reveal whether an account exists", async () => {
    const known = await auth("forgot-password", { email });
    const unknown = await auth("forgot-password", { email: "nobody@example.com" });
    assert.equal(known.status, 200);
    assert.equal(unknown.status, 200);
    assert.deepEqual(known.json, unknown.json);
  });

  test("a password reset link replaces the password and works once", async () => {
    const newPassword = "second-pass-2";
    await auth("forgot-password", { email });
    const link = await emailedLink(email, "reset-password");
    assert.equal(link.site, SITE);

    const reset = (token) => auth("reset-password", { token, password: newPassword, confirmPassword: newPassword });
    assert.equal((await reset("not-a-real-token")).status, 400);
    assert.equal((await reset(link.token)).status, 200);
    assert.equal((await reset(link.token)).status, 400);

    assert.equal((await auth("login", { email, password: PASSWORD })).status, 401);
    assert.equal((await auth("login", { email, password: newPassword })).status, 200);
  });
});
