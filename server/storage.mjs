import { createClient } from "@supabase/supabase-js";

export const albums = {
  "wedding-media": [
    ...Array.from({ length: 6 }, (_, i) => `photos/photo-${i}.webp`),
    ...Array.from({ length: 5 }, (_, i) => `party/bridesmaid-${i + 1}.jpg`),
  ],
  "wedding-audio": ["audio/golibe-live.mp3"],
};

export function storage(env) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = env;
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ||
    !key?.startsWith("sb_secret_")
  )
    throw Error("Check SUPABASE_URL and SUPABASE_SECRET_KEY");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage;
}

export async function checkBuckets(client) {
  for (const id of [...Object.keys(albums), "guest-uploads"]) {
    const { data, error } = await client.getBucket(id);
    if (error || data?.public !== false)
      throw Error("Check access and private visibility for " + id);
  }
}

export async function signMedia(client, includeOriginalParty = true) {
  const urls = {};
  await Promise.all(
    Object.entries(albums).map(async ([bucket, paths]) => {
      if (!includeOriginalParty)
        paths = paths.filter((path) => !path.startsWith("party/"));
      const { data, error } = await client
        .from(bucket)
        .createSignedUrls(paths, 3600);
      if (error) throw Error("Signing failed");
      for (const path of paths) {
        const entry = data?.find((item) => item.path === path);
        if (!entry?.signedUrl || entry.error) throw Error("Missing " + path);
        urls["assets/" + path] = entry.signedUrl;
      }
    }),
  );
  return urls;
}
