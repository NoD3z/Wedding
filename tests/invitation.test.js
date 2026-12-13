const test = require("node:test");
const assert = require("node:assert/strict");
const {
  digitsOf,
  contactLink,
  rateOf,
  pickLink,
  validateBackup,
} = require("../js/rules");
const { embedPhotos } = require("../js/media");

test("local and international phone formats resolve to WhatsApp", () => {
  for (const raw of ["0801 234 5678", "+2348012345678", "002348012345678"]) {
    assert.equal(digitsOf(raw), "2348012345678");
    assert.match(contactLink(raw)[1], /^https:\/\/wa.me\/2348012345678\?/);
  }
  assert.equal(contactLink("123"), undefined);
});

test("vendor handles and HTTPS links only", () => {
  assert.equal(pickLink("@shop"), "https://www.instagram.com/shop/");
  assert.equal(pickLink("https://example.com"), "https://example.com/");
  for (const input of [
    "javascript:alert(1)",
    "http://example.com",
    "@bad/name",
  ]) {
    assert.equal(pickLink(input), undefined);
  }
});

test("hotel rates require positive whole naira amounts", () => {
  assert.equal(rateOf("₦25,000"), "From ₦25,000 per night");
  for (const raw of ["", "0", "-100", "1.2"]) assert.equal(rateOf(raw), "");
});

test("backup validation preserves local stories and rejects external photos", () => {
  const draft = {
    names: "A",
    date: "B",
    venue: "C",
    items: [{ year: "2020", caption: "Hi", src: "assets/photos/photo-0.webp" }],
  };
  assert.equal(validateBackup({ version: 1, draft }), draft);
  assert.throws(() => validateBackup({ version: 2, draft }));
  for (const key of ["items", "maids", "men", "reel"]) {
    assert.throws(() =>
      validateBackup({
        version: 1,
        draft: {
          ...draft,
          [key]: [{ ...draft.items[0], src: "https://example.org/a.jpg" }],
        },
      }),
    );
  }
});

test("exports resolve each distinct photo once and preserve placeholders", async () => {
  const draft = {
    items: [{ src: "a" }],
    maids: [{}],
    men: [{ src: "a" }],
    reel: [{ src: "data:b" }],
  };
  const calls = [];
  await embedPhotos(draft, async (path) => {
    calls.push(path);
    return "data:" + path;
  });
  assert.deepEqual(calls, ["a"]);
  assert.deepEqual(draft, {
    items: [{ src: "data:a" }],
    maids: [{}],
    men: [{ src: "data:a" }],
    reel: [{ src: "data:b" }],
  });
});

test("failed media fetch prevents an incomplete export", async () => {
  await assert.rejects(
    embedPhotos({ items: [{ src: "missing" }] }, async () => {
      throw Error("missing");
    }),
    /missing/,
  );
});

test("legacy draft paths migrate once without rewriting embedded media", () => {
  const { migratePhotoPaths } = require("../js/rules");
  const draft = {
    items: [{ src: "photo-0.webp" }],
    maids: [{ src: "bridesmaid-1.jpg" }, { src: "data:image/jpeg;base64,AA==" }],
  };
  migratePhotoPaths(migratePhotoPaths(draft));
  assert.equal(draft.items[0].src, "assets/photos/photo-0.webp");
  assert.equal(draft.maids[0].src, "assets/party/bridesmaid-1.jpg");
  assert.equal(draft.maids[1].src, "data:image/jpeg;base64,AA==");
});
