function read(file) {
  return new Promise((resolve, reject) => {
    let r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
async function inline(path) {
  if (path.startsWith("data:")) return path;
  let response = await fetch(path);
  if (!response.ok) throw Error();
  return read(await response.blob());
}
function downloadFile(blob, name) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 120000);
}
function archive(files) {
  const parts = [],
    directory = [],
    encoder = new TextEncoder();
  let offset = 0,
    dirLength = 0;
  const table = Uint32Array.from({ length: 256 }, (_, i) => {
    for (let n = 0; n < 8; n++) i = i & 1 ? (i >>> 1) ^ 0xedb88320 : i >>> 1;
    return i;
  });
  function record(...fields) {
    const buf = new Uint8Array(fields.reduce((a, [n]) => a + n, 0)),
      dv = new DataView(buf.buffer);
    let pos = 0;
    for (let [n, v] of fields) {
      dv["setUint" + n * 8](pos, v, true);
      pos += n;
    }
    return buf;
  }
  for (let [name, bytes] of files) {
    let crc = 0xffffffff;
    for (let b of bytes) crc = (crc >>> 8) ^ table[(crc ^ b) & 255];
    const path = encoder.encode(name),
      common = [
        [2, 20],
        [2, 0],
        [2, 0],
        [2, 0],
        [2, 0x5821],
        [4, crc ^ 0xffffffff],
        [4, bytes.length],
        [4, bytes.length],
        [2, path.length],
        [2, 0],
      ];
    const local = record([4, 0x04034b50], ...common),
      central = record(
        [4, 0x02014b50],
        [2, 20],
        ...common,
        [2, 0],
        [2, 0],
        [2, 0],
        [4, 0],
        [4, offset],
      );
    parts.push(local, path, bytes);
    directory.push(central, path);
    offset += local.length + path.length + bytes.length;
    dirLength += central.length + path.length;
  }
  return new Blob(
    [
      ...parts,
      ...directory,
      record(
        [4, 0x06054b50],
        [2, 0],
        [2, 0],
        [2, files.size],
        [2, files.size],
        [4, dirLength],
        [4, offset],
        [2, 0],
      ),
    ],
    { type: "application/zip" },
  );
}

const albumKeys = ["maids", "men", "reel"];
async function embedPhotos(draft, resolve, keys = ["items", ...albumKeys]) {
  const cache = new Map();
  // Process sequentially to bound peak memory during encoding.
  for (const key of keys)
    for (const item of draft[key] || []) {
      const path = item.src;
      if (!path || path.startsWith("data:")) continue;
      if (!cache.has(path)) cache.set(path, await resolve(path));
      item.src = cache.get(path);
    }
}
async function exportDocument(original) {
  const doc = original.cloneNode(true);
  // Embedded CSS resolves URLs relative to the exported HTML.
  const link = doc.querySelector('link[rel="stylesheet"]');
  const response = await fetch(link.getAttribute("href"));
  if (!response.ok) throw Error("Unable to load invitation styles");
  const style = document.createElement("style");
  style.textContent = (await response.text()).replaceAll("url(../assets/", "url(assets/");
  link.replaceWith(style);

  for (const script of doc.querySelectorAll("script[data-app][src]")) {
    const response = await fetch(script.getAttribute("src"));
    if (!response.ok) throw Error("Unable to load invitation scripts");
    script.removeAttribute("src");
    script.textContent = await response.text();
  }
  return doc;
}
if (typeof module !== "undefined") module.exports = { embedPhotos };

async function preparePhoto(file, limit, quality = 0.86) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, limit / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const src = canvas.toDataURL("image/jpeg", quality);
    if (!src.startsWith("data:image/jpeg;base64,"))
      throw Error("JPEG encoding failed");
    return src;
  } finally {
    URL.revokeObjectURL(url);
  }
}
