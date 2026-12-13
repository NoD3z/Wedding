import test from "node:test";
import assert from "node:assert/strict";
import invitation from "../netlify/functions/invitation.mjs";
import { checkBuckets, storage, signMedia } from "../server/storage.mjs";

test("configuration refuses untrusted endpoints and legacy keys", () => {
  assert.throws(() =>
    storage({
      SUPABASE_URL: "https://example.org",
      SUPABASE_SECRET_KEY: "sb_secret_test",
    }),
  );
  assert.throws(() =>
    storage({
      SUPABASE_URL: "https://test.supabase.co",
      SUPABASE_SECRET_KEY: "legacy",
    }),
  );
});

test("missing or public buckets block deployment", async () => {
  for (const data of [null, { public: true }]) {
    await assert.rejects(checkBuckets({ getBucket: async () => ({ data }) }));
  }
  await assert.rejects(
    signMedia({
      from: () => ({ createSignedUrls: async () => ({ data: [] }) }),
    }),
  );
});

test("only authenticated requests sign the fixed media list", async (t) => {
  const original = process.env;
  process.env = {
    ...original,
    WEDDING_GUEST_CODE: "example-only-test",
    SUPABASE_URL: "https://test.supabase.co",
    SUPABASE_SECRET_KEY: "sb_secret_test",
  };
  t.after(() => {
    process.env = original;
  });
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (String(url).includes("/object/list/")) return Response.json([]);
    calls.push(String(url));
    const { paths, expiresIn } = JSON.parse(options.body);
    assert.equal(expiresIn, 3600);
    return Response.json(
      paths.map((path) => ({
        path,
        signedURL: "/object/sign/" + path + "?token=test",
      })),
    );
  });
  const post = (code) =>
    invitation(
      new Request("https://example.org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, path: "guest-uploads/private" }),
      }),
    );
  assert.equal((await post("wrong")).status, 401);
  assert.equal(calls.length, 0);
  const response = await post("example-only-test");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  const { content, urls } = await response.json();
  assert.equal(Object.keys(urls).length, 12);
  assert.equal(content.partyRows.filter((row) => urls[row.path]).length, 5);
  assert.match(urls["photos/photo-0.webp"], /token=test/);
  assert.equal(calls.length, 2);
  assert.ok(calls.every((url) => !url.includes("guest-uploads")));
  delete process.env.WEDDING_GUEST_CODE;
  assert.equal((await post("nonempty")).status, 503);
});

import admin from "../netlify/functions/party.mjs";
import { validateParty } from "../server/party.mjs";
test("party editor rejects guest credentials and unrelated storage objects", async (t) => {
  const original = process.env;
  process.env = {
    ...original,
    WEDDING_GUEST_CODE: "test-guest-code",
    WEDDING_ADMIN_CODE: "different-test-admin",
  };
  t.after(() => {
    process.env = original;
  });
  const response = await admin(
    new Request("https://example.org", {
      method: "POST",
      headers: { "x-party-code": "test-guest-code" },
    }),
  );
  assert.equal(response.status, 401);
  const member = { group: "men", name: " Name ", role: "Best man", path: "" };
  assert.equal(validateParty([member])[0].name, "Name");
  assert.throws(() =>
    validateParty([{ ...member, path: "party/members.json" }]),
  );
  assert.throws(() => validateParty([{ ...member, group: "unexpected" }]));
});
