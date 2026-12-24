// Shared shell for every page: top bar, hero, footer, auth, weather, lightbox.
// Plain ES modules, no dependencies, no build step.

import { LANGUAGES, lang, locale, pageText, setLang, storage, t, translatePage } from "/js/i18n.js";

export const PLACE = {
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
  menu: svg(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
  close: svg(`<path d="M6 6l12 12M18 6L6 18"/>`),
  prev: svg(`<path d="M15 5l-7 7 7 7"/>`),
  next: svg(`<path d="M9 5l7 7-7 7"/>`),
  expand: svg(`<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>`),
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

// Formats a number for display. Anything that is not a number becomes a dash: the result is
// placed in the page as HTML, so text coming from an API must never pass through.
export function fmt(value, digits = 0) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const options = { minimumFractionDigits: digits, maximumFractionDigits: digits };
  try {
    return value.toLocaleString(locale, { ...options, signDisplay: "negative" }); // no "-0"
  } catch {
    return value.toLocaleString(locale, options); // Safari before 15.4
  }
}

// Time in Fornolo, with the day in front when it is not today.
export function fmtWhen(date) {
  const when = new Date(date);
  if (Number.isNaN(when.getTime())) return "—";
  const day = (d) => d.toLocaleDateString("en-CA", { timeZone: PLACE.timezone });
  const time = { hour: "2-digit", minute: "2-digit", timeZone: PLACE.timezone };
  return day(when) === day(new Date())
    ? when.toLocaleTimeString(locale, time)
    : when.toLocaleString(locale, { day: "numeric", month: "short", ...time });
}

// Gives up on a request that hangs. Undefined (no limit) on browsers without AbortSignal.timeout.
const timeout = (ms) => AbortSignal.timeout?.(ms);

// ---------- auth (admin only) ----------

const TOKEN_KEY = "token";
const getToken = () => storage.get(TOKEN_KEY);
// Only says that a token is stored: the server decides whether it is still valid (see authFetch).
export const isLogged = () => getToken() != null;
const authHeaders = () => ({ authorization: `Bearer ${getToken()}` });

// A request as the admin. Returns the response, or null when the network fails. Tokens expire
// after an hour and at every restart of the server: when one is refused, sign in again.
export async function authFetch(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { ...options.headers, ...authHeaders() } }).catch(() => null);
  if (res?.status === 401) {
    storage.remove(TOKEN_KEY);
    location.href = "/login.html";
  }
  return res;
}

export async function login(password) {
  const body = new FormData();
  body.append("password", password);
  const res = await fetch("/api/login", { method: "POST", body });
  if (!res.ok) return false;
  storage.set(TOKEN_KEY, (await res.json()).token);
  return true;
}

async function logout() {
  await fetch("/api/logout", { method: "POST", headers: authHeaders() }).catch(() => {});
  storage.remove(TOKEN_KEY);
  location.href = "/index.html";
}

// ---------- page shell ----------

const PAGES = [
  { id: "live", href: "/index.html" },
  { id: "gallery", href: "/gallery.html" },
  { id: "upload", href: "/upload.html", admin: true },
  { id: "about", href: "/about.html" },
];

function renderTopbar(current) {
  const nav = el("nav", { class: "nav", id: "nav", "aria-label": t("nav.main") });
  for (const page of PAGES) {
    if (page.admin && !isLogged()) continue;
    nav.append(el("a", { href: page.href, "aria-current": page.id === current ? "page" : null }, t(`nav.${page.id}`)));
  }
  nav.append(
    isLogged()
      ? el("button", { type: "button", onclick: logout }, t("nav.logout"))
      : el("a", { href: "/login.html", "aria-current": current === "login" ? "page" : null }, t("nav.login")),
  );

  // Language switch: the current one is marked, the others reload the page in that language.
  nav.append(el("div", { class: "lang", role: "group", "aria-label": t("nav.language") },
    ...Object.keys(LANGUAGES).map((code) =>
      el("button", {
        type: "button", lang: code, title: LANGUAGES[code].name, "aria-label": LANGUAGES[code].name,
        "aria-pressed": String(code === lang), onclick: () => code !== lang && setLang(code),
      }, code.toUpperCase())),
  ));

  const toggle = el("button", {
    class: "menu-btn", type: "button", "aria-controls": "nav", "aria-expanded": "false", "aria-label": t("nav.menu"),
    html: ICONS.menu,
    onclick: () => toggle.setAttribute("aria-expanded", String(nav.classList.toggle("open"))),
  });

  return el("div", { class: "topbar" },
    el("div", { class: "wrap" },
      el("a", { class: "brand", href: "/index.html" }, "Webcam Fornolo"),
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
  if (!winter) {
    img.src = "/img/fornolo-bg.jpg";
    return img;
  }
  // Two different crops, chosen by layout and not by pixel density: the wide panorama on
  // large screens, a closer view of the village (and a lighter file) on phones and tablets.
  img.src = "/img/snow-bg-small.jpg";
  return el("picture", {}, el("source", { media: "(min-width: 1000px)", srcset: "/img/snow-bg-3840.jpg" }), img);
}

function renderHero({ title, eyebrow }) {
  return el("header", { class: "hero" },
    heroImage(),
    el("div", { class: "wrap" },
      el("div", {},
        el("p", { class: "eyebrow" }, eyebrow),
        el("h1", {}, title),
        el("p", { class: "place" }, t("place")),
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
      el("a", { href: REPO, target: "_blank", rel: "noopener noreferrer", html: `${ICONS.github}<span>${t("footer.code")}</span>` }),
    ),
  );
}

// ---------- weather ----------

// WMO weather interpretation codes -> [icon, message key]
const WMO = {
  0: ["sun", "clear"], 1: ["sun", "mostlyClear"], 2: ["partly", "partly"], 3: ["cloud", "overcast"],
  45: ["fog", "fog"], 48: ["fog", "rimeFog"],
  51: ["rain", "drizzle"], 53: ["rain", "drizzle"], 55: ["rain", "denseDrizzle"],
  56: ["rain", "freezingDrizzle"], 57: ["rain", "freezingDrizzle"],
  61: ["rain", "lightRain"], 63: ["rain", "rain"], 65: ["rain", "heavyRain"],
  66: ["rain", "freezingRain"], 67: ["rain", "freezingRain"],
  71: ["snow", "lightSnow"], 73: ["snow", "snow"], 75: ["snow", "heavySnow"], 77: ["snow", "snowGrains"],
  80: ["rain", "showers"], 81: ["rain", "showers"], 82: ["rain", "heavyShowers"],
  85: ["snow", "snowShowers"], 86: ["snow", "snowShowers"],
  95: ["storm", "storm"], 96: ["storm", "hailStorm"], 99: ["storm", "hailStorm"],
};

export function describe(code, isDay = true) {
  const [icon, key] = WMO[code] ?? ["cloud", null];
  return { icon: !isDay && icon === "sun" ? ICONS.moon : ICONS[icon], text: key ? t(`sky.${key}`) : "—" };
}

// Our own station (Netatmo), through the site's API.
let stationPromise;
export function getStation() {
  stationPromise ??= fetch("/api/weather", { signal: timeout(15_000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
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
  forecastPromise ??= fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: timeout(10_000) })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  return forecastPromise;
}

async function fillHeroWeather() {
  // Our own reading first: it must not wait for the sky condition, which comes from elsewhere.
  const outdoor = (await getStation())?.outdoor_weather_data;
  if (typeof outdoor?.temperature !== "number") return;

  $("#now-temp").innerHTML = `${fmt(outdoor.temperature, 1)}<sup>°C</sup>`;
  if (outdoor.min_temp != null) {
    $("#now-meta").innerHTML = `<span class="range"><span>min ${fmt(outdoor.min_temp, 1)}°</span><span>max ${fmt(outdoor.max_temp, 1)}°</span></span>`;
  }
  $("#now").hidden = false;

  const current = (await getForecast())?.current;
  if (!current) return;
  const sky = describe(current.weather_code, current.is_day === 1);
  $("#now-icon").innerHTML = sky.icon;
  $("#now-meta").prepend(el("strong", {}, sky.text));
}

// ---------- lightbox ----------

let lightbox;
function ensureLightbox() {
  if (lightbox) return lightbox;
  const img = el("img", { alt: "" });
  const caption = el("p", { class: "lb-caption" });
  const prev = el("button", { class: "lb-btn lb-prev", type: "button", "aria-label": t("lb.prev"), html: ICONS.prev });
  const next = el("button", { class: "lb-btn lb-next", type: "button", "aria-label": t("lb.next"), html: ICONS.next });
  const close = el("button", { class: "lb-btn lb-close", type: "button", "aria-label": t("lb.close"), html: ICONS.close });
  const dialog = el("dialog", { class: "lightbox", "aria-label": t("lb.label") }, el("div", { class: "lb-stage" }, img), caption, prev, next, close);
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

translatePage();
const { page } = document.body.dataset;
// The Italian title and eyebrow are in the page; other languages come from the dictionaries.
const title = pageText(`title.${page}`) ?? document.body.dataset.title;
const eyebrow = pageText(`eyebrow.${page}`) ?? document.body.dataset.eyebrow;
document.title = `Webcam Fornolo | ${page === "live" ? eyebrow : title}`;
document.body.prepend(renderTopbar(page), renderHero({ title, eyebrow }));
document.body.append(renderFooter());
fillHeroWeather();
// The page was kept hidden until its header was in place (see the script in each page's head).
document.documentElement.classList.remove("booting");
