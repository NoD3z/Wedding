import { timingSafeEqual, createHash } from "node:crypto";
import { storage, signMedia } from "../../server/storage.mjs";

export const config = {
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip"] },
};
const hash = (value) => createHash("sha256").update(value).digest();
const reply = (status, body = {}) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

export default async function invitation(request) {
  if (request.method !== "POST") return reply(405);
  if (request.headers.get("content-type") !== "application/json")
    return reply(415);
  const password = process.env.WEDDING_GUEST_CODE;
  if (!password || password.length < 10) return reply(503);
  const payload = await request.json().catch(() => null);
  if (
    typeof payload?.code !== "string" ||
    !timingSafeEqual(hash(payload.code), hash(password))
  )
    return reply(401);
  try {
    return reply(200, await signMedia(storage(process.env)));
  } catch {
    return reply(503);
  }
}
