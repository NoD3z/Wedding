import { albums } from "./storage.mjs";

const rosterFile = "members.json";
const original = albums["wedding-media"].filter((path) =>
  path.startsWith("party/"),
);
export function initialParty() {
  return [
    ...original.map((path) => ({ group: "maids", name: "", role: "", path })),
    { group: "maids", name: "Eniola", role: "", path: "" },
    ...Array.from({ length: 3 }, () => ({
      group: "maids",
      name: "",
      role: "",
      path: "",
    })),
  ];
}

export function validateParty(rows) {
  if (!Array.isArray(rows) || rows.length > 100) throw Error("Invalid party");
  return rows.map(({ group, name, role, path }) => {
    if (
      !["maids", "men"].includes(group) ||
      ![name, role, path].every(
        (value) => typeof value === "string" && value.length <= 100,
      ) ||
      (path &&
        !original.includes(path) &&
        !/^party\/portraits\/[0-9a-f-]{36}\.jpg$/.test(path))
    )
      throw Error("Invalid member");
    return { group, name: name.trim(), role: role.trim(), path };
  });
}

export async function readParty(bucket) {
  const listing = await bucket.list("party", { search: rosterFile });
  if (listing.error) throw Error("Party unavailable");
  if (!listing.data.some((file) => file.name === rosterFile))
    return initialParty();
  const { data, error } = await bucket.download("party/" + rosterFile);
  if (error) throw Error("Party unavailable");
  return validateParty(JSON.parse(await data.text()));
}

export async function portraits(bucket, rows, urls = {}) {
  const paths = [
    ...new Set(
      rows
        .map((row) => row.path)
        .filter((path) => path && !urls["assets/" + path]),
    ),
  ];
  if (paths.length) {
    const { data, error } = await bucket.createSignedUrls(paths, 3600);
    if (error) throw Error("Unable to sign portraits");
    for (const entry of data) {
      if (!entry.signedUrl || entry.error) throw Error("Missing portrait");
      urls["assets/" + entry.path] = entry.signedUrl;
    }
  }
  return rows.map((row) => ({
    ...row,
    src: urls["assets/" + row.path] || "",
    framing: original.indexOf(row.path) + 1,
  }));
}
