import { randomUUID, timingSafeEqual, createHash } from "node:crypto";
import { storage } from "../../server/storage.mjs";
import { readParty, validateParty, portraits } from "../../server/party.mjs";

export const config = {
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip"] },
};
const reply = (status, body = {}) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const hash = (value) => createHash("sha256").update(value).digest();

export default async function party(request) {
  if (request.method !== "POST") return reply(405);
  const secret = process.env.WEDDING_ADMIN_CODE;
  if (
    !secret ||
    secret.length < 16 ||
    [
      process.env.WEDDING_GUEST_CODE,
      process.env.SUPABASE_SECRET_KEY,
      process.env.SUPABASE_PUBLISHABLE_KEY,
    ].includes(secret)
  )
    return reply(503);
  if (
    !timingSafeEqual(
      hash(request.headers.get("x-party-code") || ""),
      hash(secret),
    )
  )
    return reply(401);
  try {
    const bucket = storage(process.env).from("wedding-media");
    if (request.headers.get("content-type") === "image/jpeg") {
      const bytes = Buffer.from(await request.arrayBuffer());
      if (
        bytes.length > 2000000 ||
        bytes.length < 4 ||
        bytes.readUInt16BE() !== 0xffd8 ||
        bytes.readUInt16BE(bytes.length - 2) !== 0xffd9
      )
        return reply(400);
      const path = "party/portraits/" + randomUUID() + ".jpg";
      const { error } = await bucket.upload(path, bytes, {
        contentType: "image/jpeg",
      });
      return error ? reply(502) : reply(201, { path });
    }
    const body = await request.json().catch(() => null);
    if (body?.action === "load")
      return reply(200, await portraits(bucket, await readParty(bucket)));
    if (body?.action !== "save") return reply(400);
    let rows;
    try {
      rows = validateParty(body.rows);
    } catch {
      return reply(400);
    }
    await portraits(bucket, rows);
    const { error } = await bucket.upload(
      "party/members.json",
      Buffer.from(JSON.stringify(rows)),
      { contentType: "application/json", upsert: true, cacheControl: "0" },
    );
    return error ? reply(502) : reply(200);
  } catch {
    return reply(502);
  }
}
