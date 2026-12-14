import { z } from "zod";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import defaults from "../js/defaults.js";
import { readParty, validateParty } from "./party.mjs";

const text = z.string().max(5000);
const short = z.string().max(160);
const link = z.union([z.literal(""), z.url({ protocol: /^https$/ })]);
const photo = z
  .string()
  .regex(/^(photos\/photo-[0-5]\.webp|party\/portraits\/[a-f0-9-]{36}\.jpg)$/);
const picture = z.object({ path: photo, caption: short.default("") });
const vendor = z.object({
  name: short,
  address: text.default(""),
  note: text.default(""),
  phone: short.default(""),
  wa: short.default(""),
  link: text.default(""),
});
const list = (schema) => z.array(schema).max(80);
const strings = Object.entries(defaults.initialContent([]))
  .filter(([, v]) => typeof v === "string")
  .map(([k]) => [k, text]);
const fabric = z.object({
  name: short,
  description: text,
  url: link,
  photos: list(picture),
});
const schema = z.object({
  ...Object.fromEntries(strings),
  mapPin: link,
  rsvp: link,
  anko: link,
  fabrics: z.object({ female: fabric, male: fabric }),
  enuguLink: link,
  peaceLink: link,
  items: list(picture.extend({ year: short })).min(2),
  reel: list(picture),
  inspiration: list(picture),
  schedule: list(z.object({ time: short, name: short, address: text })),
  colors: list(
    z.object({ name: short, tone: z.string().regex(/^#[a-f0-9]{6}$/i) }),
  ),
  faqs: list(z.object({ question: short, answer: text })),
  routes: list(
    z.object({
      departure: short,
      route: text,
      via: z.enum(["LOS", "ABV", "LOS,ABV", ""]),
    }),
  ),
  hotels: list(
    z.object({
      name: short,
      address: text,
      rate: short.default(""),
      instagram: short.default(""),
      phone: short.default(""),
      whatsapp: short.default(""),
      booking: link.default(""),
    }),
  ),
  picks: z.object(
    Object.fromEntries(
      Object.keys(defaults.pickTypes).map((k) => [k, list(vendor)]),
    ),
  ),
  partyRows: z.array(z.unknown()).max(100),
  music: z.string().regex(/^audio\/(golibe-live|[a-f0-9-]{36})\.mp3$/),
  autoplay: z.boolean(),
  showMap: z.boolean(),
  typeface: z.enum(["Romance", "Bodoni", "Garamond"]),
});

export function validateContent(input) {
  const clean = schema.parse(defaults.invitationUpdate(structuredClone(input)));
  clean.partyRows = validateParty(clean.partyRows);
  if (JSON.stringify(clean).length > 150000) throw Error("Content too large");
  return clean;
}

// A new, monotonically numbered object for each save makes stale writes fail
// even when two editors attempt to save the same revision simultaneously.
const file = (n) => "cms/" + String(n).padStart(12, "0") + ".json";
export async function readState(bucket, revision) {
  if (revision === undefined) {
    const { data, error } = await bucket.list("cms", {
      limit: 1,
      sortBy: { column: "name", order: "desc" },
    });
    if (error) throw Error("Cannot list content");
    if (!data.length) return { revision: 0, history: [] };
    if (!/^\d{12}\.json$/.test(data[0].name)) throw Error("Invalid revision");
    revision = Number(data[0].name.slice(0, 12));
  }
  const { data, error } = await bucket.download(file(revision));
  if (error) throw Error("Cannot read content");
  const state = JSON.parse(await data.text());
  if (state.revision !== revision) throw Error("Invalid content");
  return state;
}
export async function writeState(bucket, state) {
  const next = { ...state, revision: state.revision + 1 };
  const { error } = await bucket.upload(
    file(next.revision),
    Buffer.from(JSON.stringify(next)),
    { contentType: "application/json", upsert: false },
  );
  if (error) throw Error("Cannot write content");
  return next;
}
export async function currentContent(bucket, state) {
  return (
    state.published ||
    validateContent(defaults.initialContent(await readParty(bucket)))
  );
}
export function passwordHash(password) {
  const salt = randomBytes(16).toString("hex");
  return { salt, digest: scryptSync(password, salt, 32).toString("hex") };
}
export function matches(code, override, fallback) {
  if (typeof code !== "string" || code.length > 128) return false;
  if (override)
    return timingSafeEqual(
      scryptSync(code, override.salt, 32),
      Buffer.from(override.digest, "hex"),
    );
  const digest = (s) => createHash("sha256").update(s).digest();
  return (
    !!fallback &&
    fallback.length >= 10 &&
    timingSafeEqual(digest(code), digest(fallback))
  );
}
export async function signedContent(client, input) {
  const content = validateContent(input);
  const photos = [
    ...content.items,
    ...content.reel,
    ...content.inspiration,
    ...content.fabrics.female.photos,
    ...content.fabrics.male.photos,
    ...content.partyRows,
  ];
  const urls = {};
  await Promise.all(
    [
      [
        "wedding-media",
        [...new Set(photos.map((p) => p.path).filter(Boolean))],
      ],
      ["wedding-audio", [content.music]],
    ].map(async ([bucket, paths]) => {
      const { data, error } = await client
        .from(bucket)
        .createSignedUrls(paths, 3600);
      if (error) throw Error("Cannot sign media");
      for (const path of paths) {
        const item = data.find((x) => x.path === path);
        if (!item?.signedUrl || item.error) throw Error("Missing media");
        urls[path] = item.signedUrl;
      }
    }),
  );
  return { content, urls };
}
