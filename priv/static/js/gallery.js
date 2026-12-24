import { $, authFetch, el, isLogged, openLightbox } from "/js/site.js";
import { t } from "/js/i18n.js";

const PAGE_SIZE = 12;

const grid = $("#gallery");
const status = $("#gallery-status");
const photos = []; // what the lightbox pages through
let page = 0;
let loading = false;
let done = false;

async function remove(item, figure, photo) {
  if (!confirm(t("gal.deleteConfirm"))) return;
  const res = await authFetch(`/api/media/${item.id}`, { method: "DELETE" });
  if (!res?.ok) return alert(t("gal.deleteFailed"));
  figure.remove();
  if (photo) photos.splice(photos.indexOf(photo), 1);
}

function renderItem(item) {
  // created_at is the upload date, not when the photo was taken, so it is not shown.
  const caption = item.description ?? "";
  const figure = el("figure", { class: "shot" });
  let photo;

  if (item.content_type.startsWith("video")) {
    // The time fragment makes browsers (iOS above all) show the first frame instead of a blank tile.
    figure.append(el("video", { src: `${item.path}#t=0.001`, controls: true, preload: "metadata" }));
  } else {
    photo = { src: item.path, caption };
    photos.push(photo);
    figure.append(
      el("button", {
        class: "open", type: "button", "aria-label": caption ? `${t("gal.open")}: ${caption}` : t("gal.open"),
        onclick: () => openLightbox(photos, photos.indexOf(photo)),
      }, el("img", { src: item.path, alt: caption, loading: "lazy", decoding: "async" })),
      caption ? el("figcaption", {}, caption) : null,
    );
  }
  if (isLogged()) {
    figure.append(el("button", { class: "del", type: "button", onclick: () => remove(item, figure, photo) }, t("gal.delete")));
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
    // The observer only fires on changes, so it is re-armed after each page: if the page just
    // loaded was too short to push the status line away, the next one loads straight after.
    observer.unobserve(status);
    if (!done) observer.observe(status);
  } catch {
    // Scrolling does not retry by itself, so a failing server is not hammered.
    observer.unobserve(status);
    status.replaceChildren(
      el("span", {}, t("gal.error")), " ",
      el("button", { class: "btn ghost small", type: "button", onclick: loadMore }, t("gal.retry")),
    );
  } finally {
    loading = false;
  }
}

// Infinite scroll: load the next page whenever the status line comes near the viewport.
const observer = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) loadMore(); }, { rootMargin: "600px" });
observer.observe(status);
