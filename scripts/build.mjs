import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import {
  albums,
  checkBuckets,
  signMedia,
  storage,
} from "../server/storage.mjs";

const env = process.env;
const production = env.CONTEXT === "production";
const secure = !!env.WEDDING_GUEST_CODE;
if (production) {
  const client = storage(env);
  await checkBuckets(client);
  console.log("Verified all three private Supabase buckets");
  if (!secure)
    throw Error("Set WEDDING_GUEST_CODE before deploying private media");
  {
    if (
      env.WEDDING_GUEST_CODE.length < 10 ||
      env.WEDDING_GUEST_CODE.length > 128
    )
      throw Error("Use a 10–128 character guest password");
    if (env.SEED_WEDDING_MEDIA === "true") {
      for (const [bucket, paths] of Object.entries(albums)) {
        for (const path of paths) {
          const type = path.endsWith(".mp3")
            ? "audio/mpeg"
            : path.endsWith(".jpg")
              ? "image/jpeg"
              : "image/webp";
          const { error } = await client
            .from(bucket)
            .upload(path, await readFile("assets/" + path), {
              contentType: type,
              upsert: false,
            });
          if (error && error.statusCode != 409 && error.error !== "Duplicate")
            throw Error("Upload failed for " + path);
        }
      }
    }
    await signMedia(client);
    console.log("Verified private invitation media");
  }
}
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const file of ["admin", "css", "js", "music-test.html", "assets/images"])
  await cp(file, "dist/" + file, { recursive: true });
let page = await readFile("index.html", "utf8");
{
  page = page
    .replace('<html lang="en-GB">', '<html lang="en-GB" data-private>')
    .replace('inputmode="numeric" maxlength="4"', 'maxlength="128"')
    .replace(
      '<div id="message"',
      '<button type="submit">Open invitation</button><div id="message"',
    )
    .replace(' src="assets/audio/golibe-live.mp3"', "");
}
await writeFile("dist/index.html", page);
