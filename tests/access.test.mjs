import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import jwt from "jsonwebtoken";
import { createUser, request } from "./client.mjs";

describe("post access", () => {
  const PUBLIC = "Everyone may read this";
  const DRAFT = "Only Alice may read this";
  let alice, bob, post, draft, notAllowed;

  const create = async (title, published, token) => {
    const reply = await request("/api/blogs", { method: "POST", token, body: { title, content: "Text", published } });
    assert.equal(reply.status, 201);
    return reply.json;
  };

  before(async () => {
    [alice, bob] = await Promise.all([createUser("alice"), createUser("bob")]);
    post = await create(PUBLIC, true, alice.token);
    draft = await create(DRAFT, false, alice.token);
    notAllowed = [
      { who: "a visitor", status: 401 },
      { who: "a forged login", token: jwt.sign({ id: alice.id }, "wrong secret"), status: 401 },
      {
        who: "an expired login",
        token: jwt.sign({ id: alice.id }, process.env.TOKEN_SECRET, { expiresIn: -10 }),
        status: 401,
      },
      { who: "another user", token: bob.token, status: 404 },
    ];
  });

  test("only the author can edit a post", async () => {
    for (const { who, token, status } of notAllowed) {
      const reply = await request(`/api/blogs/${post._id}`, { method: "PUT", token, body: { title: "Hacked" } });
      assert.equal(reply.status, status, who);
    }
    assert.equal((await request(`/api/blogs/${post._id}`)).json.title, PUBLIC);
  });

  test("only the author can delete a post", async () => {
    for (const { who, token, status } of notAllowed) {
      const reply = await request(`/api/blogs/${post._id}`, { method: "DELETE", token });
      assert.equal(reply.status, status, who);
    }
    assert.equal((await request(`/api/blogs/${post._id}`)).status, 200);
  });

  test("visitors cannot create posts", async () => {
    const reply = await request("/api/blogs", { method: "POST", body: { title: "Spam", content: "Text" } });
    assert.equal(reply.status, 401);
  });

  test("a post cannot be given to another author", async () => {
    const reply = await request(`/api/blogs/${post._id}`, {
      method: "PUT",
      token: alice.token,
      body: { content: "New text", author: bob.id },
    });
    assert.equal(reply.status, 200);
    assert.equal(reply.json.content, "New text");
    assert.equal(reply.json.author, alice.id);
  });

  test("database operators are refused as values", async () => {
    const body = { title: { $gt: "" } };
    assert.equal((await request(`/api/blogs/${post._id}`, { method: "PUT", token: alice.token, body })).status, 400);
  });

  test("public pages show published posts and hide drafts", async () => {
    for (const path of ["/", "/blog", "/api/blogs", "/feed.rss", `/blog/profile/${alice.id}`]) {
      const page = await request(path);
      assert.equal(page.status, 200, path);
      assert.ok(page.text.includes(PUBLIC), `${path} must show the published post`);
      assert.ok(!page.text.includes(DRAFT), `${path} must hide the draft`);
    }
    const sitemap = await request("/sitemap.xml");
    assert.ok(sitemap.text.includes(post._id));
    assert.ok(!sitemap.text.includes(draft._id));
  });

  test("a draft opens for its author only", async () => {
    for (const { who, token } of notAllowed) {
      assert.equal((await request(`/api/blogs/${draft._id}`, { token })).status, 404, who);
      for (const path of [`/blog/${draft._id}`, `/blog/preview/${draft._id}`, `/blog/${draft._id}/edit`]) {
        assert.ok(!(await request(path, { token })).text.includes(DRAFT), `${who} on ${path}`);
      }
    }
    assert.equal((await request(`/api/blogs/${draft._id}`, { token: alice.token })).status, 200);
    for (const path of [`/blog/preview/${draft._id}`, `/blog/profile/${alice.id}`]) {
      assert.ok((await request(path, { token: alice.token })).text.includes(DRAFT), path);
    }
  });

  test("a deleted post disappears everywhere", async () => {
    const title = "Soon to be deleted";
    const { _id } = await create(title, true, alice.token);
    const pages = ["/blog", "/api/blogs", "/feed.rss", `/blog/profile/${alice.id}`];
    for (const path of pages) assert.ok((await request(path)).text.includes(title), `${path} before`);

    assert.equal((await request(`/api/blogs/${_id}`, { method: "DELETE", token: alice.token })).status, 200);
    assert.equal((await request(`/api/blogs/${_id}`)).status, 404);
    for (const path of pages) assert.ok(!(await request(path)).text.includes(title), `${path} after`);
  });
});
