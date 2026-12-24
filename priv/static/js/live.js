// Home page: the two webcams, the station readings, sun & moon, forecast.
import { $, el, fmt, fmtTime, ICONS, PLACE, authHeaders, describe, getForecast, getStation, isLogged, openLightbox } from "/js/site.js";

const REFRESH_MS = 60_000;

const CAMS = [
  { id: 2, name: "Webcam Ovest", caption: "La piazzetta di Fornolo, sullo sfondo il campanile di Chiesiola" },
  { id: 1, name: "Webcam Nord", caption: "La valle dell'Anzola" },
];

// ---------- webcams ----------

const camSrc = (id) => `/api/webcam/${id}?t=${Date.now()}`;

function renderCam(cam) {
  const img = el("img", { id: `cam-${cam.id}`, alt: `${cam.name}: ${cam.caption}`, width: 1920, height: 1120 });
  const view = el("button", { class: "cam-view loading", type: "button", "aria-label": `Ingrandisci ${cam.name}` },
    img,
    el("span", { class: "badge", html: "<i></i>LIVE" }),
  );

  const load = () => {
    view.classList.add("loading");
    // Swap only once the new frame has arrived, so the old one stays visible meanwhile.
    const next = new Image();
    next.onload = () => { img.src = next.src; view.classList.remove("loading", "failed"); };
    next.onerror = () => { view.classList.remove("loading"); if (!img.src) view.classList.add("failed"); };
    next.src = camSrc(cam.id);
  };

  // Open with the frames already on the page: they are in the browser cache, so they show instantly.
  view.onclick = () => openLightbox(
    CAMS.map((c) => ({ src: document.getElementById(`cam-${c.id}`)?.src || camSrc(c.id), caption: `${c.name} — ${c.caption}` })),
    CAMS.indexOf(cam),
  );

  const refresh = el("button", { class: "icon-btn", type: "button", title: "Aggiorna", "aria-label": `Aggiorna ${cam.name}`, html: ICONS.refresh, onclick: load });
  const expand = el("button", { class: "icon-btn", type: "button", title: "Schermo intero", "aria-label": `Ingrandisci ${cam.name}`, html: ICONS.expand, onclick: view.onclick });
  const actions = el("div", { class: "cam-actions" }, refresh, expand);

  if (isLogged()) {
    const reset = el("button", { class: "btn warn small", type: "button" }, "Riavvia");
    reset.onclick = async () => {
      if (!confirm(`Riavviare la ${cam.name}?`)) return;
      reset.disabled = true;
      reset.textContent = "Attendi…";
      const res = await fetch(`/api/webcam/${cam.id}/reset`, { method: "POST", headers: authHeaders() }).catch(() => null);
      alert(res?.ok ? "Webcam riavviata." : "Riavvio non riuscito.");
      reset.disabled = false;
      reset.textContent = "Riavvia";
    };
    actions.prepend(reset);
  }

  load();
  setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });

  return el("figure", { class: "cam" },
    view,
    el("figcaption", {},
      el("div", { class: "cam-text" }, el("h3", {}, cam.name), el("p", {}, cam.caption)),
      actions,
    ),
  );
}

$("#cams").append(...CAMS.map(renderCam));

// ---------- station readings ----------

// Magnus formula.
function dewPoint(temp, humidity) {
  if (temp == null || !humidity) return null;
  const gamma = Math.log(humidity / 100) + (17.62 * temp) / (243.12 + temp);
  return (243.12 * gamma) / (17.62 - gamma);
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

function stat(icon, label, value, unit, sub) {
  return el("div", { class: "stat" },
    el("dt", { html: `${ICONS[icon]}${label}` }),
    el("dd", { html: `${value}<small>${unit}</small>${sub ? `<span class="sub">${sub}</span>` : ""}` }),
  );
}

async function renderStats() {
  const [station, forecast] = await Promise.all([getStation(), getForecast()]);
  const out = station?.outdoor_weather_data;
  if (!out) {
    $("#updated").textContent = "Stazione meteo non raggiungibile in questo momento.";
    return;
  }
  const wind = forecast?.current;
  const items = [
    stat("temp", "Temperatura", fmt(out.temperature, 1), "°C",
      out.min_temp != null ? `<span class="range"><span>min ${fmt(out.min_temp, 1)}°</span><span>max ${fmt(out.max_temp, 1)}°</span></span>` : ""),
    stat("drop", "Umidità", fmt(out.humidity), "%"),
    stat("dew", "Punto di rugiada", fmt(dewPoint(out.temperature, out.humidity), 1), "°C"),
    stat("rain", "Pioggia", fmt(out.rain, 1), out.rain == null ? "" : "mm", out.rain == null ? "pluviometro non disponibile" : ""),
    stat("gauge", "Pressione", fmt(station.indoor_weather_data?.pressure), "hPa"),
  ];
  if (wind) {
    items.push(stat("wind", "Vento", fmt(wind.wind_speed_10m), "km/h",
      `da ${COMPASS[Math.round(wind.wind_direction_10m / 45) % 8]} · raffiche ${fmt(wind.wind_gusts_10m)} · stimato`));
  }
  $("#stats").replaceChildren(...items);
  $("#stats").hidden = false;
  $("#updated").textContent =
    `Dati della nostra stazione meteo a Fornolo, aggiornati alle ${fmtTime(station.time)}.` +
    (wind ? " Cielo e vento sono stime di Open-Meteo, non misure della stazione." : "");
}

// ---------- sun & moon ----------

const MOON = [
  ["🌑", "Luna nuova"], ["🌒", "Luna crescente"], ["🌓", "Primo quarto"], ["🌔", "Gibbosa crescente"],
  ["🌕", "Luna piena"], ["🌖", "Gibbosa calante"], ["🌗", "Ultimo quarto"], ["🌘", "Luna calante"],
];

function moonPhase(date = new Date()) {
  const SYNODIC = 29.530588853;
  const age = (((date - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000) % SYNODIC + SYNODIC) % SYNODIC;
  const [emoji, name] = MOON[Math.round((age / SYNODIC) * 8) % 8];
  const lit = Math.round(((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100);
  return { emoji, name, lit };
}

function sunArc(fraction) {
  const t = Math.min(Math.max(fraction, 0), 1);
  const x = 150 - 130 * Math.cos(Math.PI * t);
  const y = 82 - 70 * Math.sin(Math.PI * t);
  const up = fraction > 0 && fraction < 1;
  return `<svg class="sun-arc" viewBox="0 0 300 96" role="img" aria-label="Percorso del sole">
    <path d="M20 82 A130 70 0 0 1 280 82" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 5"/>
    <path d="M8 82h284" stroke="currentColor" stroke-width="1.5"/>
    ${up ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#f2a93b"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="#f2a93b" opacity=".25"/>` : ""}
  </svg>`;
}

async function renderSky() {
  const forecast = await getForecast();
  const moon = moonPhase();
  const rows = [["Luna", `${moon.emoji} ${moon.name} · ${moon.lit}%`]];
  const sky = $("#sky");

  if (forecast?.daily) {
    // Open-Meteo returns local wall-clock times for Fornolo; compare in the same terms.
    const [sunrise, sunset] = [forecast.daily.sunrise[0], forecast.daily.sunset[0]];
    const minutes = (iso) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
    const now = new Date().toLocaleTimeString("en-GB", { timeZone: PLACE.timezone, hour: "2-digit", minute: "2-digit" });
    const nowMin = Number(now.slice(0, 2)) * 60 + Number(now.slice(3, 5));
    const length = minutes(sunset) - minutes(sunrise);
    const tomorrow = minutes(forecast.daily.sunset[1]) - minutes(forecast.daily.sunrise[1]);
    const delta = tomorrow - length;

    sky.append(
      el("div", { html: sunArc((nowMin - minutes(sunrise)) / length) }),
      el("div", { class: "sun-times" },
        el("div", {}, el("span", {}, "Alba"), el("b", {}, sunrise.slice(11))),
        el("div", {}, el("span", {}, "Tramonto"), el("b", {}, sunset.slice(11))),
      ),
    );
    rows.unshift(
      ["Ore di luce", `${Math.floor(length / 60)} h ${length % 60} min`],
      ["Domani", delta === 0 ? "stessa durata" : `${Math.abs(delta)} min ${delta > 0 ? "in più" : "in meno"}`],
    );
  }

  sky.append(el("dl", { class: "sky-rows" }, ...rows.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, v)))));
}

// ---------- forecast ----------

async function renderForecast() {
  const daily = (await getForecast())?.daily;
  const list = $("#forecast");
  if (!daily) {
    list.replaceWith(el("p", { class: "credit" }, "Previsioni non disponibili in questo momento."));
    return;
  }
  // Skip today: the station above already tells what is happening now.
  for (let i = 1; i < daily.time.length; i++) {
    const { icon, text } = describe(daily.weather_code[i]);
    const day = new Date(`${daily.time[i]}T12:00`).toLocaleDateString("it-IT", { weekday: "short", day: "numeric" });
    const snow = daily.snowfall_sum[i];
    const rain = daily.precipitation_sum[i];
    const extra = snow > 0 ? ` <em>· ${fmt(snow, 1)} cm neve</em>` : rain > 0 ? ` <em>· ${fmt(rain, 1)} mm</em>` : "";
    list.append(el("li", {},
      el("span", { class: "day" }, i === 1 ? "Domani" : day),
      el("span", { html: icon }),
      el("span", { class: "desc", html: `${text}${extra}` }),
      el("span", { class: "temps", html: `${fmt(daily.temperature_2m_max[i])}°<span>${fmt(daily.temperature_2m_min[i])}°</span>` }),
    ));
  }
}

renderStats();
renderSky();
renderForecast();
