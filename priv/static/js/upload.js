import { $, el, authHeaders, clearToken, isLogged } from "/js/site.js";
import { t } from "/js/i18n.js";

if (!isLogged()) location.href = "/index.html";

const items = $("#upload-items");
const button = $("#upload-btn");

function addItem() {
  const n = items.childElementCount;
  items.append(el("div", { class: "upload-item" },
    el("div", { class: "field" },
      el("label", { for: `file-${n}` }, t("up.media")),
      el("input", { type: "file", id: `file-${n}`, accept: "image/*,video/*" }),
    ),
    el("div", { class: "field" },
      el("label", { for: `desc-${n}` }, t("up.desc")),
      el("textarea", { id: `desc-${n}`, rows: 2 }),
    ),
  ));
}

async function uploadItem(item) {
  const file = item.querySelector("input").files[0];
  if (!file) { item.remove(); return; }
  const description = item.querySelector("textarea").value;
  const status = el("p", { class: "msg" }, t("up.uploading", file.name));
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
  status.textContent = ok ? t("up.done", file.name) : t("up.failed", file.name);
}

$("#add-item").onclick = addItem;
$("#remove-item").onclick = () => { if (items.childElementCount > 1) items.lastElementChild.remove(); };
button.onclick = async () => {
  button.disabled = true;
  button.textContent = t("wait");
  await Promise.all([...items.children].map(uploadItem));
  button.disabled = false;
  button.textContent = t("up.submit");
  addItem();
};

addItem();
