import { $, el, authHeaders, clearToken, isLogged } from "/js/site.js";

if (!isLogged()) location.href = "/index.html";

const items = $("#upload-items");
const button = $("#upload-btn");

function addItem() {
  const n = items.childElementCount;
  items.append(el("div", { class: "upload-item" },
    el("div", { class: "field" },
      el("label", { for: `file-${n}` }, "Foto o video"),
      el("input", { type: "file", id: `file-${n}`, accept: "image/*,video/*" }),
    ),
    el("div", { class: "field" },
      el("label", { for: `desc-${n}` }, "Descrizione"),
      el("textarea", { id: `desc-${n}`, rows: 2 }),
    ),
  ));
}

async function uploadItem(item) {
  const file = item.querySelector("input").files[0];
  if (!file) { item.remove(); return; }
  const description = item.querySelector("textarea").value;
  const status = el("p", { class: "msg" }, `Caricamento di "${file.name}"…`);
  item.replaceWith(status);

  const body = new FormData();
  body.append("image", file);
  body.append("description", description);
  const res = await fetch("/api/media", { method: "POST", headers: authHeaders(), body }).catch(() => null);

  if (res?.status === 401) {
    clearToken();
    location.href = "/login.html";
    return;
  }
  const ok = res?.status === 201;
  status.className = `msg ${ok ? "ok" : "err"}`;
  status.textContent = ok ? `"${file.name}" caricato.` : `Caricamento di "${file.name}" non riuscito.`;
}

$("#add-item").onclick = addItem;
$("#remove-item").onclick = () => { if (items.childElementCount > 1) items.lastElementChild.remove(); };
button.onclick = async () => {
  button.disabled = true;
  button.textContent = "Attendi…";
  await Promise.all([...items.children].map(uploadItem));
  button.disabled = false;
  button.textContent = "Carica";
  addItem();
};

addItem();
