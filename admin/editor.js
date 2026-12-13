const get = (id) => document.getElementById(id);
const report = (text) => (get("status").textContent = text);
let password = "";
async function api(body) {
  const image = body instanceof Blob;
  const response = await fetch("/.netlify/functions/party", {
    method: "POST",
    headers: {
      "Content-Type": image ? "image/jpeg" : "application/json",
      "X-Party-Code": password,
    },
    body: image ? body : JSON.stringify(body),
  });
  if (!response.ok)
    throw Error(
      {
        401: "Incorrect admin password.",
        503: "Configure WEDDING_ADMIN_CODE in Netlify and redeploy.",
        429: "Please wait one minute before retrying.",
      }[response.status] ||
        "Could not save or load the wedding party. Please retry.",
    );
  return response.json();
}
function add(group, person = {}) {
  const card = document.createElement("article");
  card.innerHTML = `<img alt=""><section><label>Photo<input type="file" accept="image/*"></label><label>Name<input maxlength="100"></label><label>Role (optional)<input maxlength="100"></label><button>Remove entry</button></section>`;
  const [file, name, role] = card.querySelectorAll("input");
  const preview = card.querySelector("img");
  if (person.src) preview.src = person.src;
  name.value = person.name || "";
  role.value = person.role || "";
  let path = person.path || "";
  file.onchange = () => {
    if (file.files[0]) preview.src = URL.createObjectURL(file.files[0]);
  };
  card.querySelector("button").onclick = () => {
    if (confirm("Remove this person when you publish?")) card.remove();
  };
  card.collect = async () => {
    if (file.files[0]) {
      const jpeg = await preparePhoto(file.files[0], 1000);
      const uploaded = await api(await (await fetch(jpeg)).blob());
      path = uploaded.path;
      file.value = "";
    }
    return { group, name: name.value, role: role.value, path };
  };
  get(group).append(card);
  return card;
}
get("login").onsubmit = async (e) => {
  e.preventDefault();
  get("login").querySelector("button").disabled = true;
  password = get("password").value;
  try {
    report("Loading portraits…");
    const rows = await api({ action: "load" });
    for (const person of rows) add(person.group, person);
    get("password").value = "";
    get("login").hidden = true;
    get("editor").hidden = get("actions").hidden = false;
    report("");
  } catch (error) {
    report(error.message);
  } finally {
    get("login").querySelector("button").disabled = false;
  }
};
get("addMaids").onclick = () =>
  add("maids").scrollIntoView({ block: "center" });
get("addMen").onclick = () => add("men").scrollIntoView({ block: "center" });
get("publish").onclick = async () => {
  get("editor").disabled = get("publish").disabled = true;
  try {
    report("Saving portraits…");
    const rows = [];
    for (const card of document.querySelectorAll("article"))
      rows.push(await card.collect());
    await api({ action: "save", rows });
    report(
      "Published. Guests can refresh and reopen the invitation to see changes.",
    );
  } catch (error) {
    report(error.message);
  } finally {
    get("editor").disabled = get("publish").disabled = false;
  }
};
get("logout").onclick = () => location.reload();
