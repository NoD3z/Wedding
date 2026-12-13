import { storage } from "../../server/storage.mjs";
import {
  currentContent,
  readState,
  matches,
  signedContent,
} from "../../server/content.mjs";
export const config = {
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip"] },
};
const reply = (status, body = {}) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export default async function invitation(request) {
  if (request.method !== "POST") return reply(405);
  if (request.headers.get("content-type") !== "application/json")
    return reply(415);
  const payload = await request.json().catch(() => null);
  if (!payload?.code) return reply(401);
  try {
    const client = storage(process.env);
    const bucket = client.from("wedding-media");
    const state = await readState(bucket);
    if (!state.password && !process.env.WEDDING_GUEST_CODE) return reply(503);
    if (!matches(payload.code, state.password, process.env.WEDDING_GUEST_CODE))
      return reply(401);
    return reply(
      200,
      await signedContent(client, await currentContent(bucket, state)),
    );
  } catch {
    return reply(503);
  }
}
