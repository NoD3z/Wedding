import test from "node:test";
import assert from "node:assert/strict";
import admin from "../netlify/functions/party.mjs";
import guest from "../netlify/functions/invitation.mjs";
import defaults from "../js/defaults.js";
import { validateContent } from "../server/content.mjs";

test("content validation restricts references, links and story length", () => {
  const doc = defaults.initialContent([]);
  assert.equal(validateContent(doc).routes.length, 14);
  for (const invalid of [
    { music: "cms/000000000001.json" },
    { items: doc.items.slice(0, 1) },
    { reel: [{ path: "../guest-uploads/photo.jpg" }] },
    {
      hotels: [
        { name: "Hotel", address: "Enugu", booking: "javascript:alert(1)" },
      ],
    },
    { rsvp: "http://unsafe.test" },
  ])
    assert.throws(() => validateContent({ ...doc, ...invalid }));
});

test("draft, publish, guest access, stale edits and history through both functions", async (t) => {
  const env = process.env;
  const adminCode = "only-for-test-admin";
  const code = "only-for-test-guest";
  process.env = {
    ...env,
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SECRET_KEY: "sb_secret_testing",
    WEDDING_ADMIN_CODE: adminCode,
    WEDDING_GUEST_CODE: code,
  };
  t.after(() => {
    process.env = env;
  });
  const files = new Map();
  const unknown = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url).pathname.split("/object/")[1];
    if (path === "list/wedding-media") {
      const { prefix } = JSON.parse(options.body);
      return Response.json(
        [...files.keys()]
          .filter((k) => k.startsWith(prefix + "/"))
          .sort()
          .reverse()
          .map((k) => ({ name: k.split("/").pop() })),
      );
    }
    if (path.startsWith("sign/")) {
      return Response.json(
        JSON.parse(options.body).paths.map((path) => ({
          path,
          signedURL: "/object/sign/" + path + "?token=test",
        })),
      );
    }
    const key = path.replace(/^(authenticated\/)?wedding-media\//, "");
    if (key.startsWith("cms/") && options.method === "POST") {
      if (files.has(key))
        return Response.json({ error: "Duplicate" }, { status: 409 });
      files.set(key, options.body.toString());
      return Response.json({ Key: key });
    }
    if (files.has(key)) return new Response(files.get(key));
    unknown.push(path);
    return Response.json({ error: "unexpected" }, { status: 400 });
  });
  const call = (fn, body) =>
    fn(
      new Request("https://example.org", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-party-code": adminCode,
        },
        body: JSON.stringify(body),
      }),
    );
  const edit = (action, revision, extra = {}) =>
    call(admin, { action, revision, ...extra });
  const open = async (password) =>
    (await call(guest, { code: password })).json();
  const initial = await (await edit("load")).json();
  const content = { ...initial.content, travel: "Draft transport" };
  const fabricPath = "party/portraits/12345678-1234-1234-1234-123456789012.jpg";
  content.fabrics.female.photos.push({ path: fabricPath, caption: "Lace" });
  content.fabrics.female.url = "https://ankoo.example/female";
  content.fabrics.male.url = "https://ankoo.example/male";
  content.rsvp = "https://www.zola.com/wedding/test/rsvp";
  assert.equal((await edit("draft", 0, { content })).status, 200);
  assert.notEqual((await open(code)).content.travel, content.travel);
  assert.equal((await edit("publish", 0, { content })).status, 409);
  assert.equal((await edit("publish", 1, { content })).status, 200);
  const publicData = await open(code);
  assert.deepEqual(publicData.content.fabrics, content.fabrics);
  assert.equal(publicData.content.rsvp, content.rsvp);
  assert.ok(publicData.urls[fabricPath].includes("?token=test"));
  assert.equal(publicData.content.travel, content.travel);
  assert.deepEqual(Object.keys(publicData).sort(), ["content", "urls"]);
  const password = "a-new-test-passphrase";
  assert.equal((await edit("password", 2, { password })).status, 200);
  assert.ok(![...files.values()].join("").includes(password));
  assert.equal((await call(guest, { code })).status, 401);
  assert.equal(
    (await edit("publish", 3, { content: { ...content, travel: "New info" } }))
      .status,
    200,
  );
  const restored = await (await edit("restore", 4, { version: 2 })).json();
  assert.equal(restored.content.travel, content.travel);
  assert.equal((await open(password)).content.travel, "New info");
  assert.equal(
    (await edit("publish", 4, { content: restored.content })).status,
    200,
  );
  assert.equal((await open(password)).content.travel, content.travel);
  assert.deepEqual(unknown, []);
});

test("legacy order link carries into both sections without resetting later edits", () => {
  const old = defaults.initialContent([]);
  delete old.fabrics;
  old.anko = "https://ankoo.example/shared";
  const updated = validateContent(old);
  for (const group of Object.values(updated.fabrics))
    assert.equal(group.url, old.anko);
  updated.ceremony = "Edited invitation";
  updated.fabrics.male.url = "";
  assert.deepEqual(validateContent(updated), updated);
  updated.fabrics.female.url = "javascript:alert(1)";
  assert.throws(() => validateContent(updated));
});
