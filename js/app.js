const $ = (id) => document.getElementById(id),
  original = document.documentElement.cloneNode(true);
const privateMedia = document.documentElement.hasAttribute("data-private");
const placeholder =
  "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
const preset = JSON.parse($("saved").textContent);
const pageOptions = new URLSearchParams(location.search);
const publishedView =
  privateMedia ||
  (!preset && pageOptions.has("published") && !pageOptions.has("edit"));
let data = preset || {
  names: "Love Is Isibor",
  date: "Sunday, 2 January 2028",
  venue: "Owelli Court, Awgu, Enugu State",
  items: [
    "How it all began",
    "Hand in hand",
    "A world of our own",
    "Even in the rain",
    "Still dancing",
    "We’re engaged!",
  ].map((caption, i) => ({
    caption,
    year: ["2018", "2020", "2022", "2024", "2025", "2026"][i],
    src: privateMedia ? placeholder : "assets/photos/photo-" + i + ".webp",
  })),
};
$("editLink").hidden = privateMedia || !!preset;
history.scrollRestoration = "manual";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const storyKey = "love-is-isibor:2028:story";
let previewStory =
  !privateMedia && !preset && new URLSearchParams(location.search).has("edit");
let completed = false,
  step = 0;
function rememberStory() {
  if (!previewStory)
    try {
      localStorage.setItem(storyKey, completed ? "engaged" : String(step));
    } catch {}
}
function loadStory() {
  if (previewStory) return;
  try {
    const seen = localStorage.getItem(storyKey);
    if (seen === "engaged") completed = true;
    else if (Number.isSafeInteger(+seen) && +seen > step) step = +seen;
  } catch {}
}
loadStory();
let current = -1,
  frames = [],
  buttons = [];
let updateReel;
const homeText = {
  special: ["Invitation · heading", "Special Invitation"],
  ceremony: ["Invitation · ceremony", "Ịgba Nkwụ Nwanyị"],
  originA: ["First family · hometown (optional)", ""],
  originB: ["Second family · hometown (optional)", ""],
  children: ["Invitation · children", "Their children"],
  groomShort: ["Carousel · first name", "Dennis"],
  brideShort: ["Carousel · second name", "Chidera"],
  motto: ["Carousel · message", "Two families, One Celebration, One Forever."],
  stampDate: ["Carousel · date", "02.01.28"],
  hashtag: ["Carousel · hashtag", "#LoveIsIsi2028"],
  familyLead: ["Invitation · opening", "The families of"],
  parents: ["Invitation · parents", "Mr Charles Udeani & Mr Fredy Isibor"],
  invitation: [
    "Invitation · message",
    "cordially invite you to the traditional marriage ceremony of",
  ],
  weddingNames: ["Invitation · couple", "Chidera Udeani & Dennis Isibor"],
};
function paintReel() {
  const strip = $("ribbon"),
    last = data.items.at(-1);
  let list = (data.reel || []).filter((x) => x.src);
  if (list.length) list.unshift(last);
  else
    list = [
      last,
      { src: data["art01.png"] || "assets/images/art01.png", art: true },
      { ...last, detail: true },
      { src: data["art08.png"] || "assets/images/art08.png", art: true },
    ];
  strip.replaceChildren();
  const group = list.length;
  for (let i = 0; i <= group; i++) {
    const item = list[i % list.length],
      f = document.createElement("figure"),
      im = new Image();
    if (i === group) f.setAttribute("aria-hidden", "true");
    if (item.art) f.className = "art";
    if (item.detail) f.className = "detail";
    im.src = item.src;
    im.alt = i < list.length ? item.caption || "" : "";
    im.draggable = false;
    f.append(im);
    strip.append(f);
  }
  strip.getAnimations().forEach((a) => a.cancel());
  // The duplicate first slide aligns with the start at every loop boundary.
  const anim = strip.animate(
    [
      { transform: "translateX(0%)" },
      { transform: "translateX(-" + group * 100 + "%)" },
    ],
    {
      duration: group * 10000,
      iterations: Infinity,
      easing: reduced ? "steps(" + group + ", end)" : "linear",
    },
  );
  anim.pause();
  anim.currentTime = 0;
  let visible = false;
  strip.hidden = true;
  updateReel = () => {
    const ready =
      completed &&
      !$("gate").open &&
      !$("editor").open &&
      !document.querySelector("main").hidden;
    strip.hidden = !ready;
    const active =
      ready &&
      $("stage").getBoundingClientRect().bottom > 0 &&
      !document.hidden;
    if (active !== visible) {
      visible = active;
      if (active) anim.play();
      else anim.pause();
    }
  };
}
document.addEventListener("visibilitychange", () => updateReel?.());
const bridalPhotos = ["", "", "", "", ""];
function includeBridesmaids() {
  if (!data.sopoluchiUpdated) {
    const people = data.maids || [];
    const previous = people.find((x) =>
      /^alessia(?:\s|$)/i.test(x.name?.trim() || ""),
    );
    if (previous)
      previous.name = previous.name.trim().replace(/^alessia/i, "Sopoluchi");
    data.sopoluchiUpdated = true;
  }
  if (preset) return;
  const seen = data.bridalPhotoCount ?? (data.bridalPhotosAdded ? 4 : 0);
  if (seen >= bridalPhotos.length) return;
  data.maids ??= [];
  bridalPhotos.forEach((name, i) => {
    if (i < seen) return;
    const src = "assets/party/bridesmaid-" + (i + 1) + ".jpg";
    if (data.maids.some((x) => x.src === src)) return;
    let slot = data.maids.find((x) => !x.src && !x.name && !x.role);
    if (!slot) {
      slot = {};
      data.maids.push(slot);
    }
    Object.assign(slot, {
      name,
      role: "",
      src: privateMedia ? placeholder : src,
      framing: i + 1,
    });
  });
  data.bridalPhotoCount = bridalPhotos.length;
}
function includeEniola() {
  if (preset || data.eniolaAdded) return;
  const list = (data.maids ??= []);
  let entry = list.find((x) => /^eniola(?:\s|$)/i.test(x.name?.trim() || ""));
  if (!entry) {
    entry = list.find((x) => !x.src && !x.name && !x.role);
    if (!entry) {
      entry = {};
      list.push(entry);
    }
    entry.name = "Eniola";
  }
  entry.showInitial = true;
  data.eniolaAdded = true;
}
function partyView(box) {
  const intro = value("party");
  const visible = (x) => x.src || (x.showInitial && x.name?.trim());
  const any = ["maids", "men"].some((k) => data[k]?.some(visible));
  if (!any || intro !== extra.party[1]) el("p", intro, box);
  for (const [k, title] of [
    ["maids", "Bridesmaids"],
    ["men", "Groomsmen"],
  ]) {
    const list = (data[k] || []).filter(visible);
    if (!list.length) continue;
    el("h3", title, box);
    const grid = el("div", "", box);
    grid.className = "portraits";
    for (const x of list) {
      const fig = el("figure", "", grid);
      if (x.src) {
        const im = el("img", "", fig);
        im.src = x.src;
        if (x.framing) im.dataset.frame = x.framing;
        im.alt = x.name || (k === "maids" ? "Bridesmaid" : "Groomsman");
        im.loading = "lazy";
        im.draggable = false;
      } else {
        const mark = el("div", x.name.trim()[0].toUpperCase(), fig);
        mark.className = "partyInitial";
        mark.setAttribute("aria-hidden", "true");
      }
      if (x.name) el("figcaption", x.name, fig);
      if (x.role) el("small", x.role, fig);
    }
  }
}
function setupAlbums() {
  data.reel ??= [];

  for (const [k, num] of [
    ["reel", 0],
    ["maids", 17],
    ["men", 15],
  ]) {
    data[k] ??= [];
    while (data[k].length < num) data[k].push({ name: "", role: "" });
    const list = data[k],
      holder = $(k + "Rows"),
      isReel = k === "reel";
    function refresh() {
      holder.replaceChildren();
      list.forEach((item, i) => {
        const row = el("div", "", holder);
        row.className = "slot";
        const thumb = el("div", "", row),
          im = el("img", "", thumb);
        im.alt = "";
        if (item.src) im.src = item.src;
        const btn = el(
            "button",
            item.src ? "Change photo" : "Add photo",
            thumb,
          ),
          file = el("input", "", thumb);
        file.type = "file";
        file.accept = "image/*";
        btn.onclick = () => file.click();
        file.onchange = () => loadPhotos(file, item);
        const info = el("div", "", row);
        el(
          "b",
          (isReel
            ? "Additional photo "
            : k === "maids"
              ? "Bridesmaid "
              : "Groomsman ") +
            (i + 1),
          info,
        );
        if (isReel) field(info, "caption", "Photo description", item);
        else {
          field(info, "name", "Name", item);
          field(info, "role", "Role (optional)", item);
        }
        function action(t, fn) {
          el("button", t, info).onclick = () => {
            fn();
            refresh();
            save();
          };
        }
        if (i)
          action("Move up", () => list.splice(i - 1, 0, ...list.splice(i, 1)));
        if (i + 1 < list.length)
          action("Move down", () =>
            list.splice(i + 1, 0, ...list.splice(i, 1)),
          );
        if (isReel || item.src)
          action("Remove", () => {
            if (confirm("Remove this photo?")) {
              if (isReel) list.splice(i, 1);
              else {
                delete item.src;
                delete item.framing;
              }
            }
          });
      });
    }
    async function loadPhotos(input, target) {
      const files = Array.from(input.files);
      if (!files.length) return;
      const buttons = [
        ...$("editor").querySelectorAll("button:not(:disabled)"),
      ];
      buttons.forEach((b) => (b.disabled = true));
      let errors = 0;
      try {
        for (const [i, file] of files.entries()) {
          statusText(
            "Preparing photo " + (i + 1) + " of " + files.length + "…",
          );
          try {
            const src = await preparePhoto(file, isReel ? 1500 : 850);
            const slot =
              target || (!isReel && list.find((x) => !x.src && !x.showInitial));
            if (slot) {
              slot.src = src;
              delete slot.framing;
            } else list.push({ src, name: "", role: "", caption: "" });
          } catch {
            errors++;
          }
        }
      } finally {
        buttons.forEach((b) => (b.disabled = false));
        input.value = "";
        refresh();
        save();
        if (errors)
          alert(errors + " photo(s) could not be read. Try JPEG or PNG.");
      }
    }
    $(k + "Add").onclick = () => $(k + "Files").click();
    $(k + "Files").onchange = (e) => loadPhotos(e.target);
    refresh();
  }
}

function render() {
  if (
    typeof data.parents === "string" &&
    data.parents.trim() === "Mr Charles Udeani & Fredy Isibor"
  ) {
    data.parents = "Mr Charles Udeani & Mr Fredy Isibor";
  }
  includeBridesmaids();
  includeEniola();
  includeBeautyPicks();
  includeTailorPicks();
  paintReel();
  for (let k of ["names", "date", "venue"]) $(k).textContent = data[k];
  const word = (k) => data[k] ?? homeText[k][1];
  for (const key of Object.keys(homeText))
    if ($(key)) $(key).textContent = word(key);
  for (const key of ["parents", "weddingNames"]) {
    const block = $(key),
      parts = word(key).split("&");
    block.replaceChildren();
    parts.forEach((part, n) => {
      if (n) el("span", "&", block).className = "amp";
      block.append(document.createTextNode(part.trim()));
      if (key === "parents" && n < 2 && word(n ? "originB" : "originA"))
        el("span", word(n ? "originB" : "originA"), block).className = "origin";
    });
  }
  $("bandD").textContent = word("groomShort");
  $("bandC").textContent = word("brideShort");
  $("bandDate").textContent = word("stampDate");
  $("forever").style.setProperty(
    "--display",
    ["Romance", "Bodoni", "Garamond"].includes(data.typeface)
      ? data.typeface
      : "Romance",
  );
  step = Math.min(step, data.items.length - 1);
  $("first").src = data.items[completed ? data.items.length - 1 : step].src;
  $("story").classList.toggle("finished", completed);
  $("story").style.height = data.items.length * 100 + 96 + "svh";
  $("photos").replaceChildren();
  $("progress").replaceChildren();
  current = -1;
  buttons = [];
  frames = data.items.map((item, i) => {
    let f = document.createElement("div");
    f.className = "frame";
    let im = new Image();
    im.src = item.src;
    im.alt = item.year + " · " + item.caption;
    if (item.custom && i !== data.items.length - 1) {
      let bg = im.cloneNode();
      bg.className = "blur";
      bg.alt = "";
      f.append(bg);
      im.className = "portrait";
    }
    f.append(im);
    $("photos").append(f);
    let b = document.createElement("button");
    b.setAttribute("aria-label", "Go to " + item.year + " " + item.caption);
    b.onclick = () =>
      scrollTo({
        top:
          (i + (i === frames.length - 1 ? 0.78 : 0)) * $("stage").offsetHeight,
        behavior: reduced ? "instant" : "smooth",
      });
    $("progress").append(b);
    buttons.push(b);
    return f;
  });
  draw();
}

function ease(p) {
  p = Math.min(1, Math.max(0, p));
  return p * p * (3 - 2 * p);
}
function draw() {
  if (document.querySelector("main").hidden) return;
  const stage = $("stage"),
    h = stage.offsetHeight,
    w = stage.offsetWidth,
    tall = w / h < 0.8;
  if (!h || !frames.length) return;
  const last = frames.length - 1,
    raw = Math.max(0, -$("story").getBoundingClientRect().top / h);
  const watching = !$("gate").open && !$("editor").open;
  if (!completed && watching && raw >= last + (reduced ? 0 : 0.71)) {
    completed = true;
    step = last;
    rememberStory();
    $("first").src = data.items[last].src;
    $("story").classList.add("finished");
    scrollTo({
      top: Math.max(0, (raw - last - 0.96) * h),
      behavior: "instant",
    });
  }
  if (!completed && watching && !previewStory) {
    const passed = Math.min(last, Math.floor(raw + 0.0001));
    if (passed > step) {
      step = passed;
      rememberStory();
      $("first").src = data.items[step].src;
    }
    if (raw * h < step * h - 1)
      scrollTo({ top: step * h, behavior: "instant" });
  }
  const x = completed ? last + 0.71 : Math.max(step, raw),
    n = Math.min(last, Math.floor(x + 0.13));
  const p = x - n,
    side = n % 2 ? 1 : -1,
    final = n === last;
  const focus = reduced ? Number(final) : ease((p - 0.06) / 0.65);
  frames.forEach((f, i) => {
    const t = x - i,
      end = i === last;
    if (reduced ? i !== n : t < -0.29 || (!end && t > 1.01)) {
      f.style.visibility = "hidden";
      return;
    }
    f.style.visibility = "visible";
    const z = reduced ? Number(end) : ease((t - 0.06) / 0.65),
      entry = reduced ? 1 : ease((t + 0.29) / 0.29),
      sign = i % 2 ? 1 : -1;
    const fw = tall ? 0.68 : Math.min(0.46, (0.76 * h) / w),
      fh = tall ? 0.45 : 0.61;
    const dx = end ? 0 : sign * (tall ? 0.092 : 0.216) * (1 - z);
    const dy = (tall ? -0.095 : 0.014) * (1 - z);
    const a = fw + (1 - fw) * z,
      b = fh + (1 - fh) * z;
    f.style.width = a * w + "px";
    f.style.height = b * h + "px";
    f.style.left = (0.5 - a / 2 + dx) * w + "px";
    f.style.top = (0.5 - b / 2 + dy) * h + "px";
    f.style.transform =
      "scale(" +
      (reduced ? 1 : 0.66 + 0.34 * entry + 0.07 * ease((t - 0.65) / 0.38)) +
      ") rotate(" +
      (end || reduced ? 0 : sign * 2 * (1 - z)) +
      "deg)";
    f.style.opacity =
      entry * (end || reduced ? 1 : 1 - ease((t - 0.74) / 0.26));
  });
  const copy = $("copy");
  if (n !== current) {
    current = n;
    $("year").textContent = data.items[n].year;
    $("caption").textContent = data.items[n].caption;
    buttons.forEach((b, i) => b.classList.toggle("seen", i <= n));
  }
  buttons.forEach((b, i) => {
    b.disabled = i < step;
  });
  const reveal = final && focus > 0.52;
  copy.classList.toggle("final", reveal);
  copy.style.left = reveal ? "5%" : tall ? "6%" : side < 0 ? "60%" : "6%";
  copy.style.opacity = reveal
    ? ease((focus - 0.52) / 0.48)
    : ease((p + 0.13) / 0.13) * (1 - ease(focus / 0.42));
  $("hint").style.opacity = 1 - ease(x / 0.18);
  document.querySelector(".shade").style.opacity = final ? focus : 0;
  stage.classList.toggle("dark", focus > 0.7);
  updateReel();
}
render();
addEventListener("scroll", draw, { passive: true });
addEventListener("resize", draw);
const music = document.querySelector("audio");
const gate = document.querySelector("dialog");
const code = document.querySelector("#code");
gate.oncancel = (event) => event.preventDefault();
function rewind() {
  go(0);
  music.pause();
  music.currentTime = 0;
  gate.classList.remove("opening");
  code.value = "";
  code.readOnly = false;
  $("message").textContent = "";
  gate.open = true;
  scrollTo(0, 0);
  draw();
}
addEventListener("pageshow", (event) => {
  if (event.persisted && publishedView) {
    location.reload();
    return;
  }
  if (event.persisted && !directEdit) {
    $("editor").close();
    rewind();
  }
});
code.value = "";
const message = document.querySelector("#message");
async function unlock() {
  if (gate.classList.contains("opening")) return;
  if (code.readOnly) return;
  if (privateMedia) {
    code.readOnly = true;
    message.textContent = "Opening…";
    try {
      const response = await fetch("/.netlify/functions/invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.value }),
      });
      if (!response.ok) {
        message.textContent =
          response.status === 401
            ? "Incorrect password. Please try again."
            : response.status === 429
              ? "Please wait one minute before trying again."
              : "Invitation unavailable. Please try later.";
        code.select();
        return;
      }
      const urls = await response.json();
      data.items.forEach(
        (item, i) => (item.src = urls[`assets/photos/photo-${i}.webp`]),
      );
      for (const person of data.maids) {
        if (person.framing)
          person.src = urls[`assets/party/bridesmaid-${person.framing}.jpg`];
      }
      if (Array.isArray(urls.party)) {
        for (const group of ["maids", "men"]) {
          data[group] = urls.party
            .filter((person) => person.group === group)
            .map((person) => ({ ...person, showInitial: true }));
        }
      }
      music.src = urls["assets/audio/golibe-live.mp3"];
      message.textContent = "";
    } catch {
      message.textContent = "Unable to connect. Please try again.";
      return;
    } finally {
      code.readOnly = false;
    }
  } else if (code.value !== "2018") {
    message.textContent = "Incorrect password. Please try again.";
    code.select();
    return;
  }
  loadStory();
  render();
  music.play().catch(() => {});
  code.blur();
  code.readOnly = true;
  gate.classList.add("opening");
  const finish = () => {
    if (gate.open && gate.classList.contains("opening")) {
      gate.open = false;
      scrollTo(0, 0);
      draw();
    }
    code.value = "";
  };
  gate.onanimationend = (event) => {
    if (event.target === gate) finish();
  };
  setTimeout(finish, reduced ? 450 : 7400);
}
code.oninput = () => {
  message.textContent = "";
  if (!privateMedia && code.value.length === 4) unlock();
};
document.querySelector("form").onsubmit = (event) => {
  event.preventDefault();
  unlock();
};
let db;
const directEdit =
  !privateMedia && !preset && new URLSearchParams(location.search).has("edit");
function openDraft() {
  if (!directEdit) return;
  gate.open = false;
  code.blur();
  $("editLink").click();
  const section = new URLSearchParams(location.search).get("edit");
  const target = [
    "photos",
    "wording",
    "links",
    "transfer",
    "carousel",
    "partyPhotos",
    "stays",
  ].includes(section)
    ? $(section === "photos" ? "editphotos" : section)
    : null;
  if (target) {
    target.open = true;
    $("editor").scrollTop = Math.max(0, target.offsetTop - 78);
  }
}

function statusText(t) {
  $("status").textContent = t;
}
function failed() {
  statusText(
    "Local save unavailable. Download your invitation before leaving.",
  );
}
if (!preset && !publishedView)
  try {
    const req = indexedDB.open("DCstory", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("draft");
    req.onerror = () => {
      failed();
      openDraft();
    };
    req.onsuccess = () => {
      db = req.result;
      let q = db.transaction("draft").objectStore("draft").get(1);
      q.onerror = () => {
        failed();
        openDraft();
      };
      q.onsuccess = () => {
        if (q.result && !$("editor").open) {
          data = migratePhotoPaths(q.result);
          render();
        }
        openDraft();
      };
    };
  } catch {
    failed();
    setTimeout(openDraft, 0);
  }
function save() {
  render();
  if (!db) return failed();
  try {
    let t = db.transaction("draft", "readwrite");
    t.objectStore("draft").put(data, 1);
    t.oncomplete = () => statusText("Saved in this browser");
    t.onabort = failed;
  } catch {
    failed();
  }
}
function field(el, key, label, obj) {
  let l = document.createElement("label");
  l.textContent = label;
  let input = document.createElement("input");
  input.value = obj[key];
  input.maxLength = 90;
  input.oninput = () => {
    obj[key] = input.value;
    save();
  };
  l.append(input);
  el.append(l);
}
function rows() {
  $("rows").replaceChildren();
  data.items.forEach((item, i) => {
    let a = document.createElement("article");
    a.innerHTML =
      '<div><img alt=""><button>Change photo</button><input type="file" accept="image/*" hidden></div><div></div><div class="controls"></div>';
    let img = a.querySelector("img"),
      file = a.querySelector("input");
    img.src = item.src;
    a.querySelector("button").onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files.length) return;
      $("publishZip").disabled = $("export").disabled = true;
      try {
        item.src = img.src = await preparePhoto(file.files[0], 1800, 0.9);
        item.custom = true;
        save();
      } catch {
        statusText("Try a JPEG or PNG photo.");
      } finally {
        $("publishZip").disabled = $("export").disabled = false;
      }
    };
    field(a.children[1], "year", "Year", item);
    field(a.children[1], "caption", "Caption", item);
    function action(label, disabled, fn) {
      let b = document.createElement("button");
      b.textContent = label;
      b.disabled = disabled;
      b.onclick = () => {
        fn();
        save();
        rows();
      };
      a.lastChild.append(b);
    }
    let list = data.items;
    action("Earlier", !i, () => list.splice(i - 1, 0, ...list.splice(i, 1)));
    action("Later", i === list.length - 1, () =>
      list.splice(i + 1, 0, ...list.splice(i, 1)),
    );
    action("Remove", list.length === 1, () => {
      if (confirm("Remove this memory?")) list.splice(i, 1);
    });
    $("rows").append(a);
  });
}
$("editLink").onclick = () => {
  if (publishedView) {
    location.assign("?edit&v=45");
    return;
  }
  $("typeface").value = data.typeface || "Romance";
  $("typeface").onchange = (e) => {
    data.typeface = e.target.value;
    save();
  };
  $("seeType").onclick = () => $("viewReel").click();
  $("pickIntro").replaceChildren();
  $("hotelIntro").replaceChildren();
  $("quick").replaceChildren();
  $("fields").replaceChildren();
  for (let [k, l] of Object.entries({
    names: "Wedding title",
    date: "Date",
    venue: "Venue",
  }))
    field($("fields"), k, l, data);
  expand(false);
  for (let [k, [title]] of Object.entries({
    rsvp: extra.rsvp,
    anko: extra.anko,
    ...extra,
  })) {
    let l = document.createElement("label");
    l.textContent = title;
    const quick = ["anko", "rsvp"].includes(k);
    let input = document.createElement(quick ? "input" : "textarea");
    input.value = value(k);
    if (quick) {
      input.type = "url";
      input.autocapitalize = "none";
      input.spellcheck = false;
    }
    if (k === "anko" || k === "rsvp" || k === "mapPin")
      input.placeholder = "https://…";
    input.oninput = () => {
      data[k] = input.value;
      save();
    };
    input.onchange = () => {
      data[k] = input.value.trim();
      save();
      if (
        (k === "anko" || k === "rsvp" || k === "mapPin") &&
        data[k] &&
        !valid(k)
      )
        alert(
          "Use a full https:// link. This link will stay hidden until it is valid.",
        );
    };
    l.append(input);
    $(
      k === "recommendations"
        ? "pickIntro"
        : k === "accommodation"
          ? "hotelIntro"
          : quick
            ? "quick"
            : "fields",
    ).append(l);
  }
  pickEditor();
  hotelEditor();
  setupAlbums();
  rows();
  $("editor").showModal();
  $("editor").scrollTop = 0;
};
$("editor").onclose = () => {
  if (active) go(active);
  else draw();
};
$("add").onclick = () => {
  data.items.push({
    year: "",
    caption: "A new chapter",
    src: "assets/photos/photo-0.webp",
  });
  rows();
  save();
  $("rows").lastChild.scrollIntoView({ block: "center" });
};
$("preview").onclick = () => {
  previewStory = true;
  step = 0;
  completed = false;
  $("editor").close();
  render();
  rewind();
};
$("export").onclick = async () => {
  const button = $("export");
  button.disabled = true;
  statusText("Packing your photos and music…");
  try {
    let doc = await exportDocument(original),
      copy = structuredClone(data);
    await embedPhotos(copy, inline);
    for (const a of ["assets/images/art01.png", "assets/images/art08.png"])
      if (!copy.reel?.length) copy[a.split("/").pop()] = await inline(a);
    let style = doc.querySelector("style");
    doc.querySelector(".sealmark").src = await inline(
      "assets/images/imprint-gold.svg",
    );
    for (let im of doc.querySelectorAll(".lettering"))
      im.src = await inline(im.getAttribute("src"));
    for (let path of [
      "assets/images/imprint-gold.svg",
      "assets/images/envelope.webp",
      "assets/images/art08.png",
      "assets/images/art05.png",
      "assets/images/art01.png",
    ])
      style.textContent = style.textContent.replaceAll(
        path,
        await inline(path),
      );
    let audio = doc.querySelector("audio");
    audio.src = await inline(audio.getAttribute("src"));
    doc.querySelector("#saved").textContent = JSON.stringify(copy).replaceAll(
      "<",
      "\\u003c",
    );
    const url = URL.createObjectURL(
      new Blob(["<!doctype html>", doc.outerHTML], { type: "text/html" }),
    );
    let a = document.createElement("a");
    a.download = "index.html";
    a.href = url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 120000);
    statusText(
      "Look for index.html in Downloads. This copy has no editing controls.",
    );
  } catch {
    statusText("Download failed. Reopen the online template and try again.");
  } finally {
    button.disabled = false;
  }
};
$("backup").onclick = async () => {
  try {
    const draft = structuredClone(data);
    await embedPhotos(draft, inline, albumKeys);
    downloadFile(
      new Blob([JSON.stringify({ version: 1, draft })], {
        type: "application/json",
      }),
      "DC-wedding-draft.json",
    );
  } catch {
    statusText(
      "Could not include the portraits. Check your connection and try again.",
    );
  }
};
$("restore").onclick = () => $("draftFile").click();
$("draftFile").onchange = async (e) => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    const draft = validateBackup(JSON.parse(await file.text()));
    if (confirm("Replace your current browser draft with this backup?")) {
      data = migratePhotoPaths(draft);
      save();
      $("editLink").click();
    }
  } catch {
    statusText("Choose a DC wedding draft JSON file.");
  } finally {
    e.target.value = "";
  }
};
$("publishZip").onclick = async () => {
  const btn = $("publishZip");
  btn.disabled = true;
  try {
    const copy = structuredClone(data),
      doc = await exportDocument(original),
      files = new Map();
    for (let k of ["rsvp", "anko", "mapPin"])
      if (value(k) && !valid(k))
        throw Error("Check the link in " + extra[k][0]);
    statusText("Preparing your guest website…");
    async function addFile(name, source = name) {
      const res = await fetch(source);
      if (!res.ok) throw Error("Unable to load " + name);
      files.set(name, new Uint8Array(await res.arrayBuffer()));
    }
    for (let name of [
      "assets/images/imprint-gold.svg",
      "assets/images/envelope.webp",
      "assets/images/art01.png",
      "assets/images/art05.png",
      "assets/images/art08.png",
      "assets/images/art21.png",
      "assets/images/art22.png",
      "assets/audio/golibe-live.mp3",
    ])
      await addFile(name);
    for (const k of albumKeys)
      for (const [i, item] of (copy[k] || []).entries()) {
        if (item.src) {
          const name = k + "-" + i + ".jpg";
          await addFile(name, item.src);
          item.src = name;
        }
      }
    for (let [i, item] of copy.items.entries()) {
      const name = item.src.startsWith("data:")
        ? "memory-" + i + ".jpg"
        : item.src;
      await addFile(name, item.src);
      item.src = name;
    }
    doc.querySelector("#saved").textContent = JSON.stringify(copy).replaceAll(
      "<",
      "\\u003c",
    );
    doc.querySelector("#editLink").hidden = true;
    files.set(
      "index.html",
      new TextEncoder().encode("<!doctype html>" + doc.outerHTML),
    );
    downloadFile(archive(files), "DC-wedding-site.zip");
    statusText(
      "ZIP prepared. Upload it to your hosting project to update the guest site.",
    );
  } catch (err) {
    statusText(err.message || "Try downloading again.");
  } finally {
    btn.disabled = false;
  }
};

$("viewParty").onclick = () => {
  $("editor").close();
  go(7);
};
$("firstSlide").onclick = () => {
  $("editphotos").open = true;
  $("rows").lastChild.scrollIntoView({ block: "center" });
};
$("viewReel").onclick = () => {
  $("editor").close();
  previewStory = true;
  completed = true;
  render();
  go(0);
  scrollTo(0, 0);
};
$("done").onclick = () => $("editor").close();
const labels = [
  "HOME",
  "RSVP",
  "Travel",
  "Ákwà Òtù",
  "Accommodation",
  "Event",
  "Recommendations",
  "Wedding Party",
  "FAQ",
];
const extra = {
  ...homeText,
  mapPin: [
    "Google Maps link for the venue entrance",
    "https://www.google.com/maps/search/?api=1&query=6.1811875%2C7.4645625",
  ],
  directions: [
    "Getting there",
    "We’ll share arrival directions and the meeting point here before the wedding.",
  ],
  events: [
    "Wedding day",
    "Join our families in Awgu for our traditional wedding. We’ll share the timings for the day here.",
  ],
  travel: [
    "Travel",
    "If you’re staying in Enugu City, please allow time for the journey to Awgu.",
  ],
  accommodation: [
    "Accommodation",
    "If you’re staying in Enugu for our wedding weekend, here are a few hotels to explore. Please contact your chosen hotel directly for rates and availability.",
  ],
  recommendations: [
    "Introduction",
    "Our Enugu guide includes places to eat, things to do and people to help you get ready for the wedding.",
  ],
  party: [
    "Wedding party",
    "Maid of honour\nDoris\n\nMore introductions to come.",
  ],
  dress: [
    "Dress code",
    "We’d love to see our guests in mint, olive or sage green.",
  ],
  faq: [
    "Further information",
    "Please check back here for updates as the day approaches.",
  ],
  reply: ["RSVP message", "We’d love to celebrate with you."],
  fabric: [
    "Ákwà Òtù message",
    "We’ll share fabric choices, prices and collection details here.",
  ],
  anko: ["Anko · fabric order link", ""],
  rsvp: ["RSVP · Joy or Zola guest link", ""],
};
const value = (k) => data[k] ?? extra[k][1];
let active = 0,
  pic = 0;
const tabs = $("tabs"),
  menu = $("menu"),
  main = document.querySelector("main"),
  inside = $("inside");
function expand(v) {
  tabs.classList.toggle("open", v);
  menu.setAttribute("aria-expanded", v);
  menu.textContent = v ? "× Close" : "☰ Menu";
}
menu.onclick = () => expand(!tabs.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) expand(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") expand(false);
});
function el(tag, text, parent = inside) {
  let e = document.createElement(tag);
  if (text) e.textContent = text;
  parent.append(e);
  return e;
}
function photo(i, parent) {
  let a = data.items[i % data.items.length],
    im = el("img", "", parent);
  im.src = a.src;
  im.alt = a.caption;
  return im;
}
// Discourage casual copying in guest views without interfering with the editor.
for (const eventName of ["contextmenu", "dragstart"]) {
  document.addEventListener(eventName, (event) => {
    if (
      event.target.closest(
        "#first,#stage,#gallery button,#light img,#ribbon,.portraits",
      )
    )
      event.preventDefault();
  });
}
function picture(i) {
  pic = data.items.length - 1;
  let im = $("light").querySelector("img");
  im.src = data.items[pic].src;
  im.alt = data.items[pic].caption;
  if (!$("light").open) $("light").showModal();
}
$("prevPic").onclick = () => picture(pic - 1);
$("nextPic").onclick = () => picture(pic + 1);
$("dismiss").onclick = () => $("light").close();
function valid(k) {
  try {
    return new URL(value(k)).protocol === "https:";
  } catch {
    return false;
  }
}
function journey(pair) {
  const maps = el("div", "", pair);
  maps.className = "journey";
  const card = el("figure", "", maps);
  card.className = "atlas nigeria";
  card.innerHTML = `<svg viewBox="-34 -35 822 689" role="img" aria-label="Map of Nigeria with state borders. Lagos State, Edo State and Abuja (FCT) are labelled. Enugu State is highlighted. Enugu City lies north of Awgu, home of Owelli Court." xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="vellum" x2=".4" y2="1"><stop stop-color="#fff9e9"/><stop offset="1" stop-color="#f2e2c9"/></linearGradient>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".77" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <rect x="-34" y="-35" width="822" height="689" fill="#efe4d3"/>
 <path fill="#cddbd9" d="M-34 472L21 466 99 460 168 504 208 567 264 565 346 544 414 571 456 621 514 654H-34Z"/>
 <g stroke-linejoin="round" stroke="#b69b72" fill="url(#vellum)" stroke-width="1.6"><path d="m 291.01165,491.65874 0.6,0.77 4.83,-0.89 2.71,0.27 2.05,1.34 0.33,1.46 0,0 0.07,4.36 -0.55,2.86 0.05,0.73 0.94,1.03 14.09,0.86 1.24,1.86 0.22,2.19 0.7,1.04 3.21,2.33 1.34,0.21 0,0 1.08,1.29 -0.59,3.72 0.15,3.78 1.37,4.63 0.73,1.68 1.71,2 0.76,2.55 -0.6,1.21 -3.42,-0.76 0,0 -2.69,-2.61 -2.54,-0.84 -2.76,-2.14 -0.58,-2.11 -1.19,-1.47 -3.4,-0.91 -2.42,0.14 -0.28,0.91 0.53,3.51 -1.84,5.1 0.32,0.45 2.23,-0.16 -0.7,2.44 -0.73,0.9 -6.08,-0.16 -1.1,0.98 -0.07,0.75 1.07,1.94 -1.21,5.81 -0.03,2.4 0.66,2.49 -1.17,2.89 -2.52,1.94 0.09,0.77 -0.47,0.64 0.22,1.47 0.59,0.67 0.02,1.17 -0.67,1.62 1.79,3.37 0.13,1.85 0,0 -2.36,-1.79 -2.94,-1.41 -1.8,0.43 -3.28,-1.22 -2.79,0.12 -1.11,0.64 -3.13,0.58 -1.8,-0.27 -1.45,-1.41 -0.59,-1.1 0.16,-1.1 1.37,-3.7 3.42,-4.33 2.39,-4.19 -0.05,-2.78 -0.66,-1.72 -0.54,-0.05 0,0 3.09,-10.25 2.1,-3.87 1.82,-1.68 1.18,-3.04 0.89,-0.9 0.43,-2.01 -0.36,-3.45 0.28,-2.05 -1.51,-2.44 1.23,-0.77 -0.38,-8.47 -0.47,-1.35 -1.04,-1.45 -5.34,-1.78 -2.01,-1.69 0,0 1.27,-2.22 1.36,-1.3 z"/><path d="m 682.64165,187.16874 -0.13,1.83 -0.82,1.76 -1.02,1.57 -1.1,0.83 -1.77,2.9 -1.36,4.89 -2.66,2.45 -0.48,1.1 -0.61,3.01 0.72,3.61 0.77,1.06 0,1.7 -1.61,1.66 -0.26,4.61 -0.97,1.67 0.13,3.45 -0.78,1.94 -2.05,2.57 -0.26,3.02 -1.61,1.04 -1.44,2.61 -5.87,1.16 -4.18,5.88 0.15,0.98 1.54,1.62 0.04,0.64 -1.15,2.74 -1.85,1.39 -0.03,1.77 0.69,1.6 2.69,1.33 1.01,1.59 -2.16,3.09 -0.13,2.25 -0.54,1.29 0.27,1.11 -1.08,1.47 0.33,0.78 -0.22,1.41 0.43,0.63 -0.74,2.2 -1.02,1.64 -0.97,-0.13 -1.7,1.32 -8.01,0.82 -2.75,2.16 -1.62,0.29 -3.76,3.39 -3.76,1.98 0.09,1.34 2.37,0.27 0.49,0.42 0.09,7.48 -0.73,0.69 -0.83,4.41 0.84,2.07 -1.16,4.03 0.3,1.32 -2.81,4.8 -2.64,2.3 -0.01,1 0.71,0.99 -0.82,2.05 1.27,3.92 -1.13,1.85 -1.09,0.38 -1.67,-0.23 -1.46,0.54 -0.57,1.1 -0.16,2.73 -0.98,0.74 -0.99,1.85 -2.18,0.19 -3.4,2.76 -0.83,0.12 -5.88,-1.64 -0.66,0.66 -0.24,1.71 -1.18,1.16 -0.81,3.05 -1.77,2.34 -2.33,0.14 -1.12,0.89 -2.47,-0.28 -1.85,1.21 -1.91,0.33 -0.72,0.82 -0.68,4.04 1.44,5.22 0.58,5.77 -0.06,1.04 -0.77,0.56 -2.43,4.51 0.62,2.51 0.22,3.73 -4.13,6.35 -3.49,3.09 -1.76,3.01 -0.48,2 -1.12,1.47 -0.41,3.45 -1.11,1.56 0.69,6.14 0.65,1.8 -2.93,1.48 -1.96,0.27 -2.75,3.14 0,0 -1.22,-0.88 0.05,-1.56 -1.94,-4.62 -0.38,-3.54 -0.74,-1.73 0.58,-5.49 -1.04,-2.02 -2.15,-2.6 -4.32,-3.84 -2.5,-3.15 -1.52,-1.12 -1.42,-0.43 -1.64,0.38 -2.83,4.01 -2.72,1.99 -2.71,-2.45 -2.91,-4.7 -2.52,-6.73 0.82,-1.58 4.14,-4.78 3.8,-3.22 5.08,-5.48 8.63,-11.52 6.12,-5.22 0.44,-2.08 -0.38,-5.78 5.99,-11.44 1,-3.62 -0.26,-1.81 -2.02,-3.84 -4.14,-1.47 -2.66,-2.94 -0.34,-3.84 0.46,-2.17 -5.26,-9.82 -2.08,-1.29 -4.65,-1.08 -1.46,-1.92 -5.45,-10.18 0,0 6.2,-0.91 3.37,-1.43 9.4,-5.66 5.75,-4 1.1,-2.33 -0.52,-3.7 0.68,-10.23 0,0 6.34,0.97 2.7,-0.19 4.57,-1.32 1.74,-1.07 1.7,-1.9 3.73,-5.55 6.2,-7.06 2.51,-0.87 6.29,-0.49 5.9,-2.22 2.44,-2.62 0.82,-2.66 3.32,-0.14 2.35,-1.14 2.22,-3.7 2.1,-2.16 2.51,-1.47 8.52,0.79 2.87,1.03 2.58,1.55 2.84,3.11 2.43,1.15 2.38,1.02 4.39,-0.01 1.14,-1.22 1.48,-7.76 2.71,-5.68 1.22,-3.64 0.88,-4.1 0.28,-8.01 3.09,-0.43 0.62,0.74 3.75,1.14 3.86,-0.29 5.62,-1.74 0,0 z"/><path d="m 302.91165,585.31874 0,0.01 0,0 -0.02,-0.02 0,0 0.02,0.01 z m 7.57,-0.7 0.97,0.5 0.92,-0.19 0.88,-0.14 0.33,0.28 -3.58,0.75 -0.49,-0.59 0.97,-0.61 z m 40.31,-7.56 0.88,2.09 -0.76,0.82 -1.07,0.22 -0.22,-1.24 0.56,-0.1 0.35,-0.9 0.26,-0.89 z m -51.56,-11.07 -0.12,-1.85 -1.79,-3.36 0.67,-1.63 -0.02,-1.17 -0.59,-0.67 -0.22,-1.47 0.47,-0.65 -0.09,-0.77 2.52,-1.94 1.18,-2.89 -0.66,-2.49 0.02,-2.41 1.21,-5.81 -1.07,-1.94 0.07,-0.75 1.1,-0.98 6.09,0.16 0.73,-0.9 0.7,-2.44 -2.23,0.16 -0.32,-0.45 1.84,-5.1 -0.53,-3.51 0.29,-0.91 2.42,-0.14 3.4,0.91 1.19,1.47 0.58,2.11 2.75,2.14 2.54,0.84 2.69,2.61 0,0 -0.85,0.1 -1.15,2.45 0.66,1.79 0.84,0.31 0.78,1.94 4.77,-0.56 4.96,2.68 0.4,2.1 -0.61,6.1 1.63,5.13 3.41,4.91 3.19,2.8 3.77,4.33 3.67,2.81 0.59,1.01 0,0 -0.43,2.16 0.79,0.44 0.03,2.5 -0.5,0.45 -0.41,-0.67 -0.07,0.58 1.19,1.17 -0.6,1.8 -0.74,0.19 0.1,1.03 -1.03,1.15 0.24,0.17 -1.05,2.38 -5.23,-0.63 -5.74,-0.07 -10.71,0.55 -12.05,1.68 -0.52,-0.46 -1.82,0.36 -0.93,-0.48 -0.88,0.36 -0.95,-0.09 -0.02,0.03 0.5,0.81 0.27,0.43 -3.32,1.32 -0.98,-1.7 -1.17,-0.65 -0.86,-0.19 -0.96,-1.06 0.38,-0.91 -0.09,-0.12 -0.53,0.5 -0.5,-0.38 0,0 -0.61,-1.17 0.04,-0.64 0.51,-0.32 -0.58,-4.55 0.96,-4.27 -0.63,-2.3 -1.98,-3.47 z"/><path d="m 262.67165,444.90874 0.44,0.4 0.09,3.62 3.83,-0.13 2.44,1.41 2.05,0.08 3.73,1.7 0.36,0.79 -1.25,3.45 -0.75,1.08 -1.69,1.14 -1.85,2.48 0.24,0.96 -0.62,0.83 -0.43,2.35 0.39,0.54 3.85,1.16 1.42,1.8 1.34,3.64 1.31,1.85 -0.3,0.96 -0.82,0.29 0.41,1.37 -0.5,1.62 0.72,0.74 1.89,-1.13 0.61,0.13 0.59,2.58 1.33,0.63 -0.35,2.15 1.88,3.79 0.18,1.51 0.76,0.98 2.39,1.4 1.66,-0.96 1.08,0.09 1.12,0.74 -0.04,0.54 0.83,0.17 0,0 -4.4,2.31 -1.36,1.3 -1.27,2.22 0,0 -5.32,1.42 -5.38,-1.25 -6.31,1.16 -1.78,1.04 -0.93,3.55 -2.37,4.61 -2.68,0.27 -4.51,-1.92 -1.62,0.8 -3,3.83 -2.09,0.83 0,0 -2.4,-0.21 -1.11,-1.28 0,0 1.01,-1.17 1.92,-3.9 0.34,-2.64 1.77,-4.69 2.5,-4.55 0.38,-6.01 1.28,-3.65 -1.23,-3.77 -1.48,-7.29 0.08,-1.37 -1.13,-1.13 -2.13,-9.57 0,0 -0.07,-0.29 0,0 1.67,-0.77 3.59,0.66 1.43,-0.89 1.84,-2.51 0.06,-2.73 1.24,-4.12 2.24,-2.31 1.54,-0.86 z"/><path d="m 491.94165,87.518745 7.74,6.19 1.14,2.93 0.77,7.079995 -0.19,1.81 3.16,4.66 0.21,6.74 0.33,2.7 0.95,2.71 0.2,3.87 8.35,20.91 -0.23,4.92 -1.05,2.72 -0.99,6.78 1.63,1.53 3.04,0.37 0,0 -0.8,0.24 -2.71,3.76 -6.04,3.28 -2.57,3.7 -2.01,1.75 -1.49,0.76 -3.91,0.88 -1.44,1.36 -1.38,2.03 -0.97,4.94 -2.61,7.43 -3.61,5.07 -0.2,1.38 7.38,2.99 1.14,1.71 0.87,7.15 0.88,1.15 7.2,2.62 2.08,4.94 -0.48,8.63 0.4,2.86 -0.83,1.76 -3.9,0.63 -1.99,0.92 -1.31,1.91 0.33,1.62 4.29,4.38 2.5,1.41 9.15,7.09 1.23,3.79 0.61,6.19 2.58,5.28 1.69,2.12 -0.13,0.95 -0.58,0.16 0,0 -3.99,-0.03 -6.44,-1.09 -10.59,4.85 -5.85,-0.78 -4.59,2.65 0,0 -6.36,-3.43 -6.18,-4.04 -11.07,-4.74 -9.26,-4.93 -2.57,-0.51 -7.6,-3.95 -3.03,1.78 -0.3,1.44 3.17,4.06 0.27,1.74 -0.5,1.67 -4.76,1.3 -2.89,5.21 -4.39,1.41 -10.04,0.59 -5.47,-1.48 -4.8,-0.27 -1.51,-0.53 -1.56,-1.34 -1.65,-4.07 -0.9,-1.16 -0.79,-0.71 -3.92,-1.42 -0.6,-0.85 0.09,-1.69 2.38,-4.47 0.23,-1.17 -0.26,-5.94 -0.97,-3.13 -1.8,-1.92 -1.06,-0.21 -10.97,2.19 0.04,-12.38 -0.78,-4.8 -2.61,-4.16 -2.78,-0.88 -3.18,-0.08 -1.53,0.49 0,0 -2.53,-2.71 -2.79,-1.75 -0.27,-0.73 2.35,-4.2 0.53,-3.96 0,0 0.99,-0.56 2.59,-4.09 1.33,-3.85 -0.08,-2 -0.77,-1.67 -3.86,-4.33 -0.45,-1.99 -0.4,-6.89 0.45,-3.5 1.6,-4.57 1.02,-0.43 2.7,0.16 2.04,-0.51 2.74,-3.21 2.65,-4.11 4.74,-4.17 0.67,-1.1 2.48,-1.57 1.69,-0.3 1.14,1.07 1.14,0.09 5.52,-2.17 0,0 1,-0.19 6,1.1 7.43,2.41 3.35,-1.46 2.3,0.73 1.78,3.67 3.13,0.21 7.7,-0.48 3.57,-0.91 1.14,0.3 2.67,4.9 0.54,2.15 -0.83,7.85 0.81,2.05 1.35,1.36 5.7,1.19 5.6,-1.39 1.56,0.17 1.86,1.36 2.46,0.62 1.86,-0.57 -1.11,-3.43 0.04,-1.8 1.53,-1.91 2.53,-1.36 4.04,-0.99 1.44,-0.78 1.85,-1.39 1.1,-2.72 -1.04,-1.46 -8.87,-0.56 -5.72,-1.27 -6.39,-0.77 -2.99,-1.85 -5.3,-7.42 -1.05,-2.5 -0.47,-2.57 -3.84,0.94 -1.18,-1.11 -0.55,-1.74 2.51,-5 -0.52,-4.32 -1.46,-4.42 -1.81,-0.5 -2.75,0.27 -2.12,1.03 -2.61,0.04 -1.35,-0.63 0.49,-4.26 3.22,-4.54 6.16,-0.46 5.47,-3.04 10.94,-3.73 6.23,-2.51 1.19,-0.94 -0.03,-2.25 -0.57,-1.88 6.71,-20.589995 4.54,-1.95 3.48,-0.55 0.99,0.82 0.83,1.64 0.12,1.39 z"/><path d="m 309.66165,367.75874 9.13,2.48 8.51,1.25 8.71,3.55 4.92,2.82 5.25,0.99 1.07,-0.14 3.32,2.8 5.33,2.23 1.14,-1.1 0.09,-1.36 -4.7,-11.64 -0.08,-2.52 1.02,-2.86 1.24,-1.41 3.95,-2.2 1.38,-0.28 2.59,-0.18 2.68,0.44 10.09,3.72 6.86,1.55 4.88,0.41 3.96,-0.22 0.01,-0.7 11.79,8.93 0,0 -3.79,5.97 1.9,0.57 6.12,-2.63 7.47,-0.95 8.18,0.48 7.48,1.77 5.14,4.9 4.44,5.65 8.37,7.57 -0.14,0.65 1.17,1.36 -0.26,1.04 0.56,1.78 -0.59,3.23 -2.38,5.89 0.29,5.92 -0.92,1.43 -3.09,1.94 -3.44,3.25 -3.31,6.16 -2.11,11.5 0.61,0.73 -0.33,1.08 -0.03,8.76 -1.9,8.19 0,0 -0.72,0.3 -2.12,-0.73 -0.78,1.42 0.1,2 -2.82,1.74 -1.79,0.22 -2.78,-0.44 0,0 -0.65,-1.55 -4.88,-6.63 -5.53,-5.73 -1.49,-0.72 -3.09,-0.22 -9.57,2.24 -4.38,-0.44 -1.21,-0.89 0.66,-4.77 -0.56,-1.64 -8.64,-5.38 -5.43,-1.69 -2.11,-0.07 -2.31,0.59 -2.11,0.67 -1.52,1.2 0.77,4.5 -3.14,1.92 -3.13,0.83 -3.84,-0.14 -2.06,-0.67 -1.92,0.45 -1.36,1.75 -2.36,1.96 -2.99,0.49 0,0 -1.7,-2.27 -0.84,-4.26 -1.76,-1.3 -1.02,2.31 -3.41,0.37 -1.77,2.88 -1.92,0.93 -2.95,-0.25 -3.45,0.4 -1.25,8.23 -0.99,2.05 -1.41,0.59 -1.78,-0.74 -4.01,-3.68 -0.65,-1.54 0.17,-0.91 0,0 2.28,-6.42 -0.9,-5.62 -1.42,-2.14 -1.52,-1.15 -2.81,-0.35 -2.21,2.11 -2.1,0.73 -2.92,-1.52 -3.58,-2.76 -2.89,-3.35 -2.74,-6.51 0.13,-0.53 0,0 0.41,-0.5 0.84,0.58 3.37,3.29 0.82,-0.1 1.35,1.05 1.76,0 0.34,-4.42 0.96,-1.44 6.44,-3.12 3.3,-3.11 1.94,-5.83 0.42,-3.93 0.47,-1.29 1.23,-1.21 0.36,-1.81 -1.48,-0.47 -3.31,0.32 -1.27,-1.05 -1.24,-5.53 -0.57,-6.81 -0.01,-6.9 -0.73,-1.85 -2.7,-2.61 -1.88,-3.22 -0.54,-5.87 z"/><path d="m 662.15165,11.078745 0.7,5.65 -0.83,3 3.49,6.26 -0.2,2.52 -0.46,0.49 0.28,-2.17 -1.04,1.33 -0.22,1.92 2.38,2.55 2.46,0.61 -0.65,0.67 0.28,0.54 0.78,0.19 4.46,7.53 2.83,3.08 1.05,0.22 1.72,0.96 1.63,1.2 3.87,0.75 0.26,0.86 -0.58,-0.01 -0.56,1.1 -0.2,-1.04 -0.66,0.58 -0.74,-0.04 1.44,1.6 0.27,1.76 3.88,-1.16 2.31,-2.61 2.47,-2.02 1.6,-0.67 -1.08,1.76 0.15,0.45 0.65,-0.19 0.57,2.34 -0.33,0.22 -0.67,-1.38 -0.85,0.48 -0.57,1.23 -2.02,0.57 0.67,1.88 -1.19,1.13 -1.86,3.73 0.41,0.77 1.37,-0.45 -0.07,2.44 -0.58,1.15 0.85,0.04 -0.34,1.36 -1.15,1.54 0.4,0.57 1.57,-0.43 0.29,0.55 -2.63,1.39 1.97,0.5 -0.15,0.89 1.2,0.05 -0.75,0.85 -1.32,0.33 0.12,0.42 1.24,-0.23 0.12,0.6 -0.48,0.44 -0.23,-0.37 -1.01,0.23 0.24,0.75 0.74,-0.12 -0.85,1.67 1.51,0.21 0.22,1.34 -0.57,0.74 0.26,1.25 0.97,0.22 0.53,1.21 -0.24,1.15 1.95,0.55 0.34,1.46 0.61,0.52 1.61,-0.95 0.46,0.2 0.71,1.91 1.22,0.71 0.31,1.08 2.16,0.77 -0.03,1.1 0.67,1 -0.37,1.19 0.71,0.64 1.11,0.55 1.41,-0.5 2,0.26 -0.27,1.04 0.83,0.06 0.39,-0.69 1.81,-0.07 1.47,-0.81 2.46,-0.08 0.17,1.22 1.07,0.09 -0.12,0.91 -1.25,0.32 0.22,0.53 -0.38,0.64 0.95,0.28 2.25,2.61 3.42,-0.53 1.03,-0.05 0.43,0.81 1.72,-0.87 2.93,0.87 3.5,-0.35 0.68,0.31 0.85,0.12 1.61,0.34 0.79,1.2 1.27,0.34 0.34,0.87 -0.67,0.02 0.08,1.119995 2.17,1.01 0.7,1.37 -0.72,1.39 2.99,0.77 0.76,1.5 -0.54,0.46 1.13,0.54 0.78,0.12 0.12,-0.49 0.97,-0.08 0.51,-0.51 1.33,2.51 -1.37,1.29 -0.32,1.8 -0.74,0.87 0.68,2 -1.72,1.16 -0.06,1.57 2.2,3.78 -1.21,1.74 0.23,1.35 -2.32,2.77 0.01,1.5 0.29,3.79 -0.7,1.23 -2.81,2.15 -0.06,0.55 1.26,1.72 2.01,1.13 2.16,2.18 0.44,2.16 -0.62,4.68 -1.26,0.93 -6.36,2.57 -3.88,0.9 -1.7,3.09 -8.09,3.17 -3.28,2.07 -1.93,2.65 -4.46,1.94 -2.32,0.04 -2.72,-2.37 -2.52,-0.44 -1.07,-0.83 -1.07,0.16 -0.61,0.76 -0.58,2.32 -2.08,2.36 -0.78,2.68 -0.72,1.05 -1.46,0.96 0.24,1.49 -0.65,0.21 -1.08,1.68 -2.32,2.04 -1.21,2.91 -3.24,1.61 -2.42,0.54 -0.77,0.75 -0.19,1.74 0,0 -5.62,1.74 -3.86,0.29 -3.75,-1.14 -0.62,-0.74 -3.09,0.43 -0.28,8.01 -0.88,4.1 -1.22,3.64 -2.71,5.68 -1.48,7.76 -1.14,1.22 -4.39,0.01 -2.38,-1.02 -2.43,-1.15 -2.84,-3.11 -2.58,-1.55 -2.87,-1.03 -8.52,-0.79 -2.51,1.47 -2.1,2.16 -2.22,3.7 -2.35,1.14 -3.32,0.14 -0.82,2.66 -2.44,2.62 -5.9,2.22 -6.29,0.49 -2.51,0.87 -6.2,7.06 -3.73,5.55 -1.7,1.9 -1.74,1.07 -4.57,1.32 -2.7,0.19 -6.34,-0.97 0,0 -3.91,-2.2 -1.81,-1.6 -3.13,-6.17 -5.66,-2.34 -1.83,-1.82 -2.43,-3.51 -0.81,-2.83 5.18,-7.56 0.62,-3.02 -1.35,-3.3 0,0 3.04,-0.69 3.41,-4.53 -0.28,-8.39 0.61,-2.77 1.72,-2.83 2.66,-1.92 11.21,-3.02 6.11,-3.65 2.09,-3.08 0.24,-2.94 -0.76,-4.15 -0.04,-2.97 0.9,-2.86 2.89,-3.35 3.3,-5.9 4.54,-4.43 0.99,-2.11 -0.84,-3.33 -3.13,-3.75 -4.91,0.21 -0.64,-0.36 -0.15,-1.94 4.72,-9.14 -1.69,-7.44 0.13,-3.5 2.54,-16.29 0.05,-5.789995 -1.72,-3.83 0.55,-2.2 7.06,-6.31 2.37,-3.08 1.84,-4.21 -0.48,-3.74 -4.8,-3.84 -1.45,-1.82 -1.23,-3.85 1.49,-8.02 0.08,-4.21 0,0 1.45,-0.12 4.38,0.88 0.03,-1.19 0.59,-0.41 0.07,-0.74 0.19,-1.71 1.48,-1.33 1.14,0.24 1.35,-0.73 -0.34,-1.16 0.73,-1.08 -0.23,-0.32 -0.89,-0.19 0.4,-1.13 0.77,-1.33 0.8,-1.78 0.64,-0.6 2.28,0.35 1.38,-0.87 0.96,0.09 0.61,0.74 0.96,-1.11 0.23,-1.44 1.34,-0.23 1.47,-0.29 0.29,-0.46 -0.34,-0.4 0.98,-1.17 2.11,-0.48 0.62,-1.24 1.37,-0.78 0.16,-0.79 0.58,-0.74 0.4,-0.74 -0.02,-0.86 1.1,-0.43 0.43,-1.02 -0.81,-0.31 0.57,-0.61 1.23,0.63 -0.29,-1.57 1.1,0.12 0.06,0.47 0.85,0.29 1.1,-0.14 1.87,-1.67 1.02,-0.37 0.32,0.38 1.98,-0.1 1.39,-1.33 1.02,0.49 0.05,-1.08 1.08,-0.36 1.02,0.09 -0.89,1.17 1.47,0.79 0.92,-1.31 1.35,1.04 -0.2,-1.31 1.48,-0.51 -0.31,2.08 0.92,0.12 0.45,-0.97 1.15,-0.25 0.92,1.39 0.96,-2.53 1.66,-0.84 0.02,-0.44 -0.55,-0.19 0.19,-0.71 1.19,0.2 0.64,-0.8 -0.64,-0.17 -0.4,-1.02 1.68,-1.6 -0.06,-0.58 1.49,-0.67 -0.05,-0.93 1.05,-1.06 1.24,-0.24 0.39,-1.06 z"/><path d="m 251.22165,579.30874 -0.21,-0.62 -0.68,0.1 -3.96,-2.6 -1.2,-4.38 -1.38,-1.87 -1.99,-0.02 -6.54,2.54 -1.04,-0.26 -0.35,-1.94 0.42,-1.46 -3.31,-1.44 -0.5,-0.83 0.07,-4.34 1.9,-2.67 0.76,-2.05 0.03,-1.27 -1.29,0.16 -0.84,-0.78 1.33,-4.44 4.49,-7.84 2.77,0.17 0.55,-0.5 0.75,-2.49 1.54,-0.79 -0.23,-1.81 1.58,-1.07 0.95,-1.48 -0.03,-1.94 -0.63,-1.54 -0.76,-0.58 -1.92,-0.83 -2.94,0.49 -1.04,-0.28 0.77,2.47 -1.2,0.85 -5.08,2.19 -3.49,-0.44 -2.74,0.49 -2.01,4.1 -2.11,0.52 -0.79,-0.6 -1.47,-0.08 -0.36,0.95 0.26,2.31 -2.83,1.56 -1.62,0.56 -3.01,-0.24 -1.23,1.99 -2.31,0.62 -1.89,-0.67 -0.99,-1.66 -2.11,-1.28 -0.75,0.5 -1.48,3.07 -3.3,1.64 -2.62,-0.42 -7.48,4.1 -0.94,-0.37 -2.32,0.4 -1,-1.1 -2.69,-1.6 -3.05,-0.71 -2.9,-1.66 -2.1,-2.1 -0.56,0.72 -0.72,-0.57 -1.43,0.53 -0.36,-0.5 -1.63,0.84 2.36,4.61 1.91,5.81 -0.34,0.79 0.95,1.52 0.35,1.86 4.06,6.77 0.19,1.44 0.94,0.55 0.01,0.17 0.05,1.1 7.5,10.38 1.19,0.62 -0.02,0.75 2.77,1.35 -0.27,0.41 1.05,0.75 0.12,0.65 2.56,1.59 0.19,-0.39 0.31,0.34 -0.22,0.24 0.02,0.34 2.61,2.16 0.48,-0.02 -0.14,-0.77 -0.45,-0.21 1.58,-0.46 -0.76,0.7 0.33,0.72 -0.26,0.27 0.07,0.51 2.32,1.7 5.07,2.36 0.19,-2 -0.79,-0.51 -0.55,-1.25 0.34,0.12 0.29,0.89 0.79,0.22 -0.12,-0.7 0.41,0.03 -0.02,0.7 0.52,0.17 0.26,0.77 -0.62,1.18 0.26,0.43 -0.34,1.3 0.4,0.29 5.18,1.32 0.19,-2.23 0.65,-0.58 0.38,3.84 8.34,-0.7 -0.64,-2.4 1.03,-3.05 0.65,-1.1 -0.29,-1.37 -1.91,-1.15 0.48,-0.05 1.19,0.27 0.96,1.58 0.6,-1.13 -0.55,-0.79 0.09,-2.14 -0.84,-1.35 0.31,-0.74 0.17,1.03 0.69,0.55 0.03,0.38 0.74,2.02 -0.1,3.1 2.72,-2.47 -0.58,-0.63 0.1,-1.94 1.91,-0.6 0.5,-0.63 0.69,1.61 0.12,1.29 -0.48,1.03 0.6,1.32 0.05,1.61 1.34,0.26 1.08,1.51 0.48,-0.05 -0.19,0.33 0.22,0.43 2.17,-0.48 0.19,0.34 -0.62,0.65 1.53,0.79 8.46,-0.91 0.02,-0.48 -0.4,-0.51 -0.07,-0.77 -0.1,-0.34 0.67,-0.86 0.6,-0.58 -0.52,2.04 0.22,0.39 2.03,1.76 0.96,-0.98 3.53,-0.38 -0.5,-2.47 -0.09,-0.38 -0.38,-1.13 -1.15,-0.75 -0.19,-0.99 0.02,-0.19 0.29,-1.06 -0.53,-2.25 -0.41,-0.55 0.35,-0.36 0.76,0.9 1.25,4.2 0.38,-0.58 -0.65,-5.23 1.7,-3.39 0.26,-1.83 z m -78.3,-19.41 0,0 0.01,0.01 -0.01,-0.01 z m 59.51,37.48 -8.22,0.99 -2.8,-0.1 -0.22,-0.7 1.36,-2.52 0.15,-0.02 0.45,0.04 0.14,-1.3 1.98,-2.19 0.12,-0.31 0.43,-0.89 0.45,-0.19 -0.59,-0.77 -0.18,-1.3 0.55,-0.35 1.03,-0.19 0.9,1.34 -0.5,1.33 0.78,1.62 -0.22,1.57 1.63,0.44 0.65,0.92 2.11,2.58 z"/><path d="m 348.48165,451.12874 2.99,-0.49 2.36,-1.96 1.36,-1.75 1.92,-0.45 2.06,0.67 3.84,0.14 3.13,-0.83 3.14,-1.92 -0.77,-4.5 1.52,-1.2 2.11,-0.67 2.31,-0.59 2.11,0.07 5.43,1.69 8.64,5.38 0.56,1.64 -0.66,4.77 1.21,0.89 4.38,0.44 9.57,-2.24 3.09,0.22 1.49,0.72 5.53,5.73 4.88,6.63 0.65,1.55 0,0 -2.17,8.34 -5.15,-2.21 -0.78,1.84 -0.02,1.98 -0.58,0.73 -1.08,0.94 -2.8,4.86 -3.23,0.94 -1.63,1.19 -1.2,1.18 -0.95,2.5 -0.99,0.97 -8.72,7.77 -3.81,2.73 -1.12,0.33 -1.64,2.3 -1.69,0.87 -1.3,1.48 0.4,0.86 1.36,1.04 -1.05,1.48 0.4,0.83 -0.45,0.96 -1.47,1.87 -0.57,-0.58 0.05,1.5 5.1,5.64 0.31,1.76 -2.4,4.05 -0.64,2.4 -1.12,1.36 0.21,3.89 -1.81,5.88 0.15,6.56 -2.54,4.2 -1.89,0.77 -0.08,0.84 -1.34,1.04 -1.22,3.3 -1.25,1.04 0.97,1.02 -0.9,0.35 -0.98,1.24 0.05,0.57 -1.01,0.38 0.09,1.76 -1.97,0.75 -1.02,1.25 -0.02,0.96 1.2,1.14 0.34,1.53 -2.42,1.46 -1.09,-0.24 -0.68,-0.72 -1.03,0.82 -0.64,1.52 -0.75,0.53 -0.16,1.47 0.67,0.07 0.6,-1.75 0.26,2.51 -0.36,0.56 -0.43,-0.67 -0.6,0.14 0.58,1.44 -1.48,0.27 0.06,0.76 -1.78,0.29 -1.47,-0.6 0.51,-1.77 1.07,-0.12 -1.27,-1.61 -0.8,1.22 -1.16,0.48 -2.07,-0.46 -0.65,-1.15 0.77,-0.7 0.21,-0.16 -0.31,-0.91 -1.36,0.41 -1.13,-0.63 -2.38,2.18 0,0 -0.59,-1.01 -3.67,-2.81 -3.78,-4.34 -3.18,-2.8 -3.41,-4.91 -1.63,-5.13 0.61,-6.1 -0.39,-2.1 -4.96,-2.68 -4.77,0.56 -0.79,-1.94 -0.83,-0.31 -0.66,-1.79 1.15,-2.45 0.85,-0.1 0,0 3.42,0.76 0.6,-1.21 -0.76,-2.55 -1.71,-2 -0.73,-1.68 -1.37,-4.63 -0.15,-3.78 0.59,-3.72 -1.08,-1.29 0,0 0.38,-2.39 2.34,-3.11 -0.36,-2.66 1.46,-1.26 0.34,-1.35 1.98,-2.29 0.08,-2.42 -1.14,-1.8 0.19,-0.98 2.27,-1.08 2.62,-0.18 2.69,4.5 1.34,-2.08 2.16,-0.77 2.2,-1.71 0.28,-1.31 1.88,-0.29 2.18,1.26 0.84,-0.91 0.68,-2.3 0.1,-2.59 0.8,-1.47 6.92,-8.39 0.02,-1.4 -1.86,-2.6 -0.01,-1.6 1.65,-1.63 2.19,-0.37 0.83,-1.7 -0.24,-1.05 -1.38,-1 -0.41,-1.5 -0.52,-0.37 0.1,-1.94 -1.28,-1.12 -0.5,-1.71 -2.7,-1.87 -1.99,-2.62 z"/><path d="m 252.45165,479.95874 -1.48,-7.29 0.08,-1.37 -1.13,-1.13 -2.13,-9.57 -1.88,2.04 -4.1,-0.38 -3.73,0.81 -8.19,5.12 -7.35,3.1 -4.03,4.53 -0.64,0.05 -2.58,-3.94 -1.01,-0.42 -1.67,-0.31 -1.78,1.58 -0.89,2.03 -0.15,2.37 0.4,0.75 1.46,0.81 0.54,4.82 2.03,3.59 1.96,2.42 1.88,1.46 2.23,0.81 0.29,1.75 -0.7,3.24 -1.55,1.91 -1.63,1.66 -3.08,2.03 -2.29,3.07 -2.78,1.99 -1.81,0.6 -5.23,1.04 -2.13,-0.56 0.7,-1.8 -1.6,-1.61 2.04,-4.03 -0.47,-0.83 -3.91,-2.35 -2,-2.83 -4.67,-2.62 -3.17,-1.25 -1.64,-1.34 -5.12,1.85 -1.85,2.38 -1.77,-0.4 -2.27,-1.98 -1.38,-0.29 -3.17,0.67 -2.98,-0.72 -0.99,0.31 -0.63,0.3 -0.06,1.03 0.89,1.57 -0.52,1.06 -4.1,3.22 -1.66,0.07 -0.05,-2.47 -0.66,-2.55 0.7,-2.93 -0.15,-1.43 -1.66,-1.67 -5.43,-2.8 -6.9,16.74 2.48,4.48 1.39,0.88 0.58,-1.6 1.31,-1.25 7.76,-4.22 1.26,-0.22 1.85,-1.28 1.13,-0.54 0.36,0.51 -0.02,0.17 -2,0.95 -1.01,1.6 -0.07,0.26 -0.83,-0.53 -2.25,0.98 -3.18,2.51 -0.34,0.75 -1.98,-0.45 -1.05,0.82 -0.79,3.14 0.26,1.54 2.63,4.5 3.18,3.14 1.12,-0.53 3.01,-1.34 2.97,0.41 0.74,-3.16 1.15,-2.15 -0.02,-0.38 0.4,-0.3 0,0.01 0.38,0.12 -0.23,0.14 -0.24,1.9 -1.12,2.27 1,2.13 1.91,0.63 1.63,-0.27 1.58,-3.18 1.6,0.1 0.19,-0.25 0,0.01 2.99,1.54 1.12,0.67 0.19,0.48 -1.19,-0.34 0.27,0.77 0.1,1.32 -1.33,-0.35 0.97,-0.67 -0.33,-1.34 -1.12,-0.72 -3.13,-0.29 -0.6,0.14 0.09,1.63 -0.55,1.13 -2.34,1.97 1,-1.58 -1.79,0.15 -2.1,-0.55 -4.44,-0.67 -1.96,0.19 -0.12,0.84 -1.62,1.08 -1.26,1.67 2.77,3.96 3.04,2.61 6.04,2.63 5.09,0.29 0.02,-0.65 -1.19,-1.39 -0.95,-2.9 -0.26,-0.45 0.07,-0.74 0.47,-0.12 -0.19,0.82 1,2.2 0.83,-0.6 0.36,0 -0.07,0.22 -0.95,1.08 0.26,0.5 2.65,1.12 0.57,-0.21 1.65,-4.8 0.84,-1.46 0.96,-0.62 -0.64,-0.33 3.2,0.12 0.48,0.15 1.05,-0.46 0.46,-1.13 0.74,-0.38 1.12,0.17 0.95,0.91 0.61,-0.66 0.09,0.23 -0.12,0.75 -0.89,0.04 -1.38,-0.94 -1.01,1.68 -1.58,0.79 -1.81,-0.12 0.22,0.86 -0.96,-0.98 -1.32,0.36 -0.55,3.02 0.27,1.32 0.58,1.08 0.45,0.72 3.36,1.09 -0.3,0.8 -1.55,-1.12 -0.65,0.36 -0.03,0.7 -0.07,0.22 -0.49,0.13 0.32,-1.47 -0.31,-0.12 -0.43,-0.34 -0.45,-0.46 -0.45,0.48 -0.74,0.5 -0.36,0.53 -0.79,0.12 -1.12,0.57 0.91,0.46 2.05,-0.1 -2.97,0.96 -0.4,0.63 -1,-1.61 -0.6,0.05 -0.28,-0.02 -2.53,0.15 -1.17,0.63 -0.07,-0.39 -0.69,-0.07 -0.41,-0.31 -0.67,0.22 -0.83,-0.43 0.05,2.44 1.91,7.63 -0.24,1.66 2.08,2.26 2.05,-0.88 2.65,-0.17 -0.89,-1.35 -0.09,-1.12 0.15,-0.24 0.5,-2.38 0.29,-0.03 -0.15,0.6 0.15,0.41 -0.52,2.69 0.88,0.55 -0.1,1.53 -0.8,0.31 2.1,2.1 2.9,1.66 3.05,0.71 2.69,1.6 1,1.1 2.32,-0.4 0.94,0.37 7.48,-4.1 2.62,0.42 3.3,-1.64 1.48,-3.07 0.75,-0.5 2.11,1.28 0.99,1.66 1.89,0.67 2.31,-0.62 1.23,-1.99 3.01,0.24 1.62,-0.56 2.83,-1.56 -0.26,-2.31 0.36,-0.95 1.47,0.08 0.79,0.6 2.11,-0.52 2.01,-4.1 2.74,-0.49 3.49,0.44 5.08,-2.19 1.2,-0.85 -0.77,-2.47 -0.57,-1.04 0.21,-0.44 3.52,-1.81 0.19,-5.3 0.7,-1.48 2.05,-1.42 0.89,-1.75 0.82,-3.18 -1.09,-3.54 0.23,-0.35 1.01,-1.17 1.92,-3.9 0.34,-2.63 1.76,-4.69 2.5,-4.55 0.38,-6.01 1.27,-3.65 -1.18,-3.74 z"/><path d="m 319.74165,453.93874 -0.17,0.91 0.65,1.54 4.01,3.68 1.78,0.74 1.41,-0.59 0.99,-2.05 1.25,-8.23 3.45,-0.4 2.95,0.25 1.92,-0.93 1.77,-2.88 3.41,-0.37 1.02,-2.31 1.76,1.3 0.84,4.26 1.7,2.27 0,0 0.49,2.89 1.99,2.62 2.7,1.87 0.5,1.71 1.28,1.12 -0.1,1.94 0.52,0.37 0.41,1.5 1.38,1 0.24,1.05 -0.83,1.7 -2.19,0.37 -1.65,1.63 0.01,1.6 1.86,2.6 -0.02,1.4 -6.92,8.39 -0.8,1.47 -0.1,2.59 -0.68,2.3 -0.84,0.91 -2.18,-1.26 -1.88,0.29 -0.28,1.31 -2.2,1.71 -2.16,0.77 -1.34,2.08 -2.69,-4.5 -2.62,0.18 -2.27,1.08 -0.19,0.98 1.14,1.8 -0.08,2.42 -1.98,2.29 -0.34,1.35 -1.46,1.26 0.36,2.66 -2.34,3.11 -0.38,2.39 0,0 -1.34,-0.21 -3.21,-2.33 -0.7,-1.04 -0.22,-2.19 -1.24,-1.86 -14.09,-0.86 -0.94,-1.03 -0.05,-0.73 0.55,-2.86 -0.07,-4.36 0,0 3.63,-1.01 1.99,1.7 0.77,0.09 2.11,2.51 0.73,0.07 0.65,-1.44 -0.8,-2.92 -0.15,-2.64 2.67,-2.73 0.8,-1.73 -0.99,-6.64 -0.62,-2.55 -1.08,-1.07 0.02,-1.23 2.74,-6.11 0.01,-5.82 -0.65,-1.15 -0.38,-3.29 -1.48,-4.9 6.45,0.55 z"/><path d="m 148.66165,367.10874 0.41,-0.17 0.61,1.67 1.03,0.49 4.48,-1.25 0.95,0.37 1.47,2.06 0.95,0.49 2.33,-0.23 2.3,0.62 1.95,-0.58 1.29,0.55 1.04,-2.16 -0.29,-0.63 0.82,-2.22 4.11,-1.34 5.76,-0.09 0,0 -1.09,0.42 -0.03,4.28 0.55,0.45 2.48,-1.42 3.67,-0.64 2.31,0.27 0.56,0.7 -0.28,1.37 -1.34,0.64 -2.29,3.01 -0.08,1.56 1.32,3.75 1.32,0.96 1.28,0.03 1.85,1.69 6.82,2.39 0,0 -1.52,2.4 -0.82,0.3 -1.5,-1.25 -1.86,0.39 -0.85,2.06 -2.18,1.45 -2.4,2.48 -1.13,2.14 -1.71,8.1 -1.7,3.92 -3.05,4.43 -5.53,3.49 -2.27,-0.59 -1.09,-2.68 0.16,-0.86 -1.04,-3.19 -1.42,-2.22 -1.55,-0.52 -6.97,0.31 -7.78,-0.44 -4.55,1.45 0,0 -0.83,-1.7 -0.84,-3.79 -2.85,-6.11 -0.69,-4.78 1.19,-3.99 -0.81,-2.81 0.12,-1.4 1.9,-4.25 1.62,-1.5 2.18,-0.94 1.99,-1.64 z"/><path d="m 517.00165,163.43874 0.91,-0.88 4.17,-1.51 4.04,0.17 2.98,1.01 2.18,1.29 8.49,6.26 4.75,6.4 3.42,3.58 -1,1.54 1.58,-1.02 3.68,3.38 0.67,4.87 -1.2,11.85 0.77,6.45 0.3,0.51 6.78,-0.01 0,0 1.35,3.3 -0.62,3.02 -5.18,7.56 0.81,2.83 2.43,3.51 1.83,1.82 5.66,2.34 3.13,6.17 1.81,1.6 3.91,2.2 0,0 -0.68,10.23 0.52,3.7 -1.1,2.33 -5.75,4 -9.4,5.66 -3.37,1.43 -6.2,0.91 0,0 -6.37,0.47 -12.46,-0.02 -5.9,0.6 -3.57,-0.71 0,0 0.58,-0.16 0.13,-0.95 -1.69,-2.12 -2.58,-5.28 -0.61,-6.19 -1.23,-3.79 -9.15,-7.09 -2.5,-1.41 -4.29,-4.38 -0.33,-1.62 1.31,-1.91 1.99,-0.92 3.9,-0.63 0.83,-1.76 -0.4,-2.86 0.48,-8.63 -2.08,-4.94 -7.2,-2.62 -0.88,-1.15 -0.87,-7.15 -1.14,-1.71 -7.38,-2.99 0.2,-1.38 3.61,-5.07 2.61,-7.43 0.97,-4.94 1.38,-2.03 1.44,-1.36 3.91,-0.88 1.49,-0.76 2.01,-1.75 2.57,-3.7 6.04,-3.28 2.71,-3.76 z"/><path d="m 283.98165,497.48874 2.01,1.69 5.34,1.78 1.04,1.45 0.47,1.35 0.38,8.47 -1.23,0.77 1.51,2.44 -0.28,2.05 0.36,3.45 -0.43,2.01 -0.89,0.9 -1.18,3.04 -1.82,1.68 -2.1,3.87 -3.09,10.25 0,0 -2.57,0.95 -4.52,-1.13 -2.13,0.04 -4.15,1.06 -4.69,-1.11 -6.72,0.14 -2.14,-0.41 -2.16,-1.65 -1.72,-3.4 -1.84,-1.3 -0.26,-1.37 1.09,-2.76 0.52,-4.63 -0.45,-1.66 -2.12,-0.77 -3.46,0.67 -1.51,-0.44 2.75,-13.09 0,0 2.09,-0.83 3,-3.83 1.62,-0.8 4.51,1.92 2.68,-0.27 2.37,-4.61 0.93,-3.55 1.78,-1.04 6.31,-1.16 5.38,1.25 z"/><path d="m 434.10165,67.298745 1.79,1.18 6,0.73 3.14,-1.8 2.1,-3.99 5.32,-2.59 3.16,-0.63 2.82,-1.37 6.33,-1.96 2.21,1.25 2.13,4.78 0.69,4.35 1.46,2.53 1.12,-0.72 5.86,-1.86 4.99,2.22 2.03,-0.61 1.85,0.88 2.21,3.4 1.76,11.53 0.87,2.9 0,0 -11.06,6.93 -0.12,-1.39 -0.83,-1.64 -0.99,-0.82 -3.48,0.55 -4.54,1.95 -6.71,20.589995 0.57,1.88 0.03,2.25 -1.19,0.94 -6.23,2.51 -10.94,3.73 -5.47,3.04 -6.16,0.46 -3.22,4.54 -0.49,4.26 1.35,0.63 2.61,-0.04 2.12,-1.03 2.75,-0.27 1.81,0.5 1.46,4.42 0.52,4.32 -2.51,5 0.55,1.74 1.18,1.11 3.84,-0.94 0.47,2.57 1.05,2.5 5.3,7.42 2.99,1.85 6.39,0.77 5.72,1.27 8.87,0.56 1.04,1.46 -1.1,2.72 -1.85,1.39 -1.44,0.78 -4.04,0.99 -2.53,1.36 -1.53,1.91 -0.04,1.8 1.11,3.43 -1.86,0.57 -2.46,-0.62 -1.86,-1.36 -1.56,-0.17 -5.6,1.39 -5.7,-1.19 -1.35,-1.36 -0.81,-2.05 0.83,-7.85 -0.54,-2.15 -2.67,-4.9 -1.14,-0.3 -3.57,0.91 -7.7,0.48 -3.13,-0.21 -1.78,-3.67 -2.3,-0.73 -3.35,1.46 -7.43,-2.41 -6,-1.1 -1,0.19 0,0 -0.08,-2.24 1.08,-3.72 7.12,-6.88 -0.89,-1.15 -2.09,-0.53 -2.83,-2.64 -1.48,-2.75 -0.5,-2 -1.09,-0.99 -5.06,0.15 -0.2,-1.96 0.5,-2.09 3.36,-4.69 0.19,-2.05 1.06,-1.84 -0.19,-2.46 -2.28,-7.18 -1.25,0.53 -1.47,1.75 -2.32,1.42 -1.82,0.18 -1.37,-0.25 -0.01,-2.57 -0.57,-1.44 -3.14,0.25 -1.9,1.19 0,-1.03 -1.65,-0.72 0.53,-1.72 1.18,-1.39 0.08,-5.61 -0.8,-2.94 -0.92,-0.81 -1.85,-0.56 -5.44,-0.56 -0.83,-0.42 -1.02,-1.389995 0.57,-2.01 -1.1,-3.08 -3.81,-2.12 -1.13,-1.38 -0.45,-5.92 -7.78,-2.02 -3.77,0.35 -3.99,1.93 -1.73,1.35 -0.62,2.6 -1.87,3.61 -1.07,-1.12 -0.1,-1.96 -3.51,-6.28 0,0 -1.24,-2.62 -0.83,-0.7 -4.94,-0.12 -2.86,-0.93 -0.59,-0.72 -0.07,-3.85 0.75,-3.4 -0.02,-2.69 0.46,-0.3 10.39,-1.38 5.37,0.99 9.22,-0.78 1.17,1.23 1.41,4.68 0.68,0.94 2.66,1.67 1.99,0.52 2.62,-1.51 0.64,1.56 1.49,0.7 3.68,-0.55 4.18,-1.74 3.19,-2.58 1.03,-2.63 0.58,-0.75 2,-0.88 0.01,-0.86 0,0 1.27,-0.39 10.06,0.44 9.02,1.42 5.24,-0.75 6.06,0.78 10.03,0.45 z"/><path d="m 316.55165,159.39874 3.09,0.02 2.44,-0.67 4.18,-3.83 4.8,-2.84 1.65,0 4.08,-1.24 1.22,0.19 1.13,0.82 0.32,1.25 -2.11,4.02 0.53,2.57 1.04,1.18 3.53,1.83 3.75,1.23 3.51,4.13 1.53,0.55 2.78,-0.03 2.45,0.59 5.38,4.43 3.59,6.42 0.38,3.88 -1.01,2.44 -1.01,4.91 1.2,6.05 -0.2,1.73 -0.72,1.1 -3.55,0.96 -0.55,0.79 0.6,2.08 1.06,1.07 7.02,0.97 1.98,2.75 1.6,1.05 3,0.64 1.05,-0.29 0,0 -0.53,3.96 -2.35,4.2 0.27,0.73 2.79,1.75 2.53,2.71 0,0 -0.37,0.29 -0.21,2.9 -0.55,1.43 -1.32,1.56 -2.19,0.73 -1.9,1.4 -2.13,4.97 -0.22,2.71 1.36,2.82 0.75,3.52 -2.39,1.97 -0.34,1.1 0.18,1.97 -0.7,7.81 0.53,2.1 -0.42,1.07 -1.91,1.55 -0.4,3.08 -1.76,1.28 0.21,4.74 -1.05,1.4 0.1,1.16 3.26,5.28 2.57,3.08 1.71,1.21 1,2.09 0.12,3.41 -1.67,3.94 0,0 -1.09,0.57 -2.65,5.61 -3.31,5.4 -0.82,0.72 -1.61,0.42 -2.47,-0.13 -0.6,-1.9 -5.34,-5.91 -3.81,-0.24 -1.5,-1.25 -1.33,-0.22 -1.29,0.98 -0.89,1.9 -4.16,4.75 -2.35,1.6 -1.15,0.21 -1.34,-0.96 -0.4,-1.31 0.05,-9.7 -1.03,-1.61 -4.22,-2.44 -0.32,-3.25 -2.93,-2.67 -1.1,-0.39 -1.01,0.35 -1.65,2.12 -0.94,2.54 -2.31,2.1 -1.1,0 -1.75,-1.06 -1.34,0.25 -2.44,-1.79 -0.93,-0.14 -1.5,0.61 -0.7,-0.79 -0.6,-1.88 -0.75,-0.11 -1.34,1.02 0,0 -1.18,0.79 -0.94,-0.31 -1.47,-3.11 -1.07,-0.43 -1.06,0.54 -1.81,3.04 -1.13,0.85 -1.52,-0.85 -3.2,-0.32 -6.12,0.63 0,0 -1.23,-0.42 -2.46,0.6 1.38,-4.13 -3.39,-2.78 0.09,-2.32 0.56,-0.93 2.45,-1.29 0.79,-0.87 0.6,-2.79 3.09,-3.17 -0.58,-1.88 -3,-1.62 0.83,-3.02 -3.62,-1.36 -1.13,-0.77 -0.17,-0.91 0.29,-0.64 0.88,-0.42 3.23,-0.41 0.63,-1.51 -0.1,-3.09 -0.92,-3.88 -0.16,-5.06 -0.33,-1.01 -1.37,-0.67 -12.87,0.08 -6.67,-2.49 -1.71,-1.66 -1.03,-1.98 0.91,-1.24 2.17,-1.36 1.62,-1.68 0.85,-1.48 4.24,-2.6 1.02,-1.79 0.31,-1.98 -3.23,-1.75 -4.83,-1.66 1.35,-4.14 0.05,-2.57 -1.98,-3.8 -1.61,-0.44 -2.25,0.67 -1.39,-0.14 -0.28,-4.5 -0.48,-1.92 -0.61,-0.51 -4.73,-0.5 -1.18,1.2 0.67,2.39 -0.64,0.98 -3.97,-0.56 -7.63,2.86 -1.04,-2.66 -1.02,-1 -2.91,0.13 -2.1,0.61 -2.46,1.5 -5.59,4.5 -5.38,7.01 -1.41,0.89 -1.43,-0.6 -1.22,-3.52 -3.05,-2 -0.22,-1.37 0.33,-2.31 1.84,-1.8 -0.24,-3.81 0.74,-2 -0.14,-1.48 -1.44,-2.38 0.4,-4.79 3.04,-5.38 0,0 1.68,-0.12 1.28,-0.76 2.86,-4.16 5.27,-4.71 5.64,-0.95 7.94,0.57 4.71,-0.62 2.33,-1.51 3.04,-3.1 1.51,-3.23 0.64,-3.55 1.71,-3.41 0.85,-1.14 2.75,-1.77 2.34,-2.38 1.01,0.03 0,0 4.41,0.88 1.94,-0.18 1.36,0.9 0.79,1.74 -0.23,1.07 -2.89,2.69 -0.39,1.32 6.35,1.93 4.25,4.29 1.75,0.23 2.69,-1.52 1.38,-1.91 -1.81,-3.36 -0.12,-2.04 3.45,-1.09 1.95,0.11 2.77,1.1 1.4,-0.09 0.58,-0.54 -0.01,-1.39 1.2,-2.97 3.06,-2.59 1.39,-0.28 6.78,2.29 2.05,1.73 0.97,1.58 1.57,0.78 5.62,-2.24 0.84,-2.05 z"/><path d="m 90.771651,42.718745 6.62,-0.14 1.86,0.74 4.629999,-1.58 0.76,0.31 1.65,2.12 3.19,1.82 1.06,1.1 9.56,3.12 2.95,2.07 3.06,0.68 1.82,-0.43 0.63,-0.56 2.49,-3.69 1.16,-0.31 1.08,0.88 0.4,1.25 -1.62,3.93 0.09,2.4 -1.42,2.98 -0.42,3.7 1.86,2.15 1.8,4.28 -0.18,3.32 -1.3,6.06 0.04,2.04 1.68,5.52 -0.24,8.02 -0.64,1.56 -1.02,0.04 -3.17,-2.04 -2.68,0.02 -3.95,1.18 -1.28,1.48 -1.01,3.779995 -0.14,9.94 0.79,13.05 -2.12,9.79 -2.61,5.63 -1.16,4.77 2.55,3.65 0.76,0.51 2.78,0.29 1.71,-1.35 2.4,-3 12,-5.45 1.69,-0.12 1.89,0.86 2.04,-0.72 0.77,1.75 0.94,0.07 1.62,-0.97 0,0 0.86,-0.48 1.82,0 4.11,2.25 6.34,-1.46 0.82,-2.32 1.06,-0.62 0.79,-0.15 0.91,0.64 2.09,0.31 3.61,-0.65 1.08,0.57 1.69,3.3 2.87,0.11 3.65,2.41 5.47,-0.76 3.79,0.5 2.49,-0.59 1.22,-0.81 4.85,0.62 4.35,1.77 1.41,2.15 -0.01,2.47 -2.05,6.49 0,1.2 5.38,2.71 1.93,3.01 1.38,7.58 0.21,5.48 0,0 -1.36,-1.1 -1.85,-0.36 -3.42,2.76 -1.28,2.2 -3.93,0.41 -12.1,5.08 -10.67,0.69 -1.64,-1.25 -0.36,-4.02 0.37,-4.81 -0.48,-1.78 -3.75,-2.47 -0.81,-1.26 -0.98,-6.51 -1.69,-1.6 -2.84,-0.71 -3.64,-0.04 -9.86,1.59 -7.87,1.83 -4.43,1.62 -4.85,2.59 -1.37,2.07 0.16,1.54 0.87,1.26 3.63,2.01 5.4,2.19 5.36,0.53 1.05,2.01 1.71,-0.03 0.78,0.74 1.12,6.56 -0.25,1.07 -2.18,1.45 -0.63,1.47 0.49,1.45 2.74,1.63 1.17,1.36 -0.07,2.07 -1.01,1.49 -3.8,0.97 -5.22,2.64 -5,-0.52 -1.55,0.42 -0.9,0.75 -0.04,9.59 -0.45,1.37 1.25,2.83 1.81,1.97 1.86,3.03 0.75,2.44 -0.28,1.53 -1.77,2.13 -2.64,1.57 -3.38,0.26 -7.42,2.5 -0.5,5.85 -0.56,0.48 -4.32,-0.46 -1.42,-0.99 -0.02,-2.28 1.03,-3.28 0.29,-3.94 -2.93,-2.66 -1.12,-2.41 0.18,-6.32 1.46,-3.26 1.84,-2 1.48,-1.01 3.92,-1.44 4.62,-4.43 2.43,-10.71 0.2,-4.05 -0.51,-0.74 -2.89,-1.06 -1.58,0.1 -8.4,-5.7 -5.24,-1.69 -2.94,0.07 -4.5,0.85 -6.189999,-0.36 -12.17,0.81 -1.86,-0.29 -3.49,-1.42 -11.04,-6.08 -2.89,-0.36 -0.89,0.52 0,0 -1.29,-0.01 -12.13,-10.28 4.33,-20.39 2.12,-4.71 4.89,-4.18 -0.82,-3.26 -2.42,-1.82 -0.57,-4.87 3.17,-3.84 -2.36,-8.76 0.39,-5.22 1.27,-4.3 -0.93,-15.849995 10.82,-9.33 7.73,-6.05 9.53,-14.62 2.08,-9.63 z"/><path d="m 347.91165,83.288745 3.51,6.28 0.1,1.96 1.07,1.12 1.87,-3.61 0.62,-2.6 1.73,-1.35 3.99,-1.93 3.77,-0.35 7.78,2.02 0.45,5.92 1.13,1.38 3.81,2.12 1.1,3.08 -0.57,2.01 1.02,1.389995 0.83,0.42 5.44,0.56 1.85,0.56 0.92,0.81 0.8,2.94 -0.08,5.61 -1.18,1.39 -0.53,1.72 1.65,0.72 0,1.03 1.9,-1.19 3.14,-0.25 0.57,1.44 0.01,2.57 1.37,0.25 1.82,-0.18 2.32,-1.42 1.47,-1.75 1.25,-0.53 2.28,7.18 0.19,2.46 -1.06,1.84 -0.19,2.05 -3.36,4.69 -0.5,2.09 0.2,1.96 5.06,-0.15 1.09,0.99 0.5,2 1.48,2.75 2.83,2.64 2.09,0.53 0.89,1.15 -7.12,6.88 -1.08,3.72 0.08,2.24 0,0 -5.52,2.17 -1.14,-0.09 -1.14,-1.07 -1.69,0.3 -2.48,1.57 -0.67,1.1 -4.74,4.17 -2.65,4.11 -2.74,3.21 -2.04,0.51 -2.7,-0.16 -1.02,0.43 -1.6,4.57 -0.45,3.5 0.4,6.89 0.45,1.99 3.86,4.33 0.77,1.67 0.08,2 -1.33,3.85 -2.59,4.09 -0.99,0.56 0,0 -1.05,0.29 -3,-0.64 -1.6,-1.05 -1.98,-2.75 -7.02,-0.97 -1.06,-1.07 -0.6,-2.08 0.55,-0.79 3.55,-0.96 0.72,-1.1 0.2,-1.73 -1.2,-6.05 1.01,-4.91 1.01,-2.44 -0.38,-3.88 -3.59,-6.42 -5.38,-4.43 -2.45,-0.59 -2.78,0.03 -1.53,-0.55 -3.51,-4.13 -3.75,-1.23 -3.53,-1.83 -1.04,-1.18 -0.53,-2.57 2.11,-4.02 -0.32,-1.25 -1.13,-0.82 -1.22,-0.19 -4.08,1.24 -1.65,0 -4.8,2.84 -4.18,3.83 -2.44,0.67 -3.09,-0.02 0,0 -3.6,-2.68 -1.11,-2.26 -0.78,-3.61 1.52,-2.67 0.07,-2.21 1.82,-1.63 3.75,-1.03 2.45,-1.7 2.71,-0.07 0.95,-0.58 -3.14,-7.8 0.67,-4.06 -2.09,-4.58 0.86,-6.33 -0.7,-12.32 0.27,-2.89 2.18,-2.28 4.25,-2.369995 7.64,-2.38 3.68,-1.93 0.78,-0.85 1.13,-4.39 2.14,-4.61 1.28,-0.52 z"/><path d="m 219.65165,323.91874 2.2,0.57 2.77,1.58 3.52,3.25 2.77,4.32 2.55,8.25 3.71,2.3 2.71,2.69 5.47,7.27 2.72,2.54 1.63,0.25 0.33,-0.35 0.62,-2.89 1.24,-2.53 0.19,-0.26 0.99,0.88 0.46,-0.09 0.06,-2.97 3.57,-1.74 1.12,-3.25 0,0 7.46,0.15 1.4,-0.46 0,0 -0.6,2.64 -1.55,2.66 0,0.86 0.82,1.69 2.19,2.66 0.54,6.17 -1.17,4.71 -0.04,4.69 -1.61,1.67 -0.85,2.12 -0.17,3.74 0.69,0.56 4.26,-2.95 9.26,-4.07 12.4,-3.37 7.07,-0.7 3.58,0.68 7.7,0.57 0,0 -0.32,2.84 0.54,5.87 1.88,3.22 2.7,2.61 0.73,1.85 0.01,6.9 0.57,6.81 1.24,5.53 1.27,1.05 3.31,-0.32 1.48,0.47 -0.36,1.81 -1.23,1.21 -0.47,1.29 -0.42,3.93 -1.94,5.83 -3.3,3.11 -6.44,3.12 -0.96,1.44 -0.34,4.42 -1.76,0 -1.35,-1.05 -0.82,0.1 -3.37,-3.29 -0.84,-0.58 -0.41,0.5 0,0 -1.11,-1.62 -2.44,-0.75 -3.31,0.76 -2.14,2.1 -2.44,0.91 -6.18,7.42 -5.98,3.86 -4.97,5.39 -1.24,0.33 -0.69,-0.34 -1.33,-2.01 -0.74,-0.05 -0.18,-2.28 -0.91,-0.25 -2.73,5.01 0,0 0,0 0,0 -1.34,1.87 -1.54,0.86 -2.24,2.31 -1.24,4.12 -0.06,2.73 -1.84,2.51 -1.43,0.89 -3.59,-0.66 -1.67,0.77 0,0 -1.03,-6.03 -1.41,-2.01 -0.89,-2.6 0.93,-5.52 -1.28,-2.15 2.16,-3.55 1.91,-4.82 -0.06,-4.16 1.62,-3.94 0.31,-1.92 -0.15,-3.41 -0.79,-2.01 -1.45,-1.08 -0.55,-2.12 -1.75,-1.41 -1.87,0.41 -1.46,0.99 -0.43,-0.38 -3.75,0.84 -0.66,-1.63 0.24,-0.51 -0.74,-0.56 -0.48,-1.74 -0.85,-0.61 -0.07,-1.22 -1.06,-2.01 -2.56,-0.15 -0.74,0.51 -2.26,0.19 -1.96,-2.23 -0.55,0.06 -1.26,-1.41 -0.65,0.07 -1.56,-2.1 -5.94,2.93 -2.13,-0.53 -1.08,-0.78 -0.28,-1.05 0.23,-1.93 0.96,-1.85 -0.27,-0.8 -2.18,0.25 -0.46,-0.65 0.38,-0.89 -0.28,-0.68 -0.7,-0.36 -1.75,0.37 -0.77,-0.64 0,0 -0.23,-0.78 -4.74,-4.17 -2.04,-2.7 0.71,-4.14 -2.51,-0.43 -4.62,0.88 0,0 -6.82,-2.39 -1.85,-1.69 -1.28,-0.03 -1.32,-0.96 -1.32,-3.75 0.08,-1.56 2.29,-3.01 1.34,-0.64 0.28,-1.37 -0.56,-0.7 -2.31,-0.27 -3.67,0.64 -2.48,1.42 -0.55,-0.45 0.03,-4.28 1.09,-0.42 0,0 0.75,-1.44 -0.82,-2.41 -4.76,-2.58 -0.13,-0.59 -2.42,-1.81 -0.07,-0.67 -2.41,-2.45 -1.92,-3.7 0.17,-0.99 2.14,-2.43 2.29,-3.91 3.71,-4.04 3.6,-2.29 1.77,2.62 2.17,1.76 7.04,3.01 1.84,0.08 2.76,1.08 3.71,-0.21 2.13,0.69 3.92,-0.12 6.3,1.52 3.03,-0.5 1.57,-3.76 0.64,-6.49 2.31,-7.79 z"/><path d="m 322.66165,35.138745 9.16,1.35 5.19,1.38 3.58,1.94 2.92,2.5 2.73,0.73 9.89,9.64 3.29,-0.88 2.92,0.38 3.03,1.55 2.29,1.75 1.85,2.11 1.04,2.44 2.96,1.37 5.26,1.27 12.11,3.92 0,0 -0.01,0.86 -2,0.88 -0.58,0.75 -1.03,2.63 -3.19,2.58 -4.18,1.74 -3.68,0.55 -1.49,-0.7 -0.64,-1.56 -2.62,1.51 -1.99,-0.52 -2.66,-1.67 -0.68,-0.94 -1.41,-4.68 -1.17,-1.23 -9.22,0.78 -5.37,-0.99 -10.39,1.38 -0.46,0.3 0.02,2.69 -0.75,3.4 0.07,3.85 0.59,0.72 2.86,0.93 4.94,0.12 0.83,0.7 1.24,2.62 0,0 -4.63,0.36 -1.28,0.52 -2.14,4.61 -1.13,4.39 -0.78,0.85 -3.68,1.93 -7.64,2.38 -4.25,2.369995 -2.18,2.28 -0.27,2.89 0.7,12.32 -0.86,6.33 2.09,4.58 -0.67,4.06 3.14,7.8 -0.95,0.58 -2.71,0.07 -2.45,1.7 -3.75,1.03 -1.82,1.63 -0.07,2.21 -1.52,2.67 0.78,3.61 1.11,2.26 3.6,2.68 0,0 -0.99,1.1 -0.84,2.05 -5.62,2.24 -1.57,-0.78 -0.97,-1.58 -2.05,-1.73 -6.78,-2.29 -1.39,0.28 -3.06,2.59 -1.2,2.97 0.01,1.39 -0.58,0.54 -1.4,0.09 -2.77,-1.1 -1.95,-0.11 -3.45,1.09 0.12,2.04 1.81,3.36 -1.38,1.91 -2.69,1.52 -1.75,-0.23 -4.25,-4.29 -6.35,-1.93 0.39,-1.32 2.89,-2.69 0.23,-1.07 -0.79,-1.74 -1.36,-0.9 -1.94,0.18 -4.41,-0.88 0,0 0.02,-2.33 1.25,-6.1 -0.9,-3.69 -1.91,-1.9 -0.16,-1.07 0.45,-3.76 1.56,-4.14 0.65,-4 1.5,-0.84 6.61,-0.13 1.28,0.87 4.88,-3.97 0.55,-3.2 3.34,0.81 1.89,-1.62 -0.5,-1.95 -1.16,-1.43 -2.68,-2.29 -2.53,-1.16 -1.26,-1.21 1.82,-3.63 1.09,-5.16 -0.95,-2.47 0.13,-1.68 -0.69,-3.05 -2.5,-5.199995 0.4,-3.57 -1.31,-3.21 -0.39,-4.75 -1,-5.17 0.07,-6.05 -0.99,-6.17 1.44,-10.82 0,0 4.86,-1.57 5.28,-5.36 8.7,0.78 3.58,-0.74 23.4,-14.15 1.28,-0.33 z"/><path d="m 62.361651,236.35874 5.38,-0.92 11.32,-0.35 3.62,0.93 13.98,15.86 1.99,3.1 5.609999,6.48 2.29,1.58 1.7,-0.18 1.04,0.48 0.27,2.94 -0.73,4.65 0.06,5.38 0.88,3.68 1.3,0.39 7.57,-0.79 0.84,0.74 0.43,1.62 -0.19,3.43 0.35,1.4 0.66,1.02 3.21,2.41 3.04,0.39 1.07,0.55 0.9,2.11 0.74,5.45 1.89,1.32 2,-0.01 9.16,-3.56 2.41,-0.16 6.35,3.01 1.42,1.1 6.35,7.23 2.25,0.69 3.96,-1.16 4.52,0.81 3.73,1.61 0.64,-0.27 11.77,7.32 5.19,3.67 0.93,1.49 1.46,0.71 1.84,0.6 4.92,0.32 3.39,-0.91 7.52,-0.31 8.26,1.71 0,0 -2.46,3.35 -2.31,7.79 -0.64,6.49 -1.57,3.76 -3.03,0.5 -6.3,-1.52 -3.92,0.12 -2.13,-0.69 -3.71,0.21 -2.76,-1.08 -1.84,-0.08 -7.04,-3.01 -2.17,-1.76 -1.77,-2.62 -3.6,2.29 -3.71,4.04 -2.29,3.91 -2.14,2.43 -0.17,0.99 1.92,3.7 2.41,2.45 0.07,0.67 2.42,1.81 0.13,0.59 4.76,2.58 0.82,2.41 -0.75,1.44 0,0 -5.76,0.09 -4.11,1.34 -0.82,2.22 0.29,0.63 -1.04,2.16 -1.29,-0.55 -1.95,0.58 -2.3,-0.62 -2.33,0.23 -0.95,-0.49 -1.47,-2.06 -0.95,-0.37 -4.48,1.25 -1.03,-0.49 -0.61,-1.67 -0.41,0.17 0,0 -0.39,-0.54 -1.67,0.8 -3.49,0.13 -1.48,-3.17 -2.18,-0.58 -4.74,1.7 -2.65,-0.38 0.08,0.88 -0.18,-0.85 -0.36,0.09 -3.55,1.61 -2.6,0.31 -8.27,-0.22 0,0 -0.49,-0.66 -1.45,-0.07 -0.71,-0.94 -1.9,-4.81 -0.39,-2.77 -0.78,-0.66 -0.03,-0.8 -3.46,-2.25 -2.95,-4.24 -1.22,-3.44 -0.09,-2.1 -0.79,-2.77 -1.97,-2.63 -2.999999,-7.11 -1.66,-1.91 -1.32,-5.29 -0.81,-1.58 1.03,-4.5 2.08,-1.55 0.35,-1.6 0.57,-0.59 3.159999,-2.09 2.34,-3.16 -0.16,-1.3 -1.31,-0.78 -2.829999,1.8 -2.21,0.08 -3.83,-1.08 -1.1,0.13 -2.4,-1.54 -5.7,-1.74 -3.25,-2.42 -1.69,-2.04 -0.54,-2.48 -4.08,-2.46 -2.04,0.09 -3.82,2.08 -1.69,3.71 -0.02,2.65 -0.45,1.11 -4.42,3.43 -6.64,2.92 -5.79,3.3 -2.49,1.94 -1.13,0.26 -3.01,2.21 -7,3.26 -0.93,0.15 -0.53,-0.75 -0.45,0.11 -0.91,-1.13 -0.69,-0.19 -2.57,0.27 -6.93,5.53 -1.66,0.66 -3.91,3.44 -0.19,0.99 -1.5,0.79 -4.08,0.72 -3.17,0.02 -3.19,2.78 0,0 0.56,-1.78 -0.59,-1.36 -0.01,-3.54 -0.71,-0.9 0.24,-1.44 0.55,-1.39 -0.39,-2.71 -0.97,-1.79 0.74,-1.4 1.43,-0.91 -0.4,-3.34 0.69,-0.23 0.34,-1.72 -0.2,-0.62 0.02,-0.88 0.69,-1.64 0.43,-1.56 -0.41,-0.76 -0.27,-0.77 -0.35,-0.78 0.13,-1.17 0.25,-1.73 0.16,-0.69 5.37,0.18 0.71,-0.16 1.05,-1.18 3.55,-0.56 0.66,0.82 1.24,0.45 1.49,-0.1 4.95,-1.73 0.25,-1.76 1.95,-3.88 0.17,-3.74 1.91,-1.88 -0.34,-5.82 -1.28,-4.01 0.31,-1.42 1.16,-1.88 2.47,-1.38 0.82,-1.83 2.59,-3.62 0.85,-3.1 1.04,-0.59 2.14,0.25 2.09,-1.73 0.1,-1.22 -1.34,-2.56 -0.32,-1.93 0.37,-1.34 1.11,-1.22 6.75,-2.7 3.39,0.24 1.14,-0.3 2.02,-2.06 0.12,-1.3 2.36,-2.59 0.57,-2.41 0.25,-4.97 0.85,-1.1 2.08,-0.86 z"/><path d="m 307.24165,287.46874 1.34,-1.02 0.75,0.11 0.6,1.88 0.7,0.79 1.5,-0.61 0.93,0.14 2.44,1.79 1.34,-0.25 1.75,1.06 1.1,0 2.31,-2.1 0.94,-2.54 1.65,-2.12 1.01,-0.35 1.1,0.39 2.93,2.67 0.32,3.25 4.22,2.44 1.03,1.61 -0.05,9.7 0.4,1.31 1.34,0.96 1.15,-0.21 2.35,-1.6 4.16,-4.75 0.89,-1.9 1.29,-0.98 1.33,0.22 1.5,1.25 3.81,0.24 5.34,5.91 0.6,1.9 2.47,0.13 1.61,-0.42 0.82,-0.72 3.31,-5.4 2.65,-5.61 1.09,-0.57 0,0 1.69,1.65 2.42,0.11 2.08,0.85 0.63,4.48 1.93,3.41 2.16,0.98 5.32,0.56 3.7,0 2.77,-1.35 1.04,0.56 2.01,2.21 -0.79,2.93 -2.7,4.01 -2.11,1.98 -1.41,0.2 -1.46,1.05 -1.55,2.86 -1.55,1.36 -0.32,2.25 0.64,1.72 2.09,2.43 0.32,1.24 -0.3,5.41 1.44,2.07 5.15,2.71 3.66,1.3 8.19,-0.15 9.76,-2.79 10.36,4.33 2.52,2.07 1.46,2.68 0,0 -2.58,3.68 -2.74,0.82 -4.51,-0.95 -0.33,-0.41 -1.52,0.23 -1,-1.07 -1.73,-0.9 -1.86,0 -1.28,0.86 -1.33,2.14 -0.73,2.86 1.71,1.36 2.03,2.51 0.35,2.88 -0.54,0.65 1,2.68 -0.11,1.19 -11.23,7.21 -1.21,1.39 0,0 -11.79,-8.93 -0.01,0.7 -3.96,0.22 -4.88,-0.41 -6.86,-1.55 -10.09,-3.72 -2.68,-0.44 -2.59,0.18 -1.38,0.28 -3.95,2.2 -1.24,1.41 -1.02,2.86 0.08,2.52 4.7,11.64 -0.09,1.36 -1.14,1.1 -5.33,-2.23 -3.32,-2.8 -1.07,0.14 -5.25,-0.99 -4.92,-2.82 -8.71,-3.55 -8.51,-1.25 -9.13,-2.48 0,0 -7.7,-0.57 -3.58,-0.68 -7.07,0.7 -12.4,3.37 -9.26,4.07 -4.26,2.95 -0.69,-0.56 0.17,-3.74 0.85,-2.12 1.61,-1.67 0.04,-4.69 1.17,-4.71 -0.54,-6.17 -2.19,-2.66 -0.82,-1.69 0,-0.86 1.55,-2.66 0.6,-2.64 0,0 11.13,-1.75 2.91,-1.2 4.63,-1.06 6.96,-3.64 3.78,-4.62 1.04,-1.64 1.08,-3.4 0.79,-0.36 1.52,-7.95 1.98,-5.27 0.55,-7 -0.51,-2.19 0.08,-5.62 2.11,-6.52 0.53,-0.61 1.03,-0.07 0.42,-0.62 z"/><path d="m 65.001651,173.89874 0.89,-0.52 2.89,0.36 11.04,6.08 3.49,1.42 1.86,0.29 12.17,-0.81 6.189999,0.36 4.5,-0.85 2.94,-0.07 5.24,1.69 8.4,5.7 1.58,-0.1 2.89,1.06 0.51,0.74 -0.2,4.05 -2.43,10.71 -4.62,4.43 -3.92,1.44 -1.48,1.01 -1.84,2 -1.46,3.26 -0.18,6.32 1.12,2.41 2.93,2.66 -0.29,3.94 -1.03,3.28 0.02,2.28 1.42,0.99 4.32,0.46 0.56,-0.48 0.5,-5.85 7.42,-2.5 3.38,-0.26 2.64,-1.57 1.77,-2.13 0.28,-1.53 -0.75,-2.44 -1.86,-3.03 -1.81,-1.97 -1.25,-2.83 0.45,-1.37 0.04,-9.59 0.9,-0.75 1.55,-0.42 5,0.52 5.22,-2.64 3.8,-0.97 1.01,-1.49 0.07,-2.07 -1.17,-1.36 -2.74,-1.63 -0.49,-1.45 0.63,-1.47 2.18,-1.45 0.25,-1.07 -1.12,-6.56 -0.78,-0.74 -1.71,0.03 -1.05,-2.01 -5.36,-0.53 -5.4,-2.19 -3.63,-2.01 -0.87,-1.26 -0.16,-1.54 1.37,-2.07 4.85,-2.59 4.43,-1.62 7.87,-1.83 9.86,-1.59 3.64,0.04 2.84,0.71 1.69,1.6 0.98,6.51 0.81,1.26 3.75,2.47 0.48,1.78 -0.37,4.81 0.36,4.02 1.64,1.25 10.67,-0.69 12.1,-5.08 3.93,-0.41 1.28,-2.2 3.42,-2.76 1.85,0.36 1.36,1.1 0,0 3.32,4.4 3.8,6.64 1.59,4.09 -0.07,0.84 0,0 -3.04,5.38 -0.4,4.79 1.44,2.38 0.14,1.48 -0.74,2 0.24,3.81 -1.84,1.8 -0.33,2.31 0.22,1.37 3.05,2 1.22,3.52 1.43,0.6 1.41,-0.89 5.38,-7.01 5.59,-4.5 2.46,-1.5 2.1,-0.61 2.91,-0.13 1.02,1 1.04,2.66 7.63,-2.86 3.97,0.56 0.64,-0.98 -0.67,-2.39 1.18,-1.2 4.73,0.5 0.61,0.51 0.48,1.92 0.28,4.5 1.39,0.14 2.25,-0.67 1.61,0.44 1.98,3.8 -0.05,2.57 -1.35,4.14 4.83,1.66 3.23,1.75 -0.31,1.98 -1.02,1.79 -4.24,2.6 -0.85,1.48 -1.62,1.68 -2.17,1.36 -0.91,1.24 1.03,1.98 1.71,1.66 6.67,2.49 12.87,-0.08 1.37,0.67 0.33,1.01 0.16,5.06 0.92,3.88 0.1,3.09 -0.63,1.51 -3.23,0.41 -0.88,0.42 -0.29,0.64 0.17,0.91 1.13,0.77 3.62,1.36 -0.83,3.02 3,1.62 0.58,1.88 -3.09,3.17 -0.6,2.79 -0.79,0.87 -2.45,1.29 -0.56,0.93 -0.09,2.32 3.39,2.78 -1.38,4.13 2.46,-0.6 1.23,0.42 0,0 -8.65,12.34 -0.94,0.24 -9.19,-8.1 -1.76,-0.63 -11.03,0.47 -2.68,0.33 -0.34,0.38 -0.36,13.66 0.75,30.21 -0.46,1.37 1.95,4.91 1.42,0.47 1.83,-0.21 0,0 -1.12,3.25 -3.57,1.74 -0.06,2.97 -0.46,0.09 -0.99,-0.88 -0.19,0.26 -1.24,2.53 -0.62,2.89 -0.33,0.35 -1.63,-0.25 -2.72,-2.54 -5.47,-7.27 -2.71,-2.69 -3.71,-2.3 -2.55,-8.25 -2.77,-4.32 -3.52,-3.25 -2.77,-1.58 -2.2,-0.57 0,0 -8.26,-1.71 -7.52,0.31 -3.39,0.91 -4.92,-0.32 -1.84,-0.6 -1.46,-0.71 -0.93,-1.49 -5.19,-3.67 -11.77,-7.32 -0.64,0.27 -3.73,-1.61 -4.52,-0.81 -3.96,1.16 -2.25,-0.69 -6.35,-7.23 -1.42,-1.1 -6.35,-3.01 -2.41,0.16 -9.16,3.56 -2,0.01 -1.89,-1.32 -0.74,-5.45 -0.9,-2.11 -1.07,-0.55 -3.04,-0.39 -3.21,-2.41 -0.66,-1.02 -0.35,-1.4 0.19,-3.43 -0.43,-1.62 -0.84,-0.74 -7.57,0.79 -1.3,-0.39 -0.88,-3.68 -0.06,-5.38 0.73,-4.65 -0.27,-2.94 -1.04,-0.48 -1.7,0.18 -2.29,-1.58 -5.609999,-6.48 -1.99,-3.1 -13.98,-15.86 -3.62,-0.93 -11.32,0.35 -5.38,0.92 0,0 0.49,-3.02 -1.96,-0.7 -2.1,-2.02 -1.75,-3.54 3.08,-6.97 -0.14,-1.69 0.89,-1.14 2.58,-1.33 6.08,3.19 1,-3.12 0.25,-2.99 2.82,-6.43 -0.66,-6.2 -2.69,-1.9 -2.97,-5.6 1.21,-4.6 0.13,-2.04 -1.23,-5.05 -2.13,-0.82 0.42,-1.95 -0.28,-1.95 0.51,-1.95 z"/><path d="m 0.96165097,375.38874 5.97000003,-4.29 3.49,-0.21 1.9,0.93 1.24,1.79 0.41,1.43 0.15,6.48 0.56,2.36 1.31,2.17 0.84,0.13 0.94,-5.56 0.57,-1.25 0.47,-0.45 1.37,0 0.88,0.61 0.54,1.75 -0.16,3.09 -1.74,5.98 -0.41,-0.24 -0.51,0.57 0.52,3.66 2.12,2.51 3.05,2.47 1.02,3.04 3.2,4.51 3.01,2.36 2.34,1.13 4.05,0.28 1.74,-0.49 2.78,-3.97 1.14,-4.24 1.62,-1.48 2.6,0.29 1.75,4.34 1.59,1.13 1.02,-0.26 1.13,-1.11 2.47,-0.6 6.2,0.22 1.17,1.89 0.33,5.66 0.41,0.71 2.98,1.22 0.64,1.1 -0.1,2.22 1.1,2.7 0.41,2.87 -3.97,4.01 -0.33,1.13 0.37,0.28 6.09,-0.25 2.7,-0.58 3.04,0.13 3.18,-1.24 1.51,-1.37 5.89,-0.88 0,0 2.74,-1.08 1.4,-1.11 0.94,0.39 0.52,0.84 0.59,4.28 1.97,-0.01 3.85,-1.98 3.389999,0.59 2.97,7.11 3.06,-1.96 1.1,-0.02 1.15,0.69 2.12,-0.92 4.16,-0.26 0.31,0.13 -0.3,1.01 0,0 -0.75,5.5 -1.06,3.26 -2.35,2.1 -2.06,0.97 -3.63,3.28 -2.98,4.92 0.03,3.41 2.01,1.97 4.81,0.81 1.83,-0.13 1.42,-1.06 1.65,-2.27 1.76,-0.51 0.65,0.78 -0.02,4.47 0.85,3.57 -0.72,1.81 -2.44,0.66 -0.77,1.14 -1.12,0.68 -2.4,0.11 -1.32,1.34 0.98,0.43 2.79,-0.25 3.3,1.74 0.21,1.08 -0.82,1.72 -4.01,-0.28 0,0 -5,-2.24 -4.38,-0.93 0,0 0.36,-2.36 -0.35,-1.25 -5.269999,-0.65 -1.12,0.58 -0.58,-0.14 -1.13,-1.31 -2.77,-0.77 -0.92,-0.74 -0.22,-0.7 0.56,-1.03 2.8,-1.31 1.12,-1.06 -0.12,-0.95 -1.06,-1.48 -3.45,0.41 -3.22,2.16 -2.19,-1.09 -0.04,-1.46 -0.73,-1.24 0.23,-0.94 2.73,-2.88 -0.54,-0.9 -1.07,-0.21 -37.58,-0.39 -1.59,1.06 0.51,1.45 -4.57,0.48 -0.81,-1.43 -1.2,-0.8 -3.41,-1.43 -1.85,-0.25 -1.36,2.51 -0.09,2.35 -2.08,1.65 -0.77,3.95 -1.06,1.01 -13.71,0.19 -3.55,-0.53 -0.41,0.11 0,1.61 -3.46,2.44 -1.94,-0.89 -3.41,0.43 -1.25,-0.4 0,0 0.42,-3.28 1.13,-1.18 0.63,-1.54 -1.34,-3.74 1.3,-2.16 2.11,-1.8 0.2,-2.74 -0.21,-0.96 -2.14,-0.28 -0.78,-0.39 -0.41,-0.86 -0.17,-1.82 1.2,-1.9 -0.34,-1.07 0.48,-3.46 -0.22,-0.98 -1.3,-0.14 -0.54,-0.61 0.15,-2.86 1.4,-1.61 3.06,-1.78 -2.46,-2.23 -0.48,-0.96 1.87,-2.2 0.59,-1.92 -0.66,-4.66 -1.53,-1.66 -0.12,-9.69 2.37,-0.08 0.82,-0.48 0.04,-0.72 -0.42,-3.5 -2.68,-2.04 -0.22,-1.76 -0.98,-1.52 -0.3,-4.2 0.25,-8.96 -0.3,-0.95 -0.82,-0.35 -0.97,-2.58 -1.69000003,-2.17 z"/><path d="m 194.92165,384.14874 4.62,-0.88 2.51,0.43 -0.71,4.14 2.04,2.7 4.74,4.17 0.23,0.78 0,0 -2.45,3.49 -0.9,0.6 -1.56,-0.14 -1.41,1.72 -0.18,1.38 0.4,0.84 2.02,0.82 -0.88,2.89 0.77,2.49 0.42,0.28 -1.43,3.54 -2.15,1.05 -1.76,1.83 -0.47,1.04 0.15,1.39 -3.23,6.89 0.32,0.83 -0.37,0.85 -1.51,0.73 -1.24,1.67 -0.62,4.63 1.18,1.28 0.16,0.82 -0.88,0.51 -0.01,1.63 -1.19,-0.51 -0.25,0.25 -0.95,4.96 -1.51,3.39 -2.68,1.03 -0.81,-0.36 -1.19,-1.48 -1.34,-0.12 -3.77,3.16 -0.74,0.03 -2.1,-5.46 2.01,-2.25 -1.74,-2.09 -1.64,-0.34 -3.29,0.39 -6.64,-0.11 -1.68,-0.36 -2.28,0.38 -2.12,-0.39 -2.2,1.01 -0.46,0.78 -0.09,1.96 -0.95,0.68 -0.79,2.27 -1.73,0.8 -0.45,1.04 -1.76,1.61 -0.49,0.96 0.09,2.22 -0.8,0.99 0,2.84 1.23,0.64 1.39,2.28 0.58,1.45 -0.36,1.72 -0.83,1.96 -1.74,1.71 -0.85,3.74 -2.94,0.86 -0.58,0.62 -0.96,3.62 -0.8,0.7 0.28,-0.44 -0.25,0.6 0.44,0.91 0.7,0.05 1.94,1.36 1.65,2.94 1.56,0.1 1.33,1.04 1.24,2.26 -0.39,1.16 0,0 -6.9,16.74 0,0 -4.86,-5.94 -9.17,-9.24 -14.82,-11.96 -2.7,-1.66 0,0 4,0.28 0.83,-1.73 -0.21,-1.07 -3.3,-1.74 -2.79,0.25 -0.98,-0.43 1.32,-1.35 2.4,-0.1 1.11,-0.68 0.78,-1.14 2.44,-0.66 0.72,-1.82 -0.84,-3.57 0.01,-4.47 -0.64,-0.78 -1.77,0.51 -1.65,2.27 -1.42,1.06 -1.83,0.13 -4.8,-0.81 -2.01,-1.96 -0.03,-3.41 2.98,-4.92 3.63,-3.28 2.06,-0.96 2.35,-2.1 1.07,-3.25 0.74,-5.51 0,0 2.67,-1.42 2.15,-4.97 4.29,-3.44 2.32,-0.02 2.51,1.24 2.91,2.22 1.81,0.03 0.64,-1.26 -0.23,-1.63 0.41,-2.11 -0.46,-3.98 1.56,-6.54 0.84,-0.57 5.86,-1.59 -0.62,-2.4 0,0 4.55,-1.45 7.78,0.43 6.97,-0.31 1.55,0.53 1.42,2.21 1.03,3.19 -0.16,0.86 1.09,2.69 2.28,0.59 5.53,-3.5 3.04,-4.43 1.71,-3.92 1.7,-8.1 1.13,-2.14 2.4,-2.48 2.18,-1.45 0.85,-2.06 1.86,-0.38 1.5,1.24 0.82,-0.3 1.49,-2.44 z"/><path d="m 117.18165,366.88874 8.27,0.22 2.6,-0.31 3.55,-1.61 0.36,-0.09 0.18,0.85 -0.08,-0.88 2.65,0.38 4.74,-1.7 2.18,0.58 1.48,3.17 3.49,-0.13 1.67,-0.8 0.39,0.54 0,0 -1.52,5.3 -1.99,1.64 -2.18,0.94 -1.62,1.5 -1.9,4.25 -0.12,1.4 0.81,2.81 -1.19,3.99 0.69,4.78 2.85,6.11 0.84,3.79 0.83,1.7 0,0 0.62,2.41 -5.86,1.58 -0.84,0.58 -1.56,6.54 0.46,3.98 -0.4,2.11 0.23,1.63 -0.64,1.26 -1.81,-0.03 -2.91,-2.22 -2.51,-1.24 -2.32,0.01 -4.28,3.45 -2.15,4.96 -2.67,1.43 0,0 0.3,-1.01 -0.31,-0.13 -4.16,0.26 -2.12,0.92 -1.15,-0.69 -1.1,0.02 -3.06,1.96 -2.97,-7.11 -3.389999,-0.59 -3.85,1.98 -1.97,0.01 -0.59,-4.28 -0.52,-0.84 -0.94,-0.39 -1.4,1.11 -2.74,1.08 0,0 2.34,-9.84 0.43,-5.29 1.67,-8.72 -0.87,-0.49 -3.05,-4.88 -3.11,-2.33 -0.27,-0.93 -0.14,-0.88 1.15,-1.09 0.78,-1.76 0.87,-9.27 0.6,-0.28 4.3,1.34 2.32,-0.75 0.78,-0.99 0.13,-2.3 1.06,-0.57 2.81,-3.32 3.009999,1.84 3.59,5.56 2.13,-0.93 0.65,-1.43 2.05,-1.16 0.98,-1.39 0.28,0.39 1.83,-1.51 2.29,-0.76 0.25,0.38 0.99,-1.34 0.31,-1.28 z"/><path d="m 5.381651,335.88874 3.19,-2.78 3.17,-0.02 4.08,-0.72 1.5,-0.79 0.19,-0.99 3.91,-3.44 1.66,-0.66 6.93,-5.53 2.57,-0.27 0.69,0.19 0.91,1.13 0.45,-0.11 0.53,0.75 0.93,-0.15 7,-3.26 3.01,-2.21 1.13,-0.26 2.49,-1.94 5.79,-3.3 6.64,-2.92 4.42,-3.43 0.45,-1.11 0.02,-2.65 1.69,-3.71 3.82,-2.08 2.04,-0.09 4.08,2.46 0.54,2.48 1.69,2.04 3.25,2.42 5.7,1.74 2.4,1.54 1.1,-0.13 3.83,1.08 2.21,-0.08 2.829999,-1.8 1.31,0.78 0.16,1.3 -2.34,3.16 -3.159999,2.09 -0.57,0.59 -0.35,1.6 -2.08,1.55 -1.03,4.5 0.81,1.58 1.32,5.29 1.66,1.91 2.999999,7.11 1.97,2.63 0.79,2.77 0.09,2.1 1.22,3.44 2.95,4.24 3.46,2.25 0.03,0.8 0.78,0.66 0.39,2.77 1.9,4.81 0.71,0.94 1.45,0.07 0.49,0.66 0,0 0.53,3.2 -0.31,1.28 -0.99,1.34 -0.25,-0.38 -2.29,0.76 -1.83,1.51 -0.28,-0.39 -0.98,1.39 -2.05,1.16 -0.65,1.43 -2.13,0.93 -3.59,-5.56 -3.009999,-1.84 -2.81,3.32 -1.06,0.57 -0.13,2.3 -0.78,0.99 -2.32,0.75 -4.3,-1.34 -0.6,0.28 -0.87,9.27 -0.78,1.76 -1.15,1.09 0.14,0.88 0.27,0.93 3.11,2.33 3.05,4.88 0.87,0.49 -1.67,8.72 -0.43,5.29 -2.34,9.84 0,0 -5.89,0.88 -1.51,1.37 -3.18,1.24 -3.04,-0.13 -2.7,0.58 -6.09,0.25 -0.37,-0.28 0.33,-1.13 3.97,-4.01 -0.41,-2.87 -1.1,-2.7 0.1,-2.22 -0.64,-1.1 -2.98,-1.22 -0.41,-0.71 -0.33,-5.66 -1.17,-1.89 -6.2,-0.22 -2.47,0.6 -1.13,1.11 -1.02,0.26 -1.59,-1.13 -1.75,-4.34 -2.6,-0.29 -1.62,1.48 -1.14,4.24 -2.78,3.97 -1.74,0.49 -4.05,-0.28 -2.34,-1.13 -3.01,-2.36 -3.2,-4.51 -1.02,-3.04 -3.05,-2.47 -2.12,-2.51 -0.52,-3.66 0.51,-0.57 0.41,0.24 1.74,-5.98 0.16,-3.09 -0.54,-1.75 -0.88,-0.61 -1.37,0 -0.47,0.45 -0.57,1.25 -0.94,5.56 -0.84,-0.13 -1.31,-2.17 -0.56,-2.36 -0.15,-6.48 -0.41,-1.43 -1.24,-1.79 -1.9,-0.93 -3.49,0.21 -5.97000003,4.29 0,0 1.07000003,-2.08 0.73,-4.3 1.33,-4.15 -0.3,-1.12 0.37,-2.7 1.13,-2.26 0.36,-2.89 -2.44,-3.06 -1.17,-3.99 0.08,-2.02 1.05,-1.87 -0.44,-2.05 0.48,-0.7 1.25,-0.3 1.37,-2.88 -0.43,-0.44 0.73,-0.97 0.01,-1.07 z"/><path d="m 379.00165,223.49874 1.53,-0.49 3.18,0.08 2.78,0.88 2.61,4.16 0.78,4.8 -0.04,12.38 10.97,-2.19 1.06,0.21 1.8,1.92 0.97,3.13 0.26,5.94 -0.23,1.17 -2.38,4.47 -0.09,1.69 0.6,0.85 3.92,1.42 0.79,0.71 0.9,1.16 1.65,4.07 1.56,1.34 1.51,0.53 4.8,0.27 5.47,1.48 10.04,-0.59 4.39,-1.41 2.89,-5.21 4.76,-1.3 0.5,-1.67 -0.27,-1.74 -3.17,-4.06 0.3,-1.44 3.03,-1.78 7.6,3.95 2.57,0.51 9.26,4.93 11.07,4.74 6.18,4.04 6.36,3.43 0,0 1.56,3.94 0.21,2.15 -0.51,4.08 0.76,5.96 2.3,3.86 1.05,6.02 -0.55,1.33 0.3,2.25 0.43,0 0.21,5.54 -1.78,3.08 -12.18,5.86 -1.9,-0.11 -9.52,2.1 -2.49,1.44 -2.06,4.19 -4.74,5.72 -7.11,3.76 -7.68,7.65 -2.43,1.19 -4.41,1.01 -4.11,0.54 -3.85,-0.25 0,0 -1.46,-2.68 -2.52,-2.07 -10.36,-4.33 -9.76,2.79 -8.19,0.15 -3.66,-1.3 -5.15,-2.71 -1.44,-2.07 0.3,-5.41 -0.32,-1.24 -2.09,-2.43 -0.64,-1.72 0.32,-2.25 1.55,-1.36 1.55,-2.86 1.46,-1.05 1.41,-0.2 2.11,-1.98 2.7,-4.01 0.79,-2.93 -2.01,-2.21 -1.04,-0.56 -2.77,1.35 -3.7,0 -5.32,-0.56 -2.16,-0.98 -1.93,-3.41 -0.63,-4.48 -2.08,-0.85 -2.42,-0.11 -1.69,-1.65 0,0 1.67,-3.94 -0.12,-3.41 -1,-2.09 -1.71,-1.21 -2.57,-3.08 -3.26,-5.28 -0.1,-1.16 1.05,-1.4 -0.21,-4.74 1.76,-1.28 0.4,-3.08 1.91,-1.55 0.42,-1.07 -0.53,-2.1 0.7,-7.81 -0.18,-1.97 0.34,-1.1 2.39,-1.97 -0.75,-3.52 -1.36,-2.82 0.22,-2.71 2.13,-4.97 1.9,-1.4 2.19,-0.73 1.32,-1.56 0.55,-1.43 0.21,-2.9 z"/><path d="m 277.72165,584.56874 -1.46,1.39 0.02,0.77 -0.62,-0.24 0.22,-1.42 1.44,-0.82 0.4,0.32 z m -3.14,-1.84 -1.72,-0.98 -0.55,0.15 -0.55,0.15 -0.21,-0.69 0.86,-0.79 -0.31,-0.67 0.31,-0.65 -0.07,-1.05 -0.57,-0.81 -0.91,-0.17 -0.22,0.16 -0.71,-1.7 -0.27,-0.17 0.14,-0.46 -0.86,-0.86 -0.27,0.36 -0.96,0.15 -0.19,0.82 0.57,1.03 0.5,1.05 0.41,2.04 -0.48,-0.23 -0.45,0.63 1.07,3.48 -0.14,1.27 1.17,4.04 -0.24,0.22 0.77,0.46 2.06,-0.43 0.4,-0.45 0.13,-0.58 1.75,0.49 0.03,-2.23 0.67,-1.56 -1.16,-2.02 z m -3.8,-10.26 0.41,0.46 2.18,0.09 0.19,-0.91 -0.41,-0.31 -1.69,0.3 -0.68,0.37 z m 1.27,-2.46 0.36,1.13 0.52,0.19 -0.29,-1.9 -0.59,0.58 z m 7.2,9.74 -1.44,-2.86 -1,-0.7 -1.63,-0.81 -0.27,-0.12 -0.84,0.65 0.65,0.09 1.31,1.13 0.14,0.21 -0.23,0.46 0.52,0.93 0.12,1.92 1.29,1.2 0.91,0.17 0.67,-1.41 -0.2,-0.86 z m 5.92,6.12 -2.08,-2.62 -1.31,1.63 0.79,0.79 0.81,-0.24 0.38,0.91 0.76,0 0.22,0.62 1.17,-0.5 1.08,1.08 1.86,-1.49 -0.62,-0.55 -3.06,0.37 z m -19.91,-6.61 -1.12,0.53 -0.28,1.32 1.14,0.4 1.44,1.08 1.03,2.28 -0.29,-3.36 -0.36,-0.15 0.26,-1.49 -1.82,-0.61 z m 18.13,2.56 -2.37,-1.62 -1.55,-2.35 -0.03,-0.27 -0.48,-1.7 -0.48,0.43 -0.4,-0.36 0.43,-0.67 -0.03,-1.49 -0.12,-0.07 -0.57,1.85 -2.25,-0.7 -0.53,-0.1 -0.88,-1.08 -0.07,-1.52 -0.36,-0.29 -0.07,-0.46 -0.26,-0.17 -0.15,-0.65 0.5,-0.79 -0.98,-1.22 -0.81,0.53 -0.34,0.89 0.65,1.54 -2.06,0.77 -0.41,0.36 -0.93,0.38 -0.52,0.05 -1,0.77 -0.46,0.62 -0.09,-1.51 -0.58,0.74 -0.22,0.51 1,1.65 0.55,2.45 -1.31,0.45 -0.53,0.21 -1.38,-1.61 -0.71,-1.9 -1.45,-2.41 -1.5,-0.51 0.56,-1.55 -0.68,-2.22 0.98,-0.81 0.35,-0.48 -0.53,-0.67 -1.81,-0.24 -1.81,-1.11 -0.28,1.59 -0.89,0.57 -0.33,-0.77 -1.27,-0.14 -0.34,-0.34 -0.64,0.19 -0.77,0.03 -0.62,-0.87 -0.19,-0.14 -0.55,0.41 0.19,0.99 -0.14,0.33 0.46,0.31 1.27,1.27 -0.12,1.53 0.98,4.64 3.22,3.31 0.02,1.18 -1.81,1.46 -0.1,0.58 1.82,6.56 0.55,3.32 2.41,2.48 -0.29,0.33 -7.24,0.69 -2.24,-0.75 -0.09,-2.71 -0.24,-2.54 0.14,-0.46 -0.03,-0.17 -0.46,-2.71 -0.19,-0.75 1.94,-3.67 -0.19,-2.67 -0.67,0.15 -0.68,0.1 -3.96,-2.6 -1.2,-4.38 -1.38,-1.87 -1.99,-0.02 -6.54,2.54 -1.04,-0.26 -0.35,-1.94 0.42,-1.46 -3.31,-1.44 -0.5,-0.83 0.07,-4.34 1.9,-2.67 0.76,-2.05 0.03,-1.27 -1.29,0.16 -0.84,-0.78 1.33,-4.44 4.49,-7.84 2.77,0.17 0.55,-0.5 0.75,-2.49 1.54,-0.79 -0.23,-1.81 1.58,-1.07 0.95,-1.48 -0.03,-1.94 -0.63,-1.54 -0.76,-0.58 -1.92,-0.83 -2.94,0.49 -1.04,-0.28 -0.57,-1.04 0.21,-0.44 3.52,-1.81 0.19,-5.3 0.7,-1.48 2.05,-1.42 0.89,-1.75 0.82,-3.18 -1.09,-3.54 0.23,-0.35 1.11,1.28 2.4,0.21 -2.75,13.08 1.51,0.44 3.47,-0.67 2.12,0.78 0.44,1.66 -0.52,4.62 -1.09,2.76 0.26,1.37 1.84,1.3 1.72,3.41 2.16,1.65 2.14,0.41 6.72,-0.14 4.7,1.12 4.15,-1.07 2.13,-0.03 4.51,1.13 2.57,-0.95 0.55,0.05 0.66,1.72 0.06,2.78 -2.4,4.19 -3.41,4.33 -1.37,3.71 -0.16,1.09 0.6,1.11 1.45,1.41 1.8,0.27 3.13,-0.59 1.11,-0.64 2.79,-0.12 3.28,1.22 1.81,-0.42 2.94,1.4 2.35,1.79 1.95,3.49 0.63,2.3 -0.96,4.27 0.58,4.55 -0.51,0.32 -0.04,0.64 0.61,1.17 -1.22,0.77 -0.84,-0.72 -0.17,-0.98 -1.22,-0.27 -0.55,-0.26 -0.26,0.46 -1.39,1.18 -0.58,-0.24 -0.26,-0.36 -0.38,-0.02 -0.71,0.39 -1.5,-2.36 -1.27,0.96 -0.93,-0.36 -1.6,-0.5 -0.65,-1.03 -0.67,0.19 -0.74,-0.86 -0.62,0.51 -0.19,0.79 -0.89,0.33 0.34,1.08 0.27,1.03 0.24,0.6 0.78,0.6 0.77,-0.24 0.57,0.08 0.86,-0.31 -0.17,1.75 -1.77,0.17 -1.44,0.53 -0.74,-1.2 -0.1,-0.33 -1.05,-1.17 -0.15,-0.94 0.11,-0.22 z m 21.52,4.31 -0.69,-0.39 -0.43,-0.03 -0.88,-0.36 -0.02,-0.02 -0.4,-0.36 -0.42,0.46 -0.32,-0.13 0.35,-0.54 -0.88,-1.49 -0.9,0.53 -1.04,-0.9 -0.36,-0.34 -0.17,-0.51 -1.39,0.01 -0.26,0.28 -1.23,0.87 -1.33,-0.05 -0.46,0.04 -0.43,-0.23 -0.63,-0.63 -0.53,-0.31 -0.09,-0.81 -1.24,0.34 -1.03,0.02 0.02,-0.42 -1.25,-0.34 -0.91,-0.46 -1.34,-0.09 -0.48,0.24 -0.23,0.58 -0.02,0.79 1.72,0 0.09,0.08 1.17,1.07 0.23,0.67 0.36,1.37 0.84,0.31 0.16,-0.4 0.34,0.28 1.07,0.03 0.06,0.22 -1.84,0.74 -0.43,0.15 -0.69,2.4 5.47,0.77 4.18,-0.92 5.93,-0.14 -0.19,-1.22 0.52,-1.16 z m -48.68,-18.07 0.79,-0.17 0.92,-0.79 0.08,-1.12 1.29,0.9 1.6,0.63 -0.96,1.17 0.43,1.85 0.27,0.32 -0.03,0.58 -0.6,0.94 0.22,0.64 1.01,0.31 1.26,1.35 2.07,4.36 -0.93,0.61 -0.42,0.84 0.15,0.91 3.15,1.85 0.6,2.9 0.88,1.32 -0.12,1.39 0.48,1.61 1.48,1.13 -1.12,1.39 -0.96,0.36 -0.86,-0.5 -0.6,0.41 -6.38,-1.39 -0.81,-2.54 0.53,-0.62 -0.6,0.02 -1.36,-3.89 -0.81,-1.9 0.1,-2.06 1.63,-1.56 -0.17,-1.35 -1.81,-1.66 -1.69,-1.15 -0.76,-4.06 -0.29,-0.58 0.02,-1.82 -0.77,-1.08 1.24,-0.74 0.88,0.63 0.67,0 0.3,0.56 z"/><path d="m 178.43165,0.2287449 12.88,5.68 20.53,7.2500001 4,2.35 4.64,-1.49 3.65,-0.02 8.54,4.12 15.88,15.56 5.98,10.42 0,0 -3.03,2.6 -7.1,4 -9.51,-1.28 -1.9,-0.66 -1.7,-2.05 -2.27,-0.68 -4.97,-0.19 -0.59,5.48 -0.73,1.89 -0.5,0.22 -2.7,-1.44 -2.79,0 -4.85,1.56 -2.11,1.82 -0.11,0.7 0.78,5.14 0.07,8.44 -1.35,1 -4.04,1.64 -10.02,0.79 -6.09,0.95 -5.83,8.58 -1.88,1.87 -3.07,1.91 0.06,2.88 1.43,4.64 0.65,4.25 -0.74,3.029995 -2.46,1.7 -6.11,0.53 -1.28,-0.29 -4.8,0.64 -2.64,-0.31 -4.47,0.33 -9.33,-1.67 -0.92,0.6 -0.93,4.51 0.1,18.21 -0.66,13.78 0,0 -1.62,0.97 -0.94,-0.07 -0.77,-1.75 -2.04,0.72 -1.89,-0.86 -1.69,0.12 -12,5.45 -2.4,3 -1.71,1.35 -2.78,-0.29 -0.76,-0.51 -2.55,-3.65 1.16,-4.77 2.61,-5.63 2.12,-9.79 -0.79,-13.05 0.14,-9.94 1.01,-3.779995 1.28,-1.48 3.95,-1.18 2.68,-0.02 3.17,2.04 1.02,-0.04 0.64,-1.56 0.24,-8.02 -1.68,-5.52 -0.04,-2.04 1.3,-6.06 0.18,-3.32 -1.8,-4.28 -1.86,-2.15 0.42,-3.7 1.42,-2.98 -0.09,-2.4 1.62,-3.93 -0.4,-1.25 -1.08,-0.88 -1.16,0.31 -2.49,3.69 -0.63,0.56 -1.82,0.43 -3.06,-0.68 -2.95,-2.07 -9.56,-3.12 -1.06,-1.1 -3.19,-1.82 -1.65,-2.12 -0.76,-0.31 -4.629999,1.58 -1.86,-0.74 -6.62,0.14 0,0 0.09,-16.44 4.14,-0.02 16.559999,-14.58 25.12,-5.0100001 2.41,2.14 5.71,0.48 6.45,-0.72 4.85,0.56 5.33,-0.16 5.25,-6.26"/><path d="m 488.91165,275.87874 4.59,-2.65 5.85,0.78 10.59,-4.85 6.44,1.09 3.99,0.03 0,0 3.57,0.71 5.9,-0.6 12.46,0.02 6.37,-0.47 0,0 5.45,10.18 1.46,1.92 4.65,1.08 2.08,1.29 5.26,9.82 -0.46,2.17 0.34,3.84 2.66,2.94 4.14,1.47 2.02,3.84 0.26,1.81 -1,3.62 -5.99,11.44 0.38,5.78 -0.44,2.08 -6.12,5.22 -8.63,11.52 -5.08,5.48 -3.8,3.22 -4.14,4.78 -0.82,1.58 2.52,6.73 2.91,4.7 2.71,2.45 2.72,-1.99 2.83,-4.01 1.64,-0.38 1.42,0.43 1.52,1.12 2.5,3.15 4.32,3.84 2.15,2.6 1.04,2.02 -0.58,5.49 0.74,1.73 0.38,3.54 1.94,4.62 -0.05,1.56 1.22,0.88 0,0 -4.94,5.48 -1.09,1.94 -0.89,2.92 0.38,5.92 0.92,3.32 1.33,2.12 -0.18,1.29 -0.98,0.73 -4.04,-0.35 -0.68,0.46 -2.06,0.06 -0.18,1.64 -1.72,0.75 -1.54,1.93 -1.91,0.43 -1.09,4.21 -2.12,0.65 -1.37,2.72 0.06,0.5 0.94,-0.05 0.46,0.44 0.09,1.77 0.88,0.11 0.19,0.89 -0.99,0.43 -0.62,1.15 0.94,1.52 -0.08,1.04 -1.92,1.11 -0.22,3.22 -1.46,1.44 -0.57,1.91 -1.81,0.78 -1.77,-0.83 -0.6,0.54 -1.24,0.15 -0.46,0.64 0.46,0.88 -0.18,1.73 -0.44,0.5 -3.75,0.68 -0.42,0.22 -0.2,1.37 -1.37,-0.18 -3.03,-2.03 -2.25,1.01 -0.67,-0.7 -3.01,-0.66 -1.42,-1.22 -0.58,0.05 -1.22,1.41 -2.03,-0.08 0.24,-8.73 -2.03,-2.16 -2.24,-0.11 -2.36,2.14 -2.84,-0.48 -1.86,-0.85 -1.43,-3.38 -1.18,-2.19 -1.22,-0.81 -1.17,-0.07 -1.31,-2.11 -0.12,-0.73 1.66,-4.79 -2.66,-1.84 -1.49,-0.2 -0.6,0.74 -1.69,-2.15 -1.03,-0.08 -1.5,-1.61 -0.77,-0.07 -0.36,-1.52 -1.25,-0.63 -0.4,0.46 -1.47,-0.36 -1.85,-1.58 0.52,-1.93 -0.4,-2.09 -1.65,-1.31 -0.76,4.76 0.08,2.89 -1.39,6.02 -0.88,1 -1.67,0.57 -0.34,0.87 -0.64,0.11 -0.94,-0.97 -15.69,1.52 -2.64,-3.08 0.62,-1.75 -0.85,-2.06 -0.19,-1.18 0.07,-0.81 -0.89,-0.32 -8.2,7.4 -0.64,1.12 -2.44,1.72 -1.12,1.84 -4.62,4.63 -1.34,-0.72 -2.2,-0.1 -1.6,-0.22 -0.8,-0.61 -0.9,2.13 0.3,0.79 -0.76,0.97 -0.38,1.8 0.36,2.03 -0.28,1.07 -0.6,0.37 -1.02,2.82 -1.35,5.37 -0.5,0.39 -0.68,-0.34 -1.32,0.37 -1.03,-1.32 -0.44,0.46 0,0 1.9,-8.19 0.03,-8.76 0.33,-1.08 -0.61,-0.73 2.11,-11.5 3.31,-6.16 3.44,-3.25 3.09,-1.94 0.92,-1.43 -0.29,-5.92 2.38,-5.89 0.59,-3.23 -0.56,-1.78 0.26,-1.04 -1.17,-1.36 0.14,-0.65 -8.37,-7.57 -4.44,-5.65 -5.14,-4.9 -7.48,-1.77 -8.18,-0.48 -7.47,0.95 -6.12,2.63 -1.9,-0.57 3.79,-5.97 0,0 1.21,-1.39 11.23,-7.21 0.11,-1.19 -1,-2.68 0.54,-0.65 -0.35,-2.88 -2.03,-2.51 -1.71,-1.36 0.73,-2.86 1.33,-2.14 1.28,-0.86 1.86,0 1.73,0.9 1,1.07 1.52,-0.23 0.33,0.41 4.51,0.95 2.74,-0.82 2.58,-3.68 0,0 3.85,0.25 4.11,-0.54 4.41,-1.01 2.43,-1.19 7.68,-7.65 7.11,-3.76 4.74,-5.72 2.06,-4.19 2.49,-1.44 9.52,-2.1 1.9,0.11 12.18,-5.86 1.78,-3.08 -0.21,-5.54 -0.43,0 -0.3,-2.25 0.55,-1.33 -1.05,-6.02 -2.3,-3.86 -0.76,-5.96 0.51,-4.08 -0.21,-2.15 z"/><path d="m 526.42165,32.448745 12.45,0.19 9.56,1.2 10.76,4.18 11.69,2.55 2.73,1.51 6.09,5.17 4.78,3 1.58,0.14 0.3,-0.82 1,-0.28 1.65,0.65 0.62,-0.52 -0.55,-1.18 1.49,0.16 1.7,0.94 1.66,-0.42 0.83,0.71 0.63,1.07 1.04,-0.62 2.85,0.61 0.74,0.5 0.93,0.12 0.99,-0.01 0,0 -0.08,4.21 -1.49,8.02 1.23,3.85 1.45,1.82 4.8,3.84 0.48,3.74 -1.84,4.21 -2.37,3.08 -7.06,6.31 -0.55,2.2 1.72,3.83 -0.05,5.789995 -2.54,16.29 -0.13,3.5 1.69,7.44 -4.72,9.14 0.15,1.94 0.64,0.36 4.91,-0.21 3.13,3.75 0.84,3.33 -0.99,2.11 -4.54,4.43 -3.3,5.9 -2.89,3.35 -0.9,2.86 0.04,2.97 0.76,4.15 -0.24,2.94 -2.09,3.08 -6.11,3.65 -11.21,3.02 -2.66,1.92 -1.72,2.83 -0.61,2.77 0.28,8.39 -3.41,4.53 -3.04,0.69 0,0 -6.78,0.01 -0.3,-0.51 -0.77,-6.45 1.2,-11.85 -0.67,-4.87 -3.68,-3.38 -1.58,1.02 1,-1.54 -3.42,-3.58 -4.75,-6.4 -8.49,-6.26 -2.18,-1.29 -2.98,-1.01 -4.04,-0.17 -4.17,1.51 -0.91,0.88 0,0 -3.04,-0.37 -1.63,-1.53 0.99,-6.78 1.05,-2.72 0.23,-4.92 -8.35,-20.91 -0.2,-3.87 -0.95,-2.71 -0.33,-2.7 -0.21,-6.74 -3.16,-4.66 0.19,-1.81 -0.77,-7.079995 -1.14,-2.93 -7.74,-6.19 0,0 -0.87,-2.9 -1.76,-11.53 -2.21,-3.4 -1.85,-0.88 -2.03,0.61 -4.99,-2.22 -5.86,1.86 -1.12,0.72 -1.46,-2.53 -0.69,-4.35 -2.13,-4.78 -2.21,-1.25 -6.33,1.96 -2.82,1.37 -3.16,0.63 -5.32,2.59 -2.1,3.99 -3.14,1.8 -6,-0.73 -1.79,-1.18 0,0 7.38,-7.5 3.25,-4.6 4.08,-3.51 5.19,-5.85 3.98,-2.54 9.05,-4.06 16.06,-0.94 12.55,-4.7 19.58,-1.07 z"/><path d="m 258.59165,50.268745 5.45,6.52 5.08,-0.11 3.34,-0.61 0,0 -1.44,10.82 0.99,6.17 -0.07,6.05 1,5.17 0.39,4.75 1.31,3.21 -0.4,3.57 2.5,5.199995 0.69,3.05 -0.13,1.68 0.95,2.47 -1.09,5.16 -1.82,3.63 1.26,1.21 2.53,1.16 2.68,2.29 1.16,1.43 0.5,1.95 -1.89,1.62 -3.34,-0.81 -0.55,3.2 -4.88,3.97 -1.28,-0.87 -6.61,0.13 -1.5,0.84 -0.65,4 -1.56,4.14 -0.45,3.76 0.16,1.07 1.91,1.9 0.9,3.69 -1.25,6.1 -0.02,2.33 0,0 -1.01,-0.03 -2.34,2.38 -2.75,1.77 -0.85,1.14 -1.71,3.41 -0.64,3.55 -1.51,3.23 -3.04,3.1 -2.33,1.51 -4.71,0.62 -7.94,-0.57 -5.64,0.95 -5.27,4.71 -2.86,4.16 -1.28,0.76 -1.68,0.12 0,0 0.07,-0.84 -1.59,-4.09 -3.8,-6.64 -3.32,-4.4 0,0 -0.21,-5.48 -1.38,-7.58 -1.93,-3.01 -5.38,-2.71 0,-1.2 2.05,-6.49 0.01,-2.47 -1.41,-2.15 -4.35,-1.77 -4.85,-0.62 -1.22,0.81 -2.49,0.59 -3.79,-0.5 -5.47,0.76 -3.65,-2.41 -2.87,-0.11 -1.69,-3.3 -1.08,-0.57 -3.61,0.65 -2.09,-0.31 -0.91,-0.64 -0.79,0.15 -1.06,0.62 -0.82,2.32 -6.34,1.46 -4.11,-2.25 -1.82,0 -0.86,0.48 0,0 0.66,-13.78 -0.1,-18.21 0.93,-4.51 0.92,-0.6 9.33,1.67 4.47,-0.33 2.64,0.31 4.8,-0.64 1.28,0.29 6.11,-0.53 2.46,-1.7 0.74,-3.029995 -0.65,-4.25 -1.43,-4.64 -0.06,-2.88 3.07,-1.91 1.88,-1.87 5.83,-8.58 6.09,-0.95 10.02,-0.79 4.04,-1.64 1.35,-1 -0.07,-8.44 -0.78,-5.14 0.11,-0.7 2.11,-1.82 4.85,-1.56 2.79,0 2.7,1.44 0.5,-0.22 0.73,-1.89 0.59,-5.48 4.97,0.19 2.27,0.68 1.7,2.05 1.9,0.66 9.51,1.28 7.1,-4 3.03,-2.6 0,0 z"/><path d="m 208.35165,395.48874 0.77,0.64 1.75,-0.37 0.7,0.36 0.28,0.68 -0.38,0.89 0.46,0.65 2.18,-0.25 0.27,0.8 -0.96,1.85 -0.23,1.93 0.28,1.05 1.08,0.78 2.13,0.53 5.94,-2.93 1.56,2.1 0.65,-0.07 1.26,1.41 0.55,-0.06 1.96,2.23 2.26,-0.19 0.74,-0.51 2.56,0.15 1.06,2.01 0.07,1.22 0.85,0.61 0.48,1.74 0.74,0.56 -0.24,0.51 0.66,1.63 3.75,-0.84 0.43,0.38 1.46,-0.99 1.87,-0.41 1.75,1.41 0.55,2.12 1.45,1.08 0.79,2.01 0.15,3.41 -0.31,1.92 -1.62,3.94 0.06,4.16 -1.91,4.82 -2.16,3.55 1.28,2.15 -0.93,5.52 0.89,2.6 1.41,2.01 1.03,6.03 0,0 0.07,0.29 0,0 -1.88,2.03 -4.09,-0.38 -3.73,0.81 -8.19,5.11 -7.35,3.1 -4.03,4.53 -0.65,0.04 -2.58,-3.94 -1.01,-0.41 -1.66,-0.32 -1.79,1.59 -0.89,2.02 -0.15,2.37 0.4,0.75 1.46,0.81 0.54,4.82 2.03,3.58 1.96,2.42 1.88,1.46 2.23,0.81 0.28,1.74 -0.69,3.24 -1.55,1.91 -1.62,1.66 -3.08,2.03 -2.3,3.07 -2.77,1.99 -1.81,0.6 -5.24,1.04 -2.13,-0.57 0.7,-1.8 -1.6,-1.61 2.03,-4.03 -0.47,-0.83 -3.9,-2.35 -2,-2.83 -4.68,-2.62 -3.16,-1.25 -1.64,-1.34 -5.12,1.85 -1.85,2.38 -1.77,-0.4 -2.27,-1.98 -1.38,-0.29 -3.17,0.67 -2.97,-0.72 -0.99,0.31 -0.64,0.3 -0.06,1.03 0.89,1.57 -0.52,1.06 -4.09,3.23 -1.66,0.07 -0.05,-2.47 -0.66,-2.55 0.71,-2.93 -0.15,-1.43 -1.66,-1.67 -5.43,-2.79 0,0 0.39,-1.16 -1.23,-2.26 -1.33,-1.04 -1.56,-0.09 -1.65,-2.94 -1.94,-1.36 -0.7,-0.06 -0.44,-0.91 0.25,-0.59 -0.28,0.44 0.8,-0.7 0.96,-3.63 0.58,-0.61 2.95,-0.87 0.84,-3.74 1.74,-1.71 0.84,-1.96 0.35,-1.72 -0.57,-1.45 -1.4,-2.28 -1.23,-0.64 0,-2.84 0.81,-0.98 -0.1,-2.22 0.49,-0.96 1.75,-1.62 0.45,-1.03 1.73,-0.8 0.79,-2.27 0.96,-0.69 0.09,-1.95 0.45,-0.78 2.2,-1.01 2.13,0.4 2.28,-0.38 1.68,0.36 6.64,0.11 3.29,-0.38 1.64,0.34 1.74,2.08 -2.01,2.26 2.1,5.46 0.74,-0.03 3.77,-3.16 1.34,0.12 1.19,1.48 0.81,0.35 2.68,-1.02 1.51,-3.39 0.95,-4.96 0.25,-0.25 1.19,0.51 0.01,-1.63 0.88,-0.52 -0.15,-0.81 -1.18,-1.28 0.61,-4.64 1.24,-1.66 1.52,-0.73 0.37,-0.85 -0.32,-0.84 3.23,-6.89 -0.15,-1.39 0.47,-1.04 1.76,-1.83 2.15,-1.05 1.43,-3.54 -0.43,-0.28 -0.77,-2.48 0.87,-2.89 -2.01,-0.82 -0.4,-0.84 0.18,-1.39 1.41,-1.72 1.56,0.14 0.89,-0.6 z"/><path fill="#7c1d30" stroke="#550c1b" stroke-width="2.3" d="m 262.67165,444.90874 2.73,-5.01 0.91,0.25 0.18,2.28 0.74,0.05 1.33,2.01 0.69,0.34 1.24,-0.33 4.97,-5.39 5.98,-3.86 6.18,-7.42 2.44,-0.91 2.14,-2.1 3.31,-0.76 2.44,0.75 1.11,1.62 0,0 -0.13,0.53 2.74,6.51 2.89,3.35 3.58,2.76 2.92,1.52 2.1,-0.73 2.21,-2.11 2.81,0.35 1.52,1.15 1.42,2.14 0.9,5.62 -2.28,6.42 0,0 -1.79,0.36 -6.45,-0.55 1.48,4.9 0.38,3.29 0.65,1.15 -0.01,5.82 -2.74,6.11 -0.02,1.23 1.08,1.07 0.62,2.55 0.99,6.64 -0.8,1.73 -2.67,2.73 0.15,2.64 0.8,2.92 -0.65,1.44 -0.73,-0.07 -2.11,-2.51 -0.77,-0.09 -1.99,-1.7 -3.63,1.01 0,0 -0.33,-1.46 -2.05,-1.34 -2.71,-0.27 -4.83,0.89 -0.6,-0.77 0,0 -0.83,-0.17 0.04,-0.54 -1.12,-0.74 -1.08,-0.09 -1.66,0.96 -2.39,-1.4 -0.76,-0.98 -0.18,-1.51 -1.88,-3.79 0.35,-2.15 -1.33,-0.63 -0.59,-2.58 -0.61,-0.13 -1.89,1.13 -0.72,-0.74 0.5,-1.62 -0.41,-1.37 0.82,-0.29 0.3,-0.96 -1.31,-1.85 -1.34,-3.64 -1.42,-1.8 -3.85,-1.16 -0.39,-0.54 0.43,-2.35 0.62,-0.83 -0.24,-0.96 1.85,-2.48 1.69,-1.14 0.75,-1.08 1.25,-3.45 -0.36,-0.79 -3.73,-1.7 -2.05,-0.08 -2.44,-1.41 -3.83,0.13 -0.09,-3.62 z"/><path d="m 287.74165,288.29874 6.12,-0.63 3.2,0.32 1.52,0.85 1.13,-0.85 1.81,-3.04 1.06,-0.54 1.07,0.43 1.47,3.11 0.94,0.31 1.18,-0.79 0,0 -0.07,2.44 -0.42,0.62 -1.03,0.07 -0.53,0.61 -2.11,6.52 -0.08,5.62 0.51,2.19 -0.55,7 -1.98,5.27 -1.52,7.95 -0.79,0.36 -1.08,3.4 -1.04,1.64 -3.78,4.62 -6.96,3.64 -4.63,1.06 -2.91,1.2 -11.13,1.75 0,0 -1.4,0.46 -7.46,-0.15 0,0 -1.83,0.21 -1.42,-0.47 -1.95,-4.91 0.46,-1.37 -0.75,-30.21 0.36,-13.66 0.34,-0.38 2.68,-0.33 11.03,-0.47 1.76,0.63 9.19,8.1 0.94,-0.24 z"/><path d="m 3.411651,463.64874 1.25,0.4 3.41,-0.43 1.94,0.89 3.46,-2.44 0,-1.61 0.41,-0.11 3.55,0.53 13.71,-0.19 1.06,-1.01 0.77,-3.95 2.08,-1.65 0.09,-2.35 1.36,-2.51 1.85,0.25 3.41,1.43 1.2,0.8 0.81,1.43 4.57,-0.48 -0.51,-1.45 1.59,-1.06 37.58,0.39 1.07,0.21 0.54,0.9 -2.73,2.88 -0.23,0.94 0.73,1.24 0.04,1.46 2.19,1.09 3.22,-2.16 3.45,-0.41 1.06,1.48 0.12,0.95 -1.12,1.06 -2.8,1.31 -0.56,1.03 0.22,0.7 0.92,0.74 2.77,0.77 1.13,1.31 0.58,0.14 1.12,-0.58 5.269999,0.65 0.35,1.25 -0.36,2.36 0,0 -9.529999,-1.15 -2.19,-0.67 -12.02,-1.84 -8.59,-0.46 -9.91,0.94 -15.11,0.16 -0.57,0.31 -0.19,1.32 -0.53,-0.1 0.24,0.34 -5.42,-0.82 -6.02,0.01 -21.6,0.73 -9.49,1.1 -0.36,-3.11 z"/></g>
 <rect x="-34" y="-35" width="822" height="689" opacity=".09" filter="url(#grain)"/>
 <g transform="translate(744 37)" stroke="#643626" fill="none" stroke-width="1.6"><circle r="23"/><path d="M0 -26L8 8 0 3 -8 8Z" fill="#641529"/><path d="M0 3V24"/><text y="-32" text-anchor="middle" stroke="none" fill="#643626" font-family="Georgia,serif" font-size="21">N</text></g>
 <g fill="#683423" font-family="Georgia,serif"><text x="392" y="175" text-anchor="middle" letter-spacing="13" font-size="40">NIGERIA</text>
 <text x="70" y="603" font-size="23" letter-spacing="3" fill="#496567" font-style="italic">Gulf of Guinea</text></g>
 <g fill="none" stroke="#754329" stroke-width="2.5" stroke-linejoin="round">
 <path d="M48 462L48 497H66M198 448L152 360H126M286 306L336 269H356M304 443L369 404H406"/>
 <path d="M299 465L386 466H428M297 481L376 535H428" stroke="#680f24" stroke-width="3.4"/>
 </g>
 <g fill="#66351e"><circle cx="48" cy="462" r="4"/><circle cx="198" cy="448" r="4"/><circle cx="286" cy="306" r="4"/><circle cx="304" cy="443" r="4"/></g>
 <g fill="#541426" font-family="Georgia,serif" font-size="34" stroke="#fff6e5" stroke-width="7" stroke-linejoin="round" paint-order="stroke">
 <text x="2" y="533">Lagos State</text><text x="52" y="349">Edo State</text><text x="363" y="279">Abuja (FCT)</text><text x="414" y="415" font-size="37">Enugu State</text>
 </g>
 <circle cx="299" cy="465" r="6.5" fill="#ffe19a" stroke="#fff9ea" stroke-width="2"/>
 <circle cx="297" cy="481" r="7.5" fill="#fffdf1" stroke="#4b0011" stroke-width="3"/>
 <circle cx="297" cy="481" r="3.5" fill="#850d25"/>
 <g font-family="Georgia,serif" font-size="36">
 <rect x="425" y="438" width="244" height="56" rx="28" fill="#fffaec" stroke="#aa7432" stroke-width="2"/>
 <text x="547" y="477" text-anchor="middle" fill="#69162a">Enugu City</text>
 <rect x="425" y="505" width="244" height="107" rx="25" fill="#650d23" stroke="#c29b53" stroke-width="3"/>
 <text x="547" y="550" text-anchor="middle" fill="#fff7e7" font-size="44">Awgu</text>
 <text x="547" y="588" text-anchor="middle" fill="#ffdf9d" font-size="27">Owelli Court</text></g></svg>
 <figcaption>Owelli Court · Awgu, Enugu State</figcaption>
 <small>Map adapted from <a href="https://mapsvg.com/maps/nigeria" target="_blank" rel="noopener">MapSVG</a> via @svg-maps · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small>`;
}
const hotelDefaults = [
  [
    "The Andover Hotel",
    "23 Vosan Drive, adjacent to the NDLEA office, Enugu",
    "theandover.hotel",
  ],
  [
    "Hotel Oranto Enugu",
    "Plot 556, Akanu Ibiam International Airport, Emene, Enugu",
    "hotelorantoenugu",
  ],
  [
    "Ristop Luxury Hotel",
    "11 Nteje Street, New Haven, Enugu",
    "ristopluxuryhotel",
  ],
  [
    "Hotel Presidential by Amber",
    "80 Presidential Road, Independence Layout, Enugu",
    "hotelpresidentialbyamber",
  ],
  [
    "Topx Santorini Exclusive Hotel",
    "87 Nza Street, Independence Layout, Enugu",
    "topxsantoriniexclusivehotel",
  ],
].map(([name, address, instagram]) => ({ name, address, instagram }));
const airDefault =
  "If you’d prefer an Airbnb in Enugu, please contact me directly. I’d be happy to help you find a place and arrange your booking.\nWith love, Chidera";
const airContact = "+234 703 368 1006";
function stayField(parent, obj, key, label, check, type = "text") {
  const wrap = el("label", label, parent),
    input = el(type === "textarea" ? "textarea" : "input", "", wrap);
  if (type !== "textarea") input.type = type;
  input.value = obj[key] ?? "";
  input.autocapitalize = "none";
  const error = el("small", "", wrap);
  error.className = "warning";
  const validate = () => {
    error.textContent =
      check && input.value.trim() && !check(input.value)
        ? "Please check this entry. It will stay hidden until corrected."
        : "";
  };
  input.oninput = () => {
    obj[key] = input.value;
    validate();
    save();
  };
  validate();
}
const pickTypes = {
  food: "Restaurants",
  fun: "Activities",
  tailors: "Tailors",
  makeup: "Makeup Artists",
  hair: "Hairstylists",
};
function includeBeautyPicks() {
  if (data.beautyPicksAdded || preset) return;
  const picks = (data.picks ??= {});
  const artists = {
    makeup: [
      {
        name: "Isabel Makeover",
        link: "@isabelmakeover",
        note: "Bridal and event makeup in Enugu, across the South East and in Lagos. Available to travel.",
        phone: "07063685871",
        wa: "07063685871",
      },
      {
        name: "Noraniks",
        link: "@noraniks",
        note: "Bridal, event and photoshoot makeup, semi-permanent brows and lash extensions. Available to travel.",
        wa: "https://wa.me/message/GPRMJ5Z2NX4MC1",
      },
      {
        name: "Veth’s Glam",
        link: "@veths_glam",
        note: "Bridal, casual and event makeup. Send a message on Instagram to book.",
        address: "111 Goshen Estate Road, after Aston Villa, Enugu",
      },
      {
        name: "Juval Artistry",
        link: "@juval_artistry",
        note: "Bridal and luxury event makeup in Enugu. Available to travel.",
      },
      {
        name: "Sparkles Makeover",
        link: "@sparkles_makeoverr",
        note: "Studio walk-ins and home appointments in Enugu. Available to travel.",
      },
    ],
    hair: [
      {
        name: "Hair by Obi",
        link: "@hairbyobi",
        note: "Enugu hairstylist. Call or send a message on Instagram to book.",
        phone: "08160402781",
      },
    ],
  };
  for (const [key, items] of Object.entries(artists)) {
    const list = (picks[key] ??= []);
    for (const item of items) {
      if (
        list.some(
          (x) =>
            pickLink(x.link)?.toLowerCase() === pickLink(item.link) ||
            x.name?.trim().toLowerCase() === item.name.toLowerCase(),
        )
      )
        continue;
      const empty = list.find((x) => !Object.values(x).some(Boolean));
      if (empty) Object.assign(empty, item);
      else list.push(item);
    }
  }
  data.beautyPicksAdded = true;
}
function includeTailorPicks() {
  if (preset || data.enuguTailorPicksAdded) return;
  const picks = (data.picks ??= {});
  const tailors = (picks.tailors ??= []);
  const recommendations = [
    ...(!data.tailorPicksAdded
      ? [
          {
            name: "Dorhann By Hannah",
            link: "@dorhann_",
            wa: "+2349160005161",
            address: "Lagos",
            note: "Custom bridal and aso ebi outfits with worldwide shipping. Enquiries via WhatsApp only.",
          },
          {
            name: "Xtravikky Styling",
            link: "@xtravikky_styling",
            wa: "08144915708",
            address: "Enugu",
            note: "Bridal, aso ebi, ready-to-wear and custom dresses with worldwide delivery.",
          },
        ]
      : []),
    {
      name: "Oma Reels Apparel",
      link: "@omareels_apparel",
      wa: "https://wa.link/zxazqs",
      address: "6 Ezeani Close, New Haven, Enugu",
      note: "Bespoke bridal and evening wear with worldwide shipping.",
    },
    {
      name: "Altaé Atelier",
      link: "@altae_official",
      wa: "https://wa.me/message/MWOHPYZBEEK7A1",
      address: "Enugu",
      note: "Bridal wear, custom dresses and bespoke garments with worldwide shipping.",
    },
    {
      name: "La Divas Couture",
      link: "@ladivas.couture",
      wa: "+2349037533369",
      address: "Enugu",
      note: "Bridal styling, bespoke outfits and bulk aso ebi orders. Nationwide delivery. By appointment only.",
    },
  ];
  for (const recommendation of recommendations) {
    const hasMatch = tailors.some(
      (entry) =>
        pickLink(entry.link)?.toLowerCase() === pickLink(recommendation.link) ||
        entry.name?.trim().toLowerCase() === recommendation.name.toLowerCase(),
    );
    if (hasMatch) continue;
    const empty = tailors.find((entry) => !Object.values(entry).some(Boolean));
    if (empty) Object.assign(empty, recommendation);
    else tailors.push(recommendation);
  }
  data.tailorPicksAdded = true;
  data.enuguTailorPicksAdded = true;
}
function pickWhatsApp(raw) {
  const v = String(raw || "").trim();
  if (/^https:\/\/wa\.me\/message\/[A-Za-z0-9]+$/.test(v)) return v;
  if (/^https:\/\/wa\.link\/[A-Za-z0-9]+$/.test(v)) return v;
  const number = digitsOf(v);
  return number ? "https://wa.me/" + number : "";
}
function pickEditor() {
  const root = $("pickRows");
  root.replaceChildren();
  const groups = (data.picks ??= {});
  for (const [key, title] of Object.entries(pickTypes)) {
    const entries = (groups[key] ??= []);
    while (entries.length < 5) entries.push({});
    const group = el("details", "", root),
      head = el("summary", title, group),
      list = el("div", "", group);
    const count = () =>
      (head.textContent =
        title + " · " + entries.filter((x) => x.name?.trim()).length);
    function add(x, i) {
      const row = el("details", "", list),
        summary = el("summary", "", row);
      const update = () => {
        summary.textContent = x.name?.trim() || "Option " + (i + 1);
        count();
      };
      stayField(row, x, "name", "Name");
      row.querySelector("input").addEventListener("input", update);
      update();
      stayField(
        row,
        x,
        "note",
        "Your recommendation or price",
        null,
        "textarea",
      );
      stayField(row, x, "address", "Location or address");
      stayField(
        row,
        x,
        "link",
        "Instagram @username or https:// link",
        pickLink,
      );
      stayField(row, x, "phone", "Phone", digitsOf, "tel");
      stayField(row, x, "wa", "WhatsApp number or booking link", pickWhatsApp);
      el("button", "Clear entry", row).onclick = () => {
        if (!confirm("Clear this recommendation?")) return;
        for (const field of row.querySelectorAll("input,textarea")) {
          field.value = "";
          field.nextElementSibling.textContent = "";
        }
        for (const k of Object.keys(x)) delete x[k];
        update();
        row.open = false;
        save();
      };
      return row;
    }
    entries.forEach(add);
    el("button", "Add another option", group).onclick = () => {
      const x = {};
      entries.push(x);
      const row = add(x, entries.length - 1);
      row.open = true;
      save();
      row.querySelector("input").focus();
    };
  }
  $("previewPicks").onclick = () => {
    $("editor").close();
    go(6);
  };
}
function showPicks(box) {
  for (const [key, title] of Object.entries(pickTypes)) {
    const entries = (data.picks?.[key] || []).filter((x) => x.name?.trim());
    const group = el("details", "", box);
    group.className = "pickGroup";
    el("summary", title, group);
    if (!entries.length)
      el("p", "We’ll share our favourites here soon.", group);
    for (const x of entries) {
      const row = el("article", "", group);
      el("h3", x.name, row);
      if (x.note?.trim()) el("p", x.note, row);
      if (x.address?.trim()) el("p", x.address, row);
      function link(label, url) {
        const a = el("a", label, row);
        a.href = url;
        a.rel = "noopener noreferrer";
        if (url.startsWith("https:")) a.target = "_blank";
        a.setAttribute("aria-label", label + " · " + x.name);
      }
      const url = pickLink(x.link);
      if (url)
        link(url.includes("instagram.com/") ? "Instagram" : "Website", url);
      if (x.address?.trim())
        link(
          "Google Maps",
          "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(x.name + ", " + x.address + ", Nigeria"),
        );
      if (digitsOf(x.phone)) link("Call", "tel:+" + digitsOf(x.phone));
      if (pickWhatsApp(x.wa)) link("WhatsApp", pickWhatsApp(x.wa));
    }
  }
}
function hotelEditor() {
  const air = $("airFields");
  air.replaceChildren();
  data.airMessage ??= airDefault;
  data.airContact ??= airContact;
  stayField(air, data, "airMessage", "Message for guests", null, "textarea");
  stayField(air, data, "airContact", "Your direct contact", contactLink);

  const hotels = (data.hotels ??= structuredClone(hotelDefaults));
  if (!data.stayOrderUpdated) {
    const i = hotels.findIndex((h) => h.instagram === "theandover.hotel");
    if (i > 0) hotels.unshift(...hotels.splice(i, 1));
    data.stayOrderUpdated = true;
  }
  const holder = $("hotelRows");
  holder.replaceChildren();
  hotels.forEach((h, n) => {
    const row = el("article", "", holder);
    field(row, "name", "Hotel name", h);
    field(row, "address", "Address", h);
    field(row, "instagram", "Instagram username", h);
    stayField(row, h, "phone", "Hotel phone number", digitsOf, "tel");
    stayField(row, h, "whatsapp", "Hotel WhatsApp number", digitsOf, "tel");
    stayField(row, h, "rate", "Starting price per night (₦)", rateOf);
    const action = (label, fn) =>
      (el("button", label, row).onclick = () => {
        fn();
        save();
        hotelEditor();
      });
    if (n)
      action("Move up", () => hotels.splice(n - 1, 0, ...hotels.splice(n, 1)));
    if (n < hotels.length - 1)
      action("Move down", () =>
        hotels.splice(n + 1, 0, ...hotels.splice(n, 1)),
      );
    action("Remove", () => {
      if (confirm("Remove this hotel?")) hotels.splice(n, 1);
    });
  });
  $("addHotel").onclick = () => {
    hotels.push({ name: "", address: "", instagram: "" });
    hotelEditor();
    holder.lastChild.scrollIntoView({ block: "center" });
    holder.lastChild.querySelector("input").focus();
  };
  $("seeHotels").onclick = () => {
    $("editor").close();
    go(4);
  };
}
function showHotels(box) {
  const list = el("div", "", box);
  list.id = "stayList";
  const hotels = [...(data.hotels ?? hotelDefaults)];
  if (!data.stayOrderUpdated)
    hotels.sort(
      (a, b) =>
        Number(b.instagram === "theandover.hotel") -
        Number(a.instagram === "theandover.hotel"),
    );
  hotels
    .filter((h) => h.name.trim())
    .forEach((h) => {
      const row = el("article", "", list);

      const details = el("div", "", row);
      el("h3", h.name, details);
      el("address", h.address, details);
      const price = rateOf(h.rate),
        phone = digitsOf(h.phone),
        wa = digitsOf(h.whatsapp);
      if (price) el("strong", price, details).className = "rate";
      if (phone) {
        const call = el("a", "Call " + h.phone, details);
        call.className = "callNumber";
        call.href = "tel:+" + phone;
      }

      const links = el("div", "", row);
      links.className = "links";
      function add(label, url) {
        const a = el("a", label + " ↗", links);
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.setAttribute("aria-label", label + " for " + h.name);
        return a;
      }
      add(
        "Google Maps",
        "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(
            [h.name, h.address, "Nigeria"].filter(Boolean).join(", "),
          ),
      );
      const handle = h.instagram.trim().replace(/^@/, "");
      if (/^[a-zA-Z0-9_][a-zA-Z0-9._]{0,29}$/.test(handle))
        add("Instagram", "https://www.instagram.com/" + handle + "/");
      if (wa)
        add(
          "WhatsApp",
          "https://wa.me/" +
            wa +
            "?text=" +
            encodeURIComponent(
              "Hello, could you confirm your room rates and availability for the weekend of 2 January 2028?",
            ),
        ).className = "whatsapp";
    });
  const help = el("aside", "", box);
  help.id = "airHelp";
  el("h3", "Prefer an Airbnb?", help);
  el("p", data.airMessage ?? airDefault, help);
  const link = contactLink(data.airContact ?? airContact);
  if (link) {
    const a = el("a", link[0] + " ↗", help);
    a.href = link[1];
    a.rel = "noopener noreferrer";
    if (link[1].startsWith("https:")) a.target = "_blank";
  }
}
function showFlightRoutes(box) {
  const routes = [
    [
      "United Kingdom · London Gatwick (LGW)",
      "Air Peace nonstop to Lagos or Abuja.",
      ["LOS", "ABV"],
    ],
    [
      "United Kingdom · London Heathrow (LHR)",
      "British Airways nonstop to Lagos or Abuja, Virgin Atlantic nonstop to Lagos, or Air Peace nonstop to Abuja.",
      ["LOS", "ABV"],
    ],
    [
      "United Kingdom · Manchester (MAN)",
      "Turkish Airlines via Istanbul to Lagos.",
      ["LOS"],
    ],
    [
      "United Kingdom · Glasgow (GLA)",
      "Check British Airways via London Heathrow (LHR) to Lagos or Abuja.",
      ["LOS", "ABV"],
    ],
    [
      "Italy · Rome (FCO)",
      "Check Turkish Airlines via Istanbul to Lagos.",
      ["LOS"],
    ],
    [
      "Norway · Oslo (OSL)",
      "Check KLM via Amsterdam (AMS) to Lagos, or Lufthansa via Frankfurt (FRA) to Abuja. Turkish Airlines via Istanbul to Lagos is another option.",
      ["LOS", "ABV"],
    ],
    [
      "Spain · Madrid (MAD)",
      "Check Turkish Airlines via Istanbul to Lagos.",
      ["LOS"],
    ],
    ["Germany · Frankfurt (FRA)", "Lufthansa nonstop to Abuja.", ["ABV"]],
    [
      "USA · Dallas–Fort Worth (DFW)",
      "Qatar Airways via Doha to Lagos.",
      ["LOS"],
    ],
    [
      "USA · Washington Dulles (IAD)",
      "United Airlines nonstop to Lagos.",
      ["LOS"],
    ],
    ["USA · Atlanta (ATL)", "Delta nonstop to Lagos.", ["LOS"]],
    ["South Africa · Johannesburg (JNB)", "Air Peace to Lagos.", ["LOS"]],
    [
      "Botswana · Gaborone (GBE)",
      "Air Botswana to Johannesburg, then Air Peace to Lagos.",
      ["LOS"],
    ],
    [
      "Russia · Moscow Vnukovo (VKO)",
      "Turkish Airlines via Istanbul to Lagos.",
      ["LOS"],
    ],
  ];
  const airports = { LOS: "Lagos (LOS)", ABV: "Abuja (ABV)" };
  const section = el("section", "", box);
  section.className = "flightRoutes";
  el("h3", "Flights to Enugu", section);
  const deadline = el("p", "", section);
  el("strong", "Please arrive in Enugu by 28 December 2027.", deadline);
  el(
    "p",
    "Choose your departure airport below. Check flight schedules for your travel dates before booking. If you book separate tickets, allow time for immigration, baggage collection and domestic check-in.",
    section,
  );
  for (const [departure, route, connections] of routes) {
    const card = el("details", "", section);
    el("summary", departure, card);
    const legs = el("div", "", card);
    legs.className = "flightLegs";
    el("h4", "International flight", legs);
    el("p", route, legs);
    el("h4", "Domestic flight to Enugu", legs);
    for (const code of connections) {
      const airlines = code === "LOS" ? "Enugu Air or Air Peace" : "Enugu Air";
      el(
        "p",
        airports[code] +
          " to Akanu Ibiam International Airport, Enugu (ENU). Check " +
          airlines +
          " for your dates.",
        legs,
      );
    }
    const enugu = el("a", "Check Enugu Air", legs);
    enugu.href = "https://www.enuguairlines.ng/";
    enugu.target = "_blank";
    enugu.rel = "noopener noreferrer";
    if (connections.includes("LOS")) {
      const peace = el("a", "Check Air Peace", legs);
      peace.href = "https://flyairpeace.com/";
      peace.target = "_blank";
      peace.rel = "noopener noreferrer";
    }
  }
}
function go(i) {
  active = i;
  expand(false);
  main.hidden = i !== 0;
  updateReel();
  $("sections").hidden = !i;
  [...tabs.children].forEach((b, j) => {
    if (j === i) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  scrollTo(0, 0);
  inside.replaceChildren();
  if (!i) {
    draw();
    return;
  }
  const j = (i + 1) % labels.length;
  $("nextPage").textContent = labels[j] + " →";
  $("nextPage").onclick = () => go(j);
  let box = inside;
  if (i !== 2 && i !== 4 && i !== 6 && i !== 7 && i !== 8) {
    let pair = el("div");
    pair.className = "spread";
    const motif = {
      1: "couple",
      3: "beads",
      4: "flowers",
      5: "couple",
      6: "beads",
      7: "beads",
    }[i];
    if (motif) el("div", "", pair).className = "illustration " + motif;
    else photo(data.items.length - 1, pair);
    box = el("div", "", pair);
  }
  el("div", data.names, box).className = "eyebrow";
  el("h2", labels[i], box).className = "pageheading";
  const p = (t) => el("p", t, box),
    heading = (t) => el("h3", t, box);
  function link(k, label) {
    if (valid(k)) {
      let a = el("a", label, box);
      a.href = value(k);
      a.target = "_blank";
      a.rel = "noopener";
    }
  }
  if (i === 2) {
    journey(box);
    const connection = p("");
    connection.className = "domesticFlightNotice";
    el(
      "strong",
      "After landing in Lagos (LOS) or Abuja (ABV), you’ll need to take a domestic flight to Enugu (ENU).",
      connection,
    );
    p(value("travel"));
    showFlightRoutes(box);
    heading("Getting to our venue");
    p(data.venue);
    if (value("directions") !== extra.directions[1]) p(value("directions"));
    if (
      valid("mapPin") &&
      (value("mapPin") !== extra.mapPin[1] || /owelli/i.test(data.venue))
    ) {
      if (value("mapPin") === extra.mapPin[1]) p("Plus Code · 6FR95FJ7+FR");
      link("mapPin", "Open in Google Maps ↗");
    } else {
      if (/owelli/i.test(data.venue))
        p(
          "The marker shows the Owelli area in Awgu. We’ll share the exact entrance pin here before the wedding.",
        );
      let a = el("a", "Search Google Maps ↗", box);
      a.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(data.venue + ", Nigeria");
      a.target = "_blank";
      a.rel = "noopener";
    }
  }
  if (i === 5) {
    heading(data.date);
    p(data.venue);
    p(value("events"));
  }
  if (i === 7) partyView(box);
  if (i === 4) {
    p(value("accommodation"));
    showHotels(box);
  }
  if (i === 6) {
    p(value("recommendations"));
    showPicks(box);
  }
  if (i === 8) {
    for (let [q, a] of [
      ["What should I wear?", value("dress")],
      ["When and where is the wedding?", data.date + "\n" + data.venue],
      ["Where can I stay?", value("accommodation")],
      [
        "How do I RSVP?",
        valid("rsvp")
          ? "Use the RSVP tab to send your reply."
          : "We’ll open RSVPs closer to the wedding.",
      ],
      ["Anything else to know?", value("faq")],
    ]) {
      let d = el("details");
      el("summary", q, d);
      el("p", a, d);
      if (q === "Where can I stay?") {
        const b = el("button", "View accommodation →", d);
        b.className = "stayLink";
        b.onclick = () => go(4);
      }
      if (q.startsWith("What")) {
        d.open = true;
        if (valid("anko")) {
          let order = el("a", "Order Ákwà Òtù ↗", d);
          order.href = value("anko");
          order.target = "_blank";
          order.rel = "noopener";
        }
        if (!data.dress || data.dress === extra.dress[1]) {
          let w = el("div", "", d);
          w.id = "swatches";
          ["Mint", "Olive", "Sage"].forEach((s, k) =>
            el("span", s, w).style.setProperty(
              "--tone",
              ["#b6dfca", "#7d8442", "#a1b49a"][k],
            ),
          );
        }
      }
    }
  }
  if (i === 3) {
    p(value("dress"));
    if (!valid("anko") || value("fabric") !== extra.fabric[1])
      p(value("fabric"));
    link("anko", "View fabrics & order ↗");
  }
  if (i === 1) {
    p(value("reply"));
    heading(data.date);
    if (valid("rsvp")) link("rsvp", "Send your RSVP ↗");
    else p("RSVPs will open closer to the wedding.");
  }
}
labels.forEach((l, i) => {
  let b = document.createElement("button");
  b.textContent = l;
  b.onclick = () => go(i);
  tabs.insertBefore(b, $("editLink"));
});
$("brand").onclick = () => go(0);
$("day").onclick = () => go(5);
$("respond").onclick = () => go(1);
go(0);
