import assert from "node:assert/strict";

const { TEST_URL, TEST_MAIL_PORT } = process.env;
if (!TEST_URL) throw new Error('Run the tests with "npm test"');

export const SITE = TEST_URL;
export const PASSWORD = "secret-pass-1";

/** Sends a request as the owner of `token`, or as a visitor without one. */
export async function request(path, { method = "GET", body, token } = {}) {
  const response = await fetch(SITE + path, {
    method,
    redirect: "manual",
    headers: { "content-type": "application/json", ...(token && { cookie: `token=${token}` }) },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  const isJson = response.headers.get("content-type")?.includes("application/json");
  return { status: response.status, headers: response.headers, text, json: isJson ? JSON.parse(text) : null };
}

export const auth = (action, body) => request(`/api/auth/${action}`, { method: "POST", body });

export const signup = (username, email, password = PASSWORD) =>
  auth("signup", { username, email, password, confirmPassword: password });

/** Creates an account and logs in. */
export async function createUser(username) {
  const email = `${username}@example.com`;
  assert.equal((await signup(username, email)).status, 201);
  const login = await auth("login", { email, password: PASSWORD });
  assert.equal(login.status, 200);
  const token = /token=([^;]+)/.exec(login.headers.get("set-cookie"))[1];
  const { id } = (await request("/api/auth/me", { token })).json;
  return { id, email, token };
}

/** The newest link to `page` that was emailed to this address. */
export async function emailedLink(email, page) {
  const mails = await (await fetch(`http://127.0.0.1:${TEST_MAIL_PORT}`)).json();
  const mail = mails.findLast((m) => m.to.some((to) => to.email === email) && m.html.includes(`/${page}?`));
  assert.ok(mail, `no ${page} email for ${email}`);
  const link = new URL(/href="([^"]+)"/.exec(mail.html)[1]);
  return { site: link.origin, path: link.pathname, token: link.searchParams.get("token") };
}
