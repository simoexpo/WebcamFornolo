// Home page: the two webcams, the station readings, sun & moon, forecast.
import { $, authFetch, el, fmt, fmtWhen, ICONS, PLACE, describe, getForecast, getStation, isLogged, openLightbox } from "/js/site.js";
import { locale, t } from "/js/i18n.js";

const REFRESH_MS = 60_000;

const CAMS = [
  { id: 2, name: t("cam.west"), caption: t("cam.west.caption") },
  { id: 1, name: t("cam.north"), caption: t("cam.north.caption") },
];

// ---------- webcams ----------

const camSrc = (id) => `/api/webcam/${id}?t=${Date.now()}`;

function renderCam(cam) {
  const img = el("img", { id: `cam-${cam.id}`, alt: `${cam.name}: ${cam.caption}`, width: 1920, height: 1120 });
  const view = el("button", { class: "cam-view loading", type: "button", "aria-label": t("cam.enlarge", cam.name), "data-failed": t("cam.unavailable") },
    img,
    el("span", { class: "badge", html: "<i></i>LIVE" }),
  );

  let latest = 0;
  const load = () => {
    const request = ++latest; // a slower, older request must not overwrite a newer frame
    view.classList.add("loading");
    // Swap only once the new frame has arrived, so the old one stays visible meanwhile.
    const next = new Image();
    next.onload = () => {
      if (request !== latest) return;
      img.src = next.src;
      view.classList.remove("loading", "failed", "stale");
    };
    next.onerror = () => {
      if (request !== latest) return;
      view.classList.remove("loading");
      // No frame at all: say so. An old frame still showing: drop the LIVE badge.
      view.classList.add(img.src ? "stale" : "failed");
    };
    next.src = camSrc(cam.id);
  };

  // Open with the frames already on the page: they are in the browser cache, so they show instantly.
  view.onclick = () => openLightbox(
    CAMS.map((c) => ({ src: document.getElementById(`cam-${c.id}`)?.src || camSrc(c.id), caption: `${c.name} — ${c.caption}` })),
    CAMS.indexOf(cam),
  );

  const expand = el("button", { class: "icon-btn", type: "button", title: t("cam.fullscreen"), "aria-label": t("cam.enlarge", cam.name), html: ICONS.expand, onclick: view.onclick });
  const actions = el("div", { class: "cam-actions" }, expand);

  if (isLogged()) {
    const reset = el("button", { class: "btn warn small", type: "button" }, t("cam.restart"));
    reset.onclick = async () => {
      if (!confirm(t("cam.restartConfirm", cam.name))) return;
      reset.disabled = true;
      reset.textContent = t("wait");
      const res = await authFetch(`/api/webcam/${cam.id}/reset`, { method: "POST" });
      alert(res?.ok ? t("cam.restarted") : t("cam.restartFailed"));
      reset.disabled = false;
      reset.textContent = t("cam.restart");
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

function stat(icon, label, value, unit, sub) {
  return el("div", { class: "stat" },
    el("dt", { html: `${ICONS[icon]}${label}` }),
    el("dd", { html: `${value}<small>${unit}</small>${sub ? `<span class="sub">${sub}</span>` : ""}` }),
  );
}

async function renderStats() {
  // Our own readings first: they must not wait for the wind, which comes from elsewhere.
  const station = await getStation();
  const out = station?.outdoor_weather_data;
  if (typeof out?.temperature !== "number") {
    $("#updated").textContent = t("stat.unreachable");
    return;
  }
  $("#stats").replaceChildren(
    stat("temp", t("stat.temp"), fmt(out.temperature, 1), "°C",
      out.min_temp != null ? `<span class="range"><span>min ${fmt(out.min_temp, 1)}°</span><span>max ${fmt(out.max_temp, 1)}°</span></span>` : ""),
    stat("drop", t("stat.humidity"), fmt(out.humidity), "%"),
    stat("dew", t("stat.dew"), fmt(dewPoint(out.temperature, out.humidity), 1), "°C"),
    stat("rain", t("stat.rain"), fmt(out.rain, 1), out.rain == null ? "" : "mm", out.rain == null ? t("stat.noGauge") : ""),
    stat("gauge", t("stat.pressure"), fmt(station.indoor_weather_data?.pressure), "hPa"),
  );
  $("#stats").hidden = false;
  $("#updated").textContent = t("stat.updated", fmtWhen(station.time));

  const wind = (await getForecast())?.current;
  if (typeof wind?.wind_speed_10m !== "number") return;
  const from = typeof wind.wind_direction_10m === "number" ? t("compass")[Math.round(wind.wind_direction_10m / 45) % 8] : null;
  $("#stats").append(stat("wind", t("stat.wind"), fmt(wind.wind_speed_10m), "km/h", t("stat.windSub", from, fmt(wind.wind_gusts_10m))));
  $("#updated").textContent += ` ${t("stat.estimates")}`;
}

// ---------- sun & moon ----------

const MOON_EMOJI = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];

function moonPhase(date = new Date()) {
  const SYNODIC = 29.530588853;
  const age = (((date - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000) % SYNODIC + SYNODIC) % SYNODIC;
  const phase = Math.round((age / SYNODIC) * 8) % 8;
  const [emoji, name] = [MOON_EMOJI[phase], t("moon")[phase]];
  const lit = Math.round(((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100);
  return { emoji, name, lit };
}

function sunArc(fraction) {
  const progress = Math.min(Math.max(fraction, 0), 1);
  const x = 150 - 130 * Math.cos(Math.PI * progress);
  const y = 82 - 70 * Math.sin(Math.PI * progress);
  const up = fraction > 0 && fraction < 1;
  return `<svg class="sun-arc" viewBox="0 0 300 96" role="img" aria-label="${t("sun.path")}">
    <path d="M20 82 A130 70 0 0 1 280 82" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 5"/>
    <path d="M8 82h284" stroke="currentColor" stroke-width="1.5"/>
    ${up ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#f2a93b"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="#f2a93b" opacity=".25"/>` : ""}
  </svg>`;
}

async function renderSky() {
  const forecast = await getForecast();
  const moon = moonPhase();
  const rows = [[t("sun.moon"), `${moon.emoji} ${moon.name} · ${moon.lit}%`]];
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
        el("div", {}, el("span", {}, t("sun.rise")), el("b", {}, sunrise.slice(11))),
        el("div", {}, el("span", {}, t("sun.set")), el("b", {}, sunset.slice(11))),
      ),
    );
    rows.unshift(
      [t("sun.daylight"), t("sun.duration", Math.floor(length / 60), length % 60)],
      [t("sun.tomorrow"), delta === 0 ? t("sun.same") : t(delta > 0 ? "sun.more" : "sun.less", Math.abs(delta))],
    );
  }

  sky.append(el("dl", { class: "sky-rows" }, ...rows.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, v)))));
}

// ---------- forecast ----------

async function renderForecast() {
  const daily = (await getForecast())?.daily;
  const list = $("#forecast");
  if (!daily) {
    list.replaceWith(el("p", { class: "credit" }, t("fc.unavailable")));
    return;
  }
  // Skip today: the station above already tells what is happening now.
  for (let i = 1; i < daily.time.length; i++) {
    const { icon, text } = describe(daily.weather_code[i]);
    const day = new Date(`${daily.time[i]}T12:00`).toLocaleDateString(locale, { weekday: "short", day: "numeric" });
    const snow = daily.snowfall_sum[i];
    const rain = daily.precipitation_sum[i];
    const extra = snow > 0 ? ` <em>· ${t("fc.snow", fmt(snow, 1))}</em>` : rain > 0 ? ` <em>· ${fmt(rain, 1)} mm</em>` : "";
    list.append(el("li", {},
      el("span", { class: "day" }, i === 1 ? t("fc.tomorrow") : day),
      el("span", { html: icon }),
      el("span", { class: "desc", html: `${text}${extra}` }),
      el("span", { class: "temps", html: `${fmt(daily.temperature_2m_max[i])}°<span>${fmt(daily.temperature_2m_min[i])}°</span>` }),
    ));
  }
}

renderStats();
renderSky();
renderForecast();
