import { $, authFetch, el, isLogged } from "/js/site.js";
import { t } from "/js/i18n.js";

if (!isLogged()) location.href = "/index.html";

const items = $("#upload-items");
const button = $("#upload-btn");
// Outcome of each upload, kept apart from the files still to send.
const log = el("div", { class: "form", "aria-live": "polite" });
items.before(log);

let created = 0;
function addItem() {
  const n = created++;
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
  const description = item.querySelector("textarea").value;
  item.remove();
  if (!file) return;
  const status = el("p", { class: "msg" }, t("up.uploading", file.name));
  log.append(status);

  const body = new FormData();
  body.append("image", file);
  body.append("description", description);
  const res = await authFetch("/api/media", { method: "POST", body });

  const ok = res?.status === 201;
  status.className = `msg ${ok ? "ok" : "err"}`;
  status.textContent = ok ? t("up.done", file.name) : t("up.failed", file.name);
}

$("#add-item").onclick = addItem;
$("#remove-item").onclick = () => { if (items.childElementCount > 1) items.lastElementChild.remove(); };
button.textContent = t("up.submit");
button.onclick = async () => {
  button.disabled = true;
  button.textContent = t("wait");
  try {
    await Promise.all([...items.children].map(uploadItem));
  } finally {
    button.disabled = false;
    button.textContent = t("up.submit");
    if (!items.childElementCount) addItem();
  }
};

addItem();
