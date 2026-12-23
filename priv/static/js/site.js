// Shared shell for every page: top bar, hero, footer, auth, weather, lightbox.
// Plain ES modules, no dependencies, no build step.

export const PLACE = {
  name: "Fornolo",
  // Used for sun times, wind and the forecast.
  latitude: 44.521571,
  longitude: 9.559876,
  timezone: "Europe/Rome",
};

const REPO = "https://github.com/simoexpo/WebcamFornolo";

// ---------- tiny helpers ----------

export const $ = (sel, root = document) => root.querySelector(sel);

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

const svg = (body, filled) =>
  `<svg viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const CLOUD = `<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 11.1 3.5 3.5 0 0 0 7 18z"/>`;
const CLOUD_HIGH = `<path d="M7 15h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 8.1 3.5 3.5 0 0 0 7 15z"/>`;

export const ICONS = {
  logo: svg(`<path d="M3 19l6-10 4 6 2-3 6 7z"/><circle cx="17" cy="6" r="2"/>`),
  menu: svg(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
  close: svg(`<path d="M6 6l12 12M18 6L6 18"/>`),
  prev: svg(`<path d="M15 5l-7 7 7 7"/>`),
  next: svg(`<path d="M9 5l7 7-7 7"/>`),
  expand: svg(`<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>`),
  refresh: svg(`<path d="M20 11a8 8 0 1 0-2.3 6.2M20 4v7h-7"/>`),
  temp: svg(`<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/>`),
  drop: svg(`<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>`),
  gauge: svg(`<path d="M4 17a8 8 0 1 1 16 0M12 17l4-6"/>`),
  wind: svg(`<path d="M3 9h10a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6"/>`),
  dew: svg(`<path d="M8 4s4 4.300 4 7.500a4 4 0 0 1-8 0C4 8.300 8 4 8 4zM17 12s3 3.200 3 5.500a3 3 0 0 1-6 0c0-2.300 3-5.500 3-5.500z"/>`),
  github: svg(`<path d="M9 19c-4 1.400-4-2-6-2.500M15 22v-3.500c0-1 .1-1.400-.5-2 2.800-.300 5.500-1.400 5.500-6a4.600 4.600 0 0 0-1.300-3.200 4.200 4.200 0 0 0-.1-3.200s-1.100-.300-3.500 1.300a12 12 0 0 0-6.200 0C6.500 3.800 5.400 4.100 5.400 4.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 10.500c0 4.600 2.700 5.700 5.500 6-.600.600-.600 1.200-.500 2V22"/>`),
  sun: svg(`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>`),
  moon: svg(`<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>`),
  partly: svg(`<circle cx="8" cy="8" r="3"/><path d="M8 2v1.500M2 8h1.500M3.800 3.800l1 1M12.200 3.800l-1 1"/><path d="M10 20h8a3.500 3.500 0 0 0 .5-6.960A5 5 0 0 0 9.200 14.100 3 3 0 0 0 10 20z"/>`),
  cloud: svg(CLOUD),
  fog: svg(`${CLOUD_HIGH}<path d="M5 18.500h14M8 21.500h8"/>`),
  rain: svg(`${CLOUD_HIGH}<path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>`),
  snow: svg(`${CLOUD_HIGH}<path d="M8 19h.01M12 19h.01M16 19h.01M10 22h.01M14 22h.01" stroke-width="2.4"/>`),
  storm: svg(`${CLOUD_HIGH}<path d="M12.500 16l-2.500 3.500h3.500L11 23"/>`),
};

const fmt = (value, digits = 0) =>
  value == null || Number.isNaN(value)
    ? "—"
    : value.toLocaleString("it-IT", { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: "negative" });

export const fmtTime = (date) =>
  new Date(date).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: PLACE.timezone });

// ---------- auth (admin only) ----------

const TOKEN_KEY = "token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const isLogged = () => getToken() != null;
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
export const authHeaders = () => ({ authorization: `Bearer ${getToken()}` });

export async function login(password) {
  const body = new FormData();
  body.append("password", password);
  const res = await fetch("/api/login", { method: "POST", body });
  if (!res.ok) return false;
  localStorage.setItem(TOKEN_KEY, (await res.json()).token);
  return true;
}

async function logout() {
  await fetch("/api/logout", { method: "POST", headers: authHeaders() }).catch(() => {});
  clearToken();
  location.href = "/index.html";
}

// ---------- page shell ----------

const PAGES = [
  { id: "live", label: "Live", href: "/index.html" },
  { id: "gallery", label: "Galleria", href: "/gallery.html" },
  { id: "upload", label: "Carica foto", href: "/upload.html", admin: true },
  { id: "about", label: "Il progetto", href: "/about.html" },
];

function renderTopbar(current) {
  const nav = el("nav", { class: "nav", id: "nav", "aria-label": "Principale" });
  for (const page of PAGES) {
    if (page.admin && !isLogged()) continue;
    nav.append(el("a", { href: page.href, "aria-current": page.id === current ? "page" : null }, page.label));
  }
  nav.append(
    isLogged()
      ? el("button", { type: "button", onclick: logout }, "Esci")
      : el("a", { href: "/login.html", "aria-current": current === "login" ? "page" : null }, "Accedi"),
  );

  const toggle = el("button", {
    class: "menu-btn", type: "button", "aria-controls": "nav", "aria-expanded": "false", "aria-label": "Menu",
    html: ICONS.menu,
    onclick: () => toggle.setAttribute("aria-expanded", String(nav.classList.toggle("open"))),
  });

  return el("div", { class: "topbar" },
    el("div", { class: "wrap" },
      el("a", { class: "brand", href: "/index.html", html: `${ICONS.logo}<span>Webcam Fornolo</span>` }),
      toggle,
      nav,
    ),
  );
}

// Snowy photo in winter, green one the rest of the year.
function heroImage() {
  const month = new Date().getMonth();
  const winter = month === 11 || month <= 2;
  const img = el("img", { class: "hero-bg", alt: "", fetchpriority: "high" });
  if (winter) {
    img.src = "/img/snow-bg-3840.jpg";
    img.srcset = "/img/snow-bg-small.jpg 1280w, /img/snow-bg-3840.jpg 3840w";
    img.sizes = "100vw";
  } else {
    img.src = "/img/fornolo-bg.jpg";
  }
  return img;
}

function renderHero({ title, eyebrow, slim }) {
  return el("header", { class: `hero${slim ? " slim" : ""}` },
    heroImage(),
    el("div", { class: "wrap" },
      el("div", {},
        el("p", { class: "eyebrow" }, eyebrow),
        el("h1", {}, title),
        el("p", { class: "place" }, "Comune di Bedonia (PR) · Alta Val Ceno"),
      ),
      el("div", { class: "now", id: "now", hidden: true },
        el("div", { class: "now-icon", id: "now-icon" }),
        el("div", { class: "now-temp", id: "now-temp" }),
        el("div", { class: "now-meta", id: "now-meta" }),
      ),
    ),
  );
}

function renderFooter() {
  return el("footer", { class: "footer" },
    el("div", { class: "wrap" },
      el("span", { class: "dedica" }, "A nonna Nunzia ❤️"),
      el("span", {}, `© ${new Date().getFullYear()} webcamfornolo.org`),
      el("a", { href: REPO, target: "_blank", rel: "noopener noreferrer", html: `${ICONS.github}<span>Codice su GitHub</span>` }),
    ),
  );
}

// ---------- weather ----------

// WMO weather interpretation codes -> [icon, Italian description]
const WMO = {
  0: ["sun", "Sereno"], 1: ["sun", "Poco nuvoloso"], 2: ["partly", "Parzialmente nuvoloso"], 3: ["cloud", "Coperto"],
  45: ["fog", "Nebbia"], 48: ["fog", "Nebbia con brina"],
  51: ["rain", "Pioviggine"], 53: ["rain", "Pioviggine"], 55: ["rain", "Pioviggine fitta"],
  56: ["rain", "Pioviggine gelata"], 57: ["rain", "Pioviggine gelata"],
  61: ["rain", "Pioggia debole"], 63: ["rain", "Pioggia"], 65: ["rain", "Pioggia forte"],
  66: ["rain", "Pioggia gelata"], 67: ["rain", "Pioggia gelata"],
  71: ["snow", "Neve debole"], 73: ["snow", "Neve"], 75: ["snow", "Neve forte"], 77: ["snow", "Nevischio"],
  80: ["rain", "Rovesci"], 81: ["rain", "Rovesci"], 82: ["rain", "Rovesci forti"],
  85: ["snow", "Rovesci di neve"], 86: ["snow", "Rovesci di neve"],
  95: ["storm", "Temporale"], 96: ["storm", "Temporale con grandine"], 99: ["storm", "Temporale con grandine"],
};

export function describe(code, isDay = true) {
  const [icon, text] = WMO[code] ?? ["cloud", "—"];
  return { icon: !isDay && icon === "sun" ? ICONS.moon : ICONS[icon], text };
}

// Our own station (Netatmo), through the site's API.
let stationPromise;
export function getStation() {
  stationPromise ??= fetch("/api/weather").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return stationPromise;
}

// Sky conditions, wind, sun times and forecast for the area (Open-Meteo, free, no key).
let forecastPromise;
export function getForecast() {
  const query = new URLSearchParams({
    latitude: PLACE.latitude,
    longitude: PLACE.longitude,
    timezone: PLACE.timezone,
    forecast_days: 6,
    current: "weather_code,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,sunrise,sunset",
  });
  forecastPromise ??= fetch(`https://api.open-meteo.com/v1/forecast?${query}`)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  return forecastPromise;
}

async function fillHeroWeather() {
  const [station, forecast] = await Promise.all([getStation(), getForecast()]);
  const outdoor = station?.outdoor_weather_data;
  if (outdoor?.temperature == null) return;

  $("#now-temp").innerHTML = `${fmt(outdoor.temperature, 1)}<sup>°C</sup>`;
  const lines = [];
  if (forecast?.current) {
    const sky = describe(forecast.current.weather_code, forecast.current.is_day === 1);
    $("#now-icon").innerHTML = sky.icon;
    lines.push(`<strong>${sky.text}</strong>`);
  }
  if (outdoor.min_temp != null) lines.push(`min ${fmt(outdoor.min_temp, 1)}° · max ${fmt(outdoor.max_temp, 1)}°`);
  $("#now-meta").innerHTML = lines.join("");
  $("#now").hidden = false;
}

// ---------- lightbox ----------

let lightbox;
function ensureLightbox() {
  if (lightbox) return lightbox;
  const img = el("img", { alt: "" });
  const caption = el("p", { class: "lb-caption" });
  const prev = el("button", { class: "lb-btn lb-prev", type: "button", "aria-label": "Precedente", html: ICONS.prev });
  const next = el("button", { class: "lb-btn lb-next", type: "button", "aria-label": "Successiva", html: ICONS.next });
  const close = el("button", { class: "lb-btn lb-close", type: "button", "aria-label": "Chiudi", html: ICONS.close });
  const dialog = el("dialog", { class: "lightbox" }, el("div", { class: "lb-stage" }, img), caption, prev, next, close);
  document.body.append(dialog);

  const state = { items: [], index: 0 };
  const show = () => {
    const item = state.items[state.index];
    // Take the previous picture away at once, so it never lingers while the new one loads.
    img.removeAttribute("src");
    img.hidden = true;
    dialog.classList.add("loading");
    const pending = new Image();
    pending.onload = pending.onerror = () => {
      if (state.items[state.index] !== item) return; // the user already moved on
      img.src = item.src;
      img.hidden = false;
      dialog.classList.remove("loading");
    };
    pending.src = item.src;
    img.alt = item.caption ?? "";
    caption.textContent = item.caption ?? "";
    prev.hidden = next.hidden = state.items.length < 2;
  };
  const step = (delta) => {
    state.index = (state.index + delta + state.items.length) % state.items.length;
    show();
  };
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  close.onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.classList.contains("lb-stage")) dialog.close(); });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  lightbox = { dialog, state, show };
  return lightbox;
}

// items: [{ src, caption }]
export function openLightbox(items, index = 0) {
  const lb = ensureLightbox();
  lb.state.items = items;
  lb.state.index = index;
  lb.show();
  lb.dialog.showModal();
}

// ---------- boot ----------

const { page, title, eyebrow } = document.body.dataset;
document.body.prepend(renderTopbar(page), renderHero({ title, eyebrow, slim: page !== "live" }));
document.body.append(renderFooter());
fillHeroWeather();

export { fmt };
