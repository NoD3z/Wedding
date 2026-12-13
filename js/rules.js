function digitsOf(raw) {
  let number = String(raw || "")
    .trim()
    .replace(/[\s().-]/g, "")
    .replace(/^(\+|00)/, "");
  if (/^0\d{10}$/.test(number)) number = "234" + number.slice(1);
  return /^[1-9]\d{7,14}$/.test(number) ? number : "";
}
function contactLink(raw) {
  const val = String(raw || "").trim();
  if (/^@[\w.]{1,30}$/.test(val))
    return [
      "Message Chidera on Instagram",
      "https://www.instagram.com/" + val.slice(1) + "/",
    ];
  if (/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(val))
    return ["Email Chidera", "mailto:" + val + "?subject=Airbnb%20in%20Enugu"];
  const number = digitsOf(val);
  if (number)
    return [
      "WhatsApp Chidera",
      "https://wa.me/" +
        number +
        "?text=" +
        encodeURIComponent(
          "Hi Chidera! Could you help me book an Airbnb in Enugu for the wedding?",
        ),
    ];
}
function rateOf(raw) {
  const n = String(raw ?? "").replace(/[₦,\s]/g, "");
  return /^\d{1,12}$/.test(n) && Number(n) > 0
    ? "From ₦" + Number(n).toLocaleString("en-GB") + " per night"
    : "";
}
function pickLink(raw) {
  const v = String(raw || "").trim();
  if (/^@[a-z0-9_.]{1,30}$/i.test(v))
    return "https://www.instagram.com/" + v.slice(1) + "/";
  try {
    const u = new URL(v);
    if (u.protocol === "https:") return u.href;
  } catch {}
}

// Older IndexedDB drafts and version 1 backups used root-relative filenames.
function migratePhotoPaths(draft) {
  for (const key of ["items", "maids", "men", "reel"]) {
    for (const item of draft[key] || []) {
      if (/^photo-[0-5]\.webp$/.test(item.src)) item.src = "assets/photos/" + item.src;
      if (/^bridesmaid-[1-5]\.jpg$/.test(item.src)) item.src = "assets/party/" + item.src;
    }
  }
  return draft;
}

function validateBackup({ version, draft }) {
  if (
    version !== 1 ||
    !Array.isArray(draft.items) ||
    !draft.items.length ||
    !draft.items.every(
      (x) =>
        typeof x.year === "string" &&
        typeof x.caption === "string" &&
        /^((?:assets\/photos\/)?photo-[0-5]\.webp$|data:image\/jpeg;base64,)/.test(x.src),
    ) ||
    !["names", "date", "venue"].every((k) => typeof draft[k] === "string")
  )
    throw Error();
  for (const k of ["maids", "men", "reel"])
    if (
      draft[k] &&
      (!Array.isArray(draft[k]) ||
        !draft[k].every(
          (x) =>
            x &&
            typeof x === "object" &&
            (!x.src || /^data:image\/jpeg;base64,/.test(x.src)),
        ))
    )
      throw Error();

  return draft;
}
if (typeof module !== "undefined")
  module.exports = { migratePhotoPaths, digitsOf, contactLink, rateOf, pickLink, validateBackup };
