import assert from "node:assert/strict";
import { test } from "node:test";
import { localPath } from "../lib/redirect.ts";

test("login keeps addresses on this site", () => {
  for (const path of ["/blog/create-blog", "/blog/abc/edit?x=1#y"]) assert.equal(localPath(path, "/blog"), path);
});

test("login never leads to another site", () => {
  const addresses = [
    "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "/\n/evil.example",
    "/\r/evil.example", "/\t\\evil.example", "/.//evil.example", "/x/..//evil.example", "javascript:alert(1)",
    "", undefined, ["/a"],
  ];
  for (const address of addresses) {
    const result = new URL(localPath(address, "/blog"), "https://site.example");
    assert.equal(result.host, "site.example", JSON.stringify(address));
  }
});
