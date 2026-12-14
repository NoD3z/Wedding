const get = (id) => document.getElementById(id);
const report = (text) => (get("status").textContent = text);
const fields = get("fields");
let password = "",
  content,
  urls,
  revision,
  historyList,
  section = "Homepage",
  dirty = false,
  busy = false;
const sections = {
  Homepage: 0,
  "Our story": 0,
  Gallery: 0,
  "Wedding party": 7,
  "Wedding details": 5,
  Travel: 2,
  Accommodation: 4,
  "Ákwà Òtù": 3,
  Recommendations: 6,
  RSVP: 1,
  FAQs: 8,
  Music: 0,
  Settings: 0,
  "Version history": 0,
};
function el(parent, tag, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}
function button(parent, text, fn) {
  const b = el(parent, "button", text);
  b.type = "button";
  b.onclick = fn;
  return b;
}
async function api(body) {
  const image = body instanceof Blob;
  const res = await fetch("/.netlify/functions/party", {
    method: "POST",
    headers: {
      "Content-Type": image ? "image/jpeg" : "application/json",
      "X-Party-Code": password,
    },
    body: image ? body : JSON.stringify(body),
  });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result)
    throw Error(
      {
        400:
          "Check " +
          (result?.field || "your input") +
          ". Use HTTPS links and valid media.",
        401: "Incorrect admin password.",
        409: "A newer version exists. Copy unsaved edits and reload.",
        429: "Please wait a minute and retry.",
        503: "Check WEDDING_ADMIN_CODE in Netlify.",
      }[res.status] ||
        "Could not complete the request. Check your connection and retry.",
    );
  return result;
}
async function run(task) {
  if (busy) return;
  busy = true;
  get("workspace").inert = get("actions").inert = get("login").inert = true;
  try {
    await task();
  } catch (error) {
    report(error.message);
  } finally {
    busy = false;
    get("workspace").inert = get("actions").inert = get("login").inert = false;
  }
}
function changed() {
  dirty = true;
  report("Unsaved changes");
}
window.onbeforeunload = (e) => {
  if (dirty || busy) {
    e.preventDefault();
    e.returnValue = true;
  }
};
function field(parent, obj, key, title, type = "text") {
  const label = el(parent, "label", title);
  const node = el(
    label,
    Array.isArray(type) ? "select" : type === "long" ? "textarea" : "input",
  );
  if (Array.isArray(type)) {
    for (const [value, name] of type) el(node, "option", name).value = value;
  } else if (type !== "long") node.type = type;
  if (type === "checkbox") {
    label.prepend(node);
    node.checked = obj[key];
  } else node.value = obj[key] ?? "";
  node.oninput = () => {
    obj[key] = type === "checkbox" ? node.checked : node.value;
    changed();
  };
  return node;
}
function textFields(parent, obj, spec) {
  for (const [key, definition] of Object.entries(spec)) {
    const [title, type] = Array.isArray(definition)
      ? definition
      : [definition, "text"];
    field(parent, obj, key, title, type);
  }
}
function group(title) {
  el(fields, "h2", title);
}
function hint(text) {
  el(fields, "p", text);
}
function imageInput(card, row, size) {
  const preview = el(card, "img");
  preview.alt = "";
  if (row.path) preview.src = urls[row.path];
  else preview.hidden = true;
  const file = el(el(card, "label", "Photo"), "input");
  file.type = "file";
  file.accept = "image/*";
  file.onchange = () =>
    run(async () => {
      if (!file.files.length) return;
      report("Preparing photo…");
      const jpeg = await preparePhoto(file.files[0], size);
      const result = await api(await (await fetch(jpeg)).blob());
      row.path = result.path;
      urls[row.path] = jpeg;
      preview.src = jpeg;
      preview.hidden = false;
      changed();
    });
}
function list(
  rows,
  title,
  spec,
  { size = 0, create = () => ({}), min = 0 } = {},
) {
  const holder = el(fields, "div");
  let drag;
  function move(from, to) {
    if (to < 0 || to >= rows.length || from === to) return;
    rows.splice(to, 0, ...rows.splice(from, 1));
    changed();
    draw();
    holder.children[to].scrollIntoView({ block: "nearest" });
  }
  function draw() {
    holder.replaceChildren();
    rows.forEach((row, index) => {
      const card = el(holder, "article");
      const tools = el(card, "div");
      tools.className = "tools";
      tools.draggable = true;
      el(tools, "strong", "⠿ " + title + " " + (index + 1));
      tools.ondragstart = (e) => {
        drag = index;
        e.dataTransfer.setData("text/plain", title);
      };
      tools.ondragend = () => (drag = undefined);
      card.ondragover = (e) => e.preventDefault();
      card.ondrop = (e) => {
        e.preventDefault();
        if (drag !== undefined) move(drag, index);
        drag = undefined;
      };
      button(tools, "↑", () => move(index, index - 1)).disabled = !index;
      button(tools, "↓", () => move(index, index + 1)).disabled =
        index === rows.length - 1;
      button(tools, "Remove", () => {
        if (confirm("Remove this entry from your edits?")) {
          rows.splice(index, 1);
          changed();
          draw();
        }
      }).disabled = rows.length <= min;
      if (size) imageInput(card, row, size);
      textFields(card, row, spec);
    });
  }
  draw();
  return button(fields, "Add " + title.toLowerCase(), () => {
    const row = create();
    for (const key of Object.keys(spec)) row[key] ??= "";
    rows.push(row);
    changed();
    draw();
    holder.lastChild.scrollIntoView({ block: "center" });
  });
}
function render() {
  fields.replaceChildren();
  get("heading").textContent = section;
  for (const b of document.querySelectorAll("nav button"))
    b.setAttribute("aria-current", String(b.textContent === section));
  const c = content;
  const edit = (spec) => textFields(fields, c, spec);
  switch (section) {
    case "Homepage":
      edit({ names: "Website title", welcome: ["Welcome message", "long"] });
      for (const [key, [title]] of Object.entries(homeText))
        field(fields, c, key, title, key === "invitation" ? "long" : "text");
      break;
    case "Our story":
      hint(
        "Opening photos appear in order as guests scroll. The last photo leads into the carousel. Keep at least two. Drag a heading or use the arrows.",
      );
      list(
        c.items,
        "Slide",
        { year: "Year", caption: "Caption" },
        { size: 1800, min: 2 },
      );
      break;
    case "Gallery":
      hint(
        "The moving carousel starts with the final story photo. Leave this list empty to use the original artwork.",
      );
      list(c.reel, "Photo", { caption: "Description" }, { size: 1500 });
      break;
    case "Wedding party":
      edit({ party: ["Introduction", "long"] });
      for (const [key, title, single] of [
        ["maids", "Bridesmaids", "Bridesmaid"],
        ["men", "Groomsmen", "Groomsman"],
      ]) {
        group(title);
        const rows = c.partyRows.filter((row) => row.group === key);
        const start = el(fields, "div");
        start.id = key;
        const add = list(
          rows,
          single,
          { name: "Name", role: "Role (optional)" },
          { size: 1000, create: () => ({ group: key, path: "" }) },
        );
        add.id = key === "men" ? "addMen" : "addMaids";
        start.append(add.previousElementSibling, add);
        start.rows = rows;
      }
      break;
    case "Wedding details":
      edit({
        date: "Wedding date",
        venue: "Venue and address",
        events: ["Event introduction", "long"],
      });
      list(c.schedule, "Event", {
        time: "Time",
        name: "Ceremony or event",
        address: "Location",
      });
      break;
    case "Travel":
      edit({
        showMap: ["Show Nigeria route map", "checkbox"],
        connection: ["Connection advice", "long"],
        travel: ["Transport information", "long"],
        directions: ["Venue directions", "long"],
        mapPin: "Google Maps URL",
        flightTitle: "Flights heading",
        arrival: "Arrival deadline",
        flightGuide: ["Flight advice", "long"],
        lagos: ["From Lagos", "long"],
        abuja: ["From Abuja", "long"],
        enuguLink: "Enugu Air URL",
        peaceLink: "Air Peace URL",
      });
      list(c.routes, "Route", {
        departure: "Departure airport",
        route: ["Flight information", "long"],
        via: [
          "Connections",
          [
            ["", "None"],
            ["LOS", "Lagos"],
            ["ABV", "Abuja"],
            ["LOS,ABV", "Both"],
          ],
        ],
      });
      break;
    case "Accommodation":
      edit({
        accommodation: ["Introduction", "long"],
        airMessage: ["Airbnb message", "long"],
        airContact: "Phone, email or Instagram handle",
      });
      list(c.hotels, "Hotel", {
        name: "Name",
        address: "Address",
        booking: "Booking URL",
        rate: "Nightly rate (₦)",
        phone: "Phone",
        whatsapp: "WhatsApp",
        instagram: "Instagram handle",
      });
      break;
    case "Ákwà Òtù":
      edit({
        dress: ["Dress code", "long"],
        fabric: ["Fabric details", "long"],
      });
      for (const [key, label] of [
        ["female", "Female Guests"],
        ["male", "Male Guests"],
      ]) {
        group(label);
        const fabric = c.fabrics[key];
        textFields(fields, fabric, {
          name: "Fabric name",
          description: ["Short description", "long"],
          url: "Ankoo order URL",
        });
        list(
          fabric.photos,
          "Fabric photo",
          { caption: "Caption" },
          { size: 1400 },
        );
      }
      group("Palette");
      list(
        c.colors,
        "Colour",
        { name: "Name", tone: ["Swatch", "color"] },
        { create: () => ({ tone: "#a1b49a" }) },
      );
      group("Inspiration");
      list(c.inspiration, "Photo", { caption: "Caption" }, { size: 1200 });
      break;
    case "Recommendations":
      edit({ recommendations: ["Introduction", "long"] });
      for (const [key, title] of Object.entries(pickTypes)) {
        group(title);
        list(c.picks[key], "Listing", {
          name: "Name",
          note: ["Details", "long"],
          address: "Address",
          link: "Website or @handle",
          phone: "Phone",
          wa: "WhatsApp",
        });
      }
      break;
    case "RSVP":
      edit({
        reply: ["Message", "long"],
        deadline: "Reply deadline",
        rsvp: "Zola RSVP URL",
      });
      break;
    case "FAQs":
      edit({ faq: ["Additional information", "long"] });
      hint(
        "Use {date}, {venue}, {dress}, {accommodation}, {rsvp} or {faq} to include the latest information from other sections.",
      );
      list(c.faqs, "Question", {
        question: "Question",
        answer: ["Answer", "long"],
      });
      break;
    case "Music":
      musicPanel();
      break;
    case "Settings":
      settings();
      break;
    case "Version history":
      hint(
        "Load a previous publication into the editor. Preview it before publishing again. Passwords stay unchanged.",
      );
      for (const version of [...historyList, { revision: 0 }]) {
        const card = el(fields, "article");
        el(
          card,
          "p",
          version.revision
            ? new Date(version.date).toLocaleString()
            : "Original invitation and previous party roster",
        );
        button(card, "Load version", () =>
          run(async () => {
            if (dirty && !confirm("Replace your unsaved edits?")) return;
            const previous = await api({
              action: "restore",
              version: version.revision,
              revision,
            });
            content = previous.content;
            urls = previous.urls;
            changed();
            navigate("Homepage");
          }),
        );
      }
      break;
  }
}
function syncParty() {
  if (section === "Wedding party")
    content.partyRows = [...get("maids").rows, ...get("men").rows];
}
function navigate(title) {
  if (content && section === "Wedding party" && get("maids")) syncParty();
  section = title;
  render();
  scrollTo(0, 0);
}
function musicPanel() {
  hint(
    "Choose an MP3 up to 50 MB. Playback also depends on each guest’s browser settings.",
  );
  const file = el(fields, "input");
  file.type = "file";
  file.accept = "audio/mpeg,.mp3";
  file.onchange = () =>
    run(async () => {
      const track = file.files[0];
      if (!track) return;
      if (
        track.size > 50000000 ||
        !track.size ||
        !track.name.toLowerCase().endsWith(".mp3")
      )
        throw Error("Choose an MP3 up to 50 MB.");
      report("Uploading soundtrack…");
      const { url, path } = await api({ action: "audio" });
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "audio/mpeg" },
        body: track,
      });
      if (!response.ok)
        throw Error("Upload failed. Check audio bucket limits.");
      content.music = path;
      urls[path] = URL.createObjectURL(track);
      changed();
    });
}
function settings() {
  group("Guest access");
  hint(
    "Password changes take effect immediately, separately from publishing. Existing signed media links remain valid until they expire.",
  );
  const input = el(
    el(fields, "label", "New guest password (10–128 characters)"),
    "input",
  );
  input.type = "password";
  input.maxLength = 128;
  input.autocomplete = "new-password";
  function update(value) {
    run(async () => {
      if (!confirm("Change guest access now?")) return;
      const result = await api({
        action: "password",
        revision,
        password: value,
      });
      revision = result.revision;
      input.value = "";
      report("Guest access updated.");
    });
  }
  button(fields, "Change password", () => {
    if (input.value.trim().length < 10 || input.value.length > 128)
      return report("Use 10–128 characters.");
    update(input.value);
  });
  button(fields, "Restore Netlify guest password", () => update(""));
}
function receive(result) {
  ({ content, urls, revision } = result);
  historyList = result.history;
  get("date").textContent = historyList.length
    ? "Last published · " + new Date(historyList[0].date).toLocaleString()
    : "Original invitation";
  dirty = false;
}
for (const title of Object.keys(sections))
  button(document.querySelector("nav"), title, () => navigate(title));
get("login").onsubmit = (e) => {
  e.preventDefault();
  run(async () => {
    password = get("password").value;
    report("Loading invitation…");
    const result = await api({ action: "load" });
    receive(result);
    get("password").value = "";
    get("login").hidden = true;
    get("logout").hidden =
      get("workspace").hidden =
      get("actions").hidden =
        false;
    render();
    report(result.draft ? "Saved draft loaded" : "Ready to edit");
  });
};
for (const action of ["draft", "publish"])
  get(action).onclick = () =>
    run(async () => {
      if (!ready()) return;
      syncParty();
      report(action === "draft" ? "Saving draft…" : "Publishing…");
      const result = await api({ action, content, revision });
      receive(result);
      render();
      report(
        action === "draft"
          ? "Draft saved. Guests still see the last publication."
          : "Published. Guests can reopen the invitation to see changes.",
      );
    });
function ready() {
  if (
    Object.values(content.fabrics).some((f) =>
      f.photos.some((row) => !row.path),
    )
  ) {
    report("Choose or remove the empty fabric photo in Ákwà Òtù.");
    return false;
  }
  for (const key of ["items", "reel", "inspiration"]) {
    if (content[key].some((row) => !row.path)) {
      report(
        "Choose a photo or remove the empty entry in " +
          {
            items: "Our story",
            reel: "Gallery",
            inspiration: "Ákwà Òtù",
          }[key] +
          ".",
      );
      return false;
    }
  }
  return true;
}
get("preview").onclick = () => {
  if (!ready()) return;
  syncParty();
  const frame = document.querySelector("iframe");
  frame.onload = () => {
    if (!get("viewer").open) return;
    frame.contentWindow.previewInvitation(
      { content, urls },
      sections[section],
      section,
    );
  };
  get("viewer").showModal();
  frame.src = "../?preview";
};
get("viewer").onclose = () => {
  document.querySelector("iframe").src = "about:blank";
};
get("close").onclick = () => get("viewer").close();
get("logout").onclick = () => location.reload();
