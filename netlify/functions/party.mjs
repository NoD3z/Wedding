import { randomUUID, timingSafeEqual, createHash } from "node:crypto";
import { storage } from "../../server/storage.mjs";
import {
  currentContent,
  readState,
  writeState,
  validateContent,
  signedContent,
  passwordHash,
} from "../../server/content.mjs";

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
    const client = storage(process.env);
    const bucket = client.from("wedding-media");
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
    if (body?.action === "audio") {
      const path = "audio/" + randomUUID() + ".mp3";
      const { data, error } = await client
        .from("wedding-audio")
        .createSignedUploadUrl(path);
      if (error) return reply(502);
      return reply(200, { path, url: data.signedUrl });
    }
    if (
      !["load", "draft", "publish", "restore", "password"].includes(
        body?.action,
      )
    )
      return reply(400);
    let state = await readState(bucket);
    const summary = () => ({
      revision: state.revision,
      history: state.history,
      customPassword: !!state.password,
      draft: !!state.draft,
    });
    if (body.action === "load") {
      const content = state.draft || (await currentContent(bucket, state));
      return reply(200, {
        ...summary(),
        ...(await signedContent(client, content)),
      });
    }
    if (body.revision !== state.revision) return reply(409);
    if (body.action === "password") {
      const value = body.password;
      if (
        typeof value !== "string" ||
        (value &&
          (value.trim().length < 10 ||
            value.length > 128 ||
            [
              secret,
              process.env.SUPABASE_SECRET_KEY,
              process.env.SUPABASE_PUBLISHABLE_KEY,
            ].includes(value)))
      )
        return reply(400);
      state.password = value ? passwordHash(value) : null;
      state = await writeState(bucket, state);
      return reply(200, summary());
    }
    if (body.action === "restore") {
      if (body.version === 0)
        return reply(
          200,
          await signedContent(client, await currentContent(bucket, {})),
        );
      if (!state.history.some((h) => h.revision === body.version))
        return reply(400);
      const past = await readState(bucket, body.version);
      return reply(200, await signedContent(client, past.published));
    }
    let content;
    try {
      content = validateContent(body.content);
    } catch (e) {
      return reply(400, {
        field: e.issues?.[0]?.path.join(".") || "Wedding party or content size",
      });
    }
    const signed = await signedContent(client, content);
    if (body.action === "draft") state.draft = content;
    else {
      state.published = content;
      delete state.draft;
      state.history = [
        { revision: state.revision + 1, date: new Date().toISOString() },
        ...state.history,
      ].slice(0, 20);
    }
    state = await writeState(bucket, state);
    return reply(200, { ...summary(), ...signed });
  } catch {
    return reply(502);
  }
}
