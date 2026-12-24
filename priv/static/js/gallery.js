import { $, el, authHeaders, isLogged, openLightbox } from "/js/site.js";
import { t } from "/js/i18n.js";

const PAGE_SIZE = 12;

const grid = $("#gallery");
const status = $("#gallery-status");
const photos = []; // what the lightbox pages through
let page = 0;
let loading = false;
let done = false;

async function remove(item, figure) {
  if (!confirm(t("gal.deleteConfirm"))) return;
  const res = await fetch(`/api/media/${item.id}`, { method: "DELETE", headers: authHeaders() }).catch(() => null);
  if (res?.ok) figure.remove();
  else alert(t("gal.deleteFailed"));
}

function renderItem(item) {
  // created_at is the upload date, not when the photo was taken, so it is not shown.
  const caption = item.description ?? "";
  const figure = el("figure", { class: "shot" });

  if (item.content_type.startsWith("video")) {
    figure.append(el("video", { src: item.path, controls: true, preload: "metadata" }));
  } else {
    const index = photos.push({ src: item.path, caption }) - 1;
    figure.append(
      el("button", { class: "open", type: "button", "aria-label": caption ? `${t("gal.open")}: ${caption}` : t("gal.open"), onclick: () => openLightbox(photos, index) },
        el("img", { src: item.path, alt: item.description ?? "", loading: "lazy", decoding: "async" })),
      caption ? el("figcaption", {}, caption) : null,
    );
  }
  if (isLogged()) {
    figure.append(el("button", { class: "del", type: "button", onclick: () => remove(item, figure) }, t("gal.delete")));
  }
  return figure;
}

async function loadMore() {
  if (loading || done) return;
  loading = true;
  status.textContent = t("gal.loading");
  try {
    const res = await fetch(`/api/media?page=${page}&rpp=${PAGE_SIZE}`);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    grid.append(...data.items.map(renderItem));
    page += 1;
    done = data.items.length === 0 || page >= data.total_pages;
    status.textContent = done ? t(grid.childElementCount ? "gal.end" : "gal.empty") : "";
  } catch {
    status.textContent = t("gal.error");
    done = true;
  }
  loading = false;
}

// Infinite scroll: load the next page whenever the status line comes near the viewport.
// The observer only fires on changes, so it is re-armed after each page: if the page just
// loaded was too short to push the status line away, the next one loads straight after.
const observer = new IntersectionObserver(async (entries) => {
  if (!entries[0].isIntersecting) return;
  await loadMore();
  observer.unobserve(status);
  if (!done) observer.observe(status);
}, { rootMargin: "600px" });
observer.observe(status);
