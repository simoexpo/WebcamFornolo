import { $, el, authHeaders, isLogged, openLightbox } from "/js/site.js";

const PAGE_SIZE = 12;

const grid = $("#gallery");
const status = $("#gallery-status");
const photos = []; // what the lightbox pages through
let page = 0;
let loading = false;
let done = false;

async function remove(item, figure) {
  if (!confirm("Eliminare questo file?")) return;
  const res = await fetch(`/api/media/${item.id}`, { method: "DELETE", headers: authHeaders() }).catch(() => null);
  if (res?.ok) figure.remove();
  else alert("Eliminazione non riuscita.");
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
      el("button", { class: "open", type: "button", "aria-label": caption ? `Apri foto: ${caption}` : "Apri foto", onclick: () => openLightbox(photos, index) },
        el("img", { src: item.path, alt: item.description ?? "", loading: "lazy", decoding: "async" })),
      caption ? el("figcaption", {}, caption) : null,
    );
  }
  if (isLogged()) {
    figure.append(el("button", { class: "del", type: "button", onclick: () => remove(item, figure) }, "Elimina"));
  }
  return figure;
}

async function loadMore() {
  if (loading || done) return;
  loading = true;
  status.textContent = "Caricamento…";
  try {
    const res = await fetch(`/api/media?page=${page}&rpp=${PAGE_SIZE}`);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    grid.append(...data.items.map(renderItem));
    page += 1;
    done = data.items.length === 0 || page >= data.total_pages;
    status.textContent = done ? (grid.childElementCount ? "Fine delle foto." : "Ancora nessuna foto.") : "";
  } catch {
    status.textContent = "Non riesco a caricare le foto. Riprova più tardi.";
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
