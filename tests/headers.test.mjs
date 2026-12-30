import assert from "node:assert/strict";
import { test } from "node:test";
import { request } from "./client.mjs";

test("pages send the security headers", async () => {
  const { headers } = await request("/login");
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "DENY");
  assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.equal(headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
});
