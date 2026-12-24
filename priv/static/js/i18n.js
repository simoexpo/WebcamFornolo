// Languages: Italian (default), English, French.
//
// - Text written in the HTML pages is Italian; elements marked with data-i18n (plain text) or
//   data-i18n-html (text with links) are swapped for the entry of the same key in PAGE_TEXT.
// - Text produced by the scripts comes from MESSAGES through t().
//
// To add a language: add it to LANGUAGES, then add its block to PAGE_TEXT and MESSAGES.

export const LANGUAGES = {
  it: { locale: "it-IT", name: "Italiano" },
  en: { locale: "en-GB", name: "English" },
  fr: { locale: "fr-FR", name: "Français" },
};
const DEFAULT = "it";
const STORAGE_KEY = "lang";

// localStorage throws when the browser blocks site data; the site must still work then.
export const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* not remembered */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* nothing to remove */ } },
};

const supported = (code) => Object.keys(LANGUAGES).includes(code);

function detect() {
  // A link can force a language: /index.html?lang=fr. The parameter is then dropped from the
  // address, so that it does not override a later choice made with the switch.
  const url = new URL(location.href);
  const asked = url.searchParams.get("lang");
  if (asked != null) {
    url.searchParams.delete("lang");
    history.replaceState(null, "", url);
    if (supported(asked)) {
      storage.set(STORAGE_KEY, asked);
      return asked;
    }
  }
  const saved = storage.get(STORAGE_KEY);
  if (supported(saved)) return saved;
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag?.slice(0, 2).toLowerCase();
    if (supported(code)) return code;
  }
  return DEFAULT;
}

export const lang = detect();
export const locale = LANGUAGES[lang].locale;

export function setLang(code) {
  storage.set(STORAGE_KEY, code);
  // Without storage the choice travels in the address instead.
  if (storage.get(STORAGE_KEY) === code) location.reload();
  else location.search = `?lang=${code}`;
}

const OPEN_METEO = `<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>`;
const GITHUB = `<a href="https://github.com/simoexpo/WebcamFornolo" target="_blank" rel="noopener noreferrer">GitHub</a>`;
const mail = (text) => `<a href="mailto:webcamfornolo@gmail.com">${text}</a>`;

// Translations of the text written in the HTML pages (the Italian lives in the pages themselves).
const PAGE_TEXT = {
  en: {
    "title.gallery": "Gallery",
    "title.about": "The project",
    "title.login": "Sign in",
    "title.upload": "Upload photos",
    "eyebrow.live": "Live webcams and weather",
    "home.cams": "The webcams",
    "home.camsNote": "Images updated every 5 minutes.",
    "home.sky": "Sun and moon",
    "home.forecast": "Next few days",
    "home.credit": `Forecast and wind: ${OPEN_METEO}.`,
    "home.notice":
      "PLEASE NOTE: the images are broadcast live and are not kept as a historical archive. They are taken from " +
      "a distance that does not allow people's features to be recognised, as required by current privacy law.",
    "about.lead1": "An eye always open on Fornolo: two webcams and a weather station to see, from anywhere, what the weather is like in the village.",
    "about.lead2": `To report a problem or send us a photo, ${mail("write to us")}.`,
    "about.cams": "The webcams",
    "about.pi": "The small computers that take and send the images.",
    "about.c920": "The webcams pointing West and North.",
    "about.weather": "The weather data",
    "about.station": "Netatmo weather station",
    "about.stationDesc": "Temperature, humidity and pressure.",
    "about.gauge": "Netatmo rain gauge",
    "about.gaugeDesc": "Rainfall.",
    "about.credit": `The forecast for the next few days, the wind and the sunrise and sunset times come from ${OPEN_METEO}.`,
    "about.site": "The website",
    "about.code": `The code is public and available on ${GITHUB}.`,
    "login.password": "Password",
    "login.submit": "Sign in",
    "upload.add": "+ Add a file",
    "upload.remove": "− Remove the last one",
  },
  fr: {
    "title.gallery": "Galerie",
    "title.about": "Le projet",
    "title.login": "Connexion",
    "title.upload": "Ajouter des photos",
    "eyebrow.live": "Webcams et météo en direct",
    "home.cams": "Les webcams",
    "home.camsNote": "Images mises à jour toutes les 5 minutes.",
    "home.sky": "Soleil et lune",
    "home.forecast": "Prochains jours",
    "home.credit": `Prévisions et vent : ${OPEN_METEO}.`,
    "home.notice":
      "ATTENTION : les images sont diffusées en direct et ne constituent pas une archive historique. Les prises de vue " +
      "sont faites à une distance qui ne permet pas de reconnaître les traits des personnes, comme le prévoit la " +
      "réglementation en vigueur sur la vie privée.",
    "about.lead1": "Un regard toujours ouvert sur Fornolo : deux webcams et une station météo pour voir, d'où que l'on soit, le temps qu'il fait au village.",
    "about.lead2": `Pour signaler un problème ou nous envoyer une photo, ${mail("écrivez-nous")}.`,
    "about.cams": "Les webcams",
    "about.pi": "Les petits ordinateurs qui prennent et envoient les images.",
    "about.c920": "Les webcams orientées vers l'ouest et le nord.",
    "about.weather": "Les données météo",
    "about.station": "Station météo Netatmo",
    "about.stationDesc": "Température, humidité et pression.",
    "about.gauge": "Pluviomètre Netatmo",
    "about.gaugeDesc": "Précipitations.",
    "about.credit": `Les prévisions des prochains jours, le vent et les heures de lever et de coucher du soleil proviennent d'${OPEN_METEO}.`,
    "about.site": "Le site",
    "about.code": `Le code est public et disponible sur ${GITHUB}.`,
    "login.password": "Mot de passe",
    "login.submit": "Se connecter",
    "upload.add": "+ Ajouter un fichier",
    "upload.remove": "− Retirer le dernier",
  },
};

// Text produced by the scripts. Entries are strings, arrays, or functions for sentences with values in them.
const MESSAGES = {
  it: {
    "nav.live": "Live", "nav.gallery": "Galleria", "nav.upload": "Carica foto", "nav.about": "Il progetto",
    "nav.login": "Accedi", "nav.logout": "Esci", "nav.main": "Principale", "nav.menu": "Menu", "nav.language": "Lingua",
    place: "Comune di Bedonia (PR) · Alta Val Ceno",
    "footer.code": "Codice su GitHub",
    "lb.label": "Foto a schermo intero", "lb.prev": "Precedente", "lb.next": "Successiva", "lb.close": "Chiudi",
    wait: "Attendi…",

    "sky.clear": "Sereno", "sky.mostlyClear": "Poco nuvoloso", "sky.partly": "Parzialmente nuvoloso", "sky.overcast": "Coperto",
    "sky.fog": "Nebbia", "sky.rimeFog": "Nebbia con brina", "sky.drizzle": "Pioviggine", "sky.denseDrizzle": "Pioviggine fitta",
    "sky.freezingDrizzle": "Pioviggine gelata", "sky.lightRain": "Pioggia debole", "sky.rain": "Pioggia", "sky.heavyRain": "Pioggia forte",
    "sky.freezingRain": "Pioggia gelata", "sky.lightSnow": "Neve debole", "sky.snow": "Neve", "sky.heavySnow": "Neve forte",
    "sky.snowGrains": "Nevischio", "sky.showers": "Rovesci", "sky.heavyShowers": "Rovesci forti", "sky.snowShowers": "Rovesci di neve",
    "sky.storm": "Temporale", "sky.hailStorm": "Temporale con grandine",

    "cam.west": "Webcam Ovest", "cam.west.caption": "La piazzetta di Fornolo, sullo sfondo il campanile di Chiesiola",
    "cam.north": "Webcam Nord", "cam.north.caption": "La valle dell'Anzola",
    "cam.enlarge": (name) => `Ingrandisci ${name}`, "cam.fullscreen": "Schermo intero",
    "cam.restart": "Riavvia", "cam.restartConfirm": (name) => `Riavviare la ${name}?`,
    "cam.restarted": "Webcam riavviata.", "cam.restartFailed": "Riavvio non riuscito.", "cam.unavailable": "Immagine non disponibile",

    "stat.temp": "Temperatura", "stat.humidity": "Umidità", "stat.dew": "Punto di rugiada", "stat.rain": "Pioggia",
    "stat.pressure": "Pressione", "stat.wind": "Vento", "stat.noGauge": "pluviometro non disponibile",
    "stat.windSub": (dir, gusts) => `${dir ? `da ${dir} · ` : ""}raffiche ${gusts} km/h · stimato`,
    compass: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
    "stat.updated": (when) => `Dati della nostra stazione meteo a Fornolo. Ultimo aggiornamento: ${when}.`,
    "stat.estimates": "Cielo e vento sono stime di Open-Meteo, non misure della stazione.",
    "stat.unreachable": "Stazione meteo non raggiungibile in questo momento.",

    moon: ["Luna nuova", "Luna crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Luna calante"],
    "sun.path": "Percorso del sole", "sun.rise": "Alba", "sun.set": "Tramonto", "sun.daylight": "Ore di luce",
    "sun.duration": (h, m) => `${h} h ${m} min`, "sun.tomorrow": "Domani", "sun.same": "stessa durata",
    "sun.more": (n) => `${n} min in più`, "sun.less": (n) => `${n} min in meno`, "sun.moon": "Luna",

    "fc.tomorrow": "Domani", "fc.snow": (cm) => `${cm} cm neve`, "fc.unavailable": "Previsioni non disponibili in questo momento.",

    "gal.loading": "Caricamento…", "gal.end": "Fine delle foto.", "gal.empty": "Ancora nessuna foto.",
    "gal.error": "Non riesco a caricare le foto.", "gal.retry": "Riprova", "gal.open": "Apri foto",
    "gal.delete": "Elimina", "gal.deleteConfirm": "Eliminare questo file?", "gal.deleteFailed": "Eliminazione non riuscita.",

    "login.ok": "Accesso effettuato.", "login.bad": "Password non valida.",

    "up.media": "Foto o video", "up.desc": "Descrizione", "up.submit": "Carica",
    "up.uploading": (name) => `Caricamento di "${name}"…`, "up.done": (name) => `"${name}" caricato.`,
    "up.failed": (name) => `Caricamento di "${name}" non riuscito.`,
  },

  en: {
    "nav.live": "Live", "nav.gallery": "Gallery", "nav.upload": "Upload photos", "nav.about": "The project",
    "nav.login": "Sign in", "nav.logout": "Sign out", "nav.main": "Main", "nav.menu": "Menu", "nav.language": "Language",
    place: "Bedonia, province of Parma · Alta Val Ceno",
    "footer.code": "Code on GitHub",
    "lb.label": "Full-screen photo", "lb.prev": "Previous", "lb.next": "Next", "lb.close": "Close",
    wait: "Please wait…",

    "sky.clear": "Clear", "sky.mostlyClear": "Mostly clear", "sky.partly": "Partly cloudy", "sky.overcast": "Overcast",
    "sky.fog": "Fog", "sky.rimeFog": "Freezing fog", "sky.drizzle": "Drizzle", "sky.denseDrizzle": "Heavy drizzle",
    "sky.freezingDrizzle": "Freezing drizzle", "sky.lightRain": "Light rain", "sky.rain": "Rain", "sky.heavyRain": "Heavy rain",
    "sky.freezingRain": "Freezing rain", "sky.lightSnow": "Light snow", "sky.snow": "Snow", "sky.heavySnow": "Heavy snow",
    "sky.snowGrains": "Snow grains", "sky.showers": "Showers", "sky.heavyShowers": "Heavy showers", "sky.snowShowers": "Snow showers",
    "sky.storm": "Thunderstorm", "sky.hailStorm": "Thunderstorm with hail",

    "cam.west": "West webcam", "cam.west.caption": "Fornolo's little square, with the bell tower of Chiesiola in the background",
    "cam.north": "North webcam", "cam.north.caption": "The Anzola valley",
    "cam.enlarge": (name) => `Enlarge ${name}`, "cam.fullscreen": "Full screen",
    "cam.restart": "Restart", "cam.restartConfirm": (name) => `Restart the ${name}?`,
    "cam.restarted": "Webcam restarted.", "cam.restartFailed": "Restart failed.", "cam.unavailable": "Image not available",

    "stat.temp": "Temperature", "stat.humidity": "Humidity", "stat.dew": "Dew point", "stat.rain": "Rain",
    "stat.pressure": "Pressure", "stat.wind": "Wind", "stat.noGauge": "rain gauge not available",
    "stat.windSub": (dir, gusts) => `${dir ? `from ${dir} · ` : ""}gusts ${gusts} km/h · estimated`,
    compass: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
    "stat.updated": (when) => `Data from our weather station in Fornolo. Last updated: ${when}.`,
    "stat.estimates": "Sky and wind are Open-Meteo estimates, not station measurements.",
    "stat.unreachable": "The weather station cannot be reached right now.",

    moon: ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
    "sun.path": "Path of the sun", "sun.rise": "Sunrise", "sun.set": "Sunset", "sun.daylight": "Daylight",
    "sun.duration": (h, m) => `${h} h ${m} min`, "sun.tomorrow": "Tomorrow", "sun.same": "same length",
    "sun.more": (n) => `${n} min longer`, "sun.less": (n) => `${n} min shorter`, "sun.moon": "Moon",

    "fc.tomorrow": "Tomorrow", "fc.snow": (cm) => `${cm} cm snow`, "fc.unavailable": "The forecast is not available right now.",

    "gal.loading": "Loading…", "gal.end": "No more photos.", "gal.empty": "No photos yet.",
    "gal.error": "The photos could not be loaded.", "gal.retry": "Try again", "gal.open": "Open photo",
    "gal.delete": "Delete", "gal.deleteConfirm": "Delete this file?", "gal.deleteFailed": "Could not delete the file.",

    "login.ok": "Signed in.", "login.bad": "Wrong password.",

    "up.media": "Photo or video", "up.desc": "Description", "up.submit": "Upload",
    "up.uploading": (name) => `Uploading "${name}"…`, "up.done": (name) => `"${name}" uploaded.`,
    "up.failed": (name) => `Could not upload "${name}".`,
  },

  fr: {
    "nav.live": "En direct", "nav.gallery": "Galerie", "nav.upload": "Ajouter des photos", "nav.about": "Le projet",
    "nav.login": "Connexion", "nav.logout": "Déconnexion", "nav.main": "Principal", "nav.menu": "Menu", "nav.language": "Langue",
    place: "Bedonia, province de Parme · Alta Val Ceno",
    "footer.code": "Code sur GitHub",
    "lb.label": "Photo en plein écran", "lb.prev": "Précédente", "lb.next": "Suivante", "lb.close": "Fermer",
    wait: "Patientez…",

    "sky.clear": "Dégagé", "sky.mostlyClear": "Peu nuageux", "sky.partly": "Partiellement nuageux", "sky.overcast": "Couvert",
    "sky.fog": "Brouillard", "sky.rimeFog": "Brouillard givrant", "sky.drizzle": "Bruine", "sky.denseDrizzle": "Bruine forte",
    "sky.freezingDrizzle": "Bruine verglaçante", "sky.lightRain": "Pluie faible", "sky.rain": "Pluie", "sky.heavyRain": "Pluie forte",
    "sky.freezingRain": "Pluie verglaçante", "sky.lightSnow": "Neige faible", "sky.snow": "Neige", "sky.heavySnow": "Neige forte",
    "sky.snowGrains": "Neige en grains", "sky.showers": "Averses", "sky.heavyShowers": "Fortes averses", "sky.snowShowers": "Averses de neige",
    "sky.storm": "Orage", "sky.hailStorm": "Orage avec grêle",

    "cam.west": "Webcam Ouest", "cam.west.caption": "La petite place de Fornolo, avec le clocher de Chiesiola en arrière-plan",
    "cam.north": "Webcam Nord", "cam.north.caption": "La vallée de l'Anzola",
    "cam.enlarge": (name) => `Agrandir ${name}`, "cam.fullscreen": "Plein écran",
    "cam.restart": "Redémarrer", "cam.restartConfirm": (name) => `Redémarrer la ${name} ?`,
    "cam.restarted": "Webcam redémarrée.", "cam.restartFailed": "Le redémarrage a échoué.", "cam.unavailable": "Image non disponible",

    "stat.temp": "Température", "stat.humidity": "Humidité", "stat.dew": "Point de rosée", "stat.rain": "Pluie",
    "stat.pressure": "Pression", "stat.wind": "Vent", "stat.noGauge": "pluviomètre non disponible",
    "stat.windSub": (dir, gusts) => `${dir ? `de ${dir} · ` : ""}rafales ${gusts} km/h · estimé`,
    compass: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
    "stat.updated": (when) => `Données de notre station météo à Fornolo. Dernière mise à jour : ${when}.`,
    "stat.estimates": "Le ciel et le vent sont des estimations d'Open-Meteo, pas des mesures de la station.",
    "stat.unreachable": "La station météo est injoignable pour le moment.",

    moon: ["Nouvelle lune", "Premier croissant", "Premier quartier", "Gibbeuse croissante", "Pleine lune", "Gibbeuse décroissante", "Dernier quartier", "Dernier croissant"],
    "sun.path": "Trajectoire du soleil", "sun.rise": "Lever", "sun.set": "Coucher", "sun.daylight": "Durée du jour",
    "sun.duration": (h, m) => `${h} h ${m} min`, "sun.tomorrow": "Demain", "sun.same": "même durée",
    "sun.more": (n) => `${n} min de plus`, "sun.less": (n) => `${n} min de moins`, "sun.moon": "Lune",

    "fc.tomorrow": "Demain", "fc.snow": (cm) => `${cm} cm de neige`, "fc.unavailable": "Les prévisions ne sont pas disponibles pour le moment.",

    "gal.loading": "Chargement…", "gal.end": "Fin des photos.", "gal.empty": "Pas encore de photos.",
    "gal.error": "Impossible de charger les photos.", "gal.retry": "Réessayer", "gal.open": "Ouvrir la photo",
    "gal.delete": "Supprimer", "gal.deleteConfirm": "Supprimer ce fichier ?", "gal.deleteFailed": "La suppression a échoué.",

    "login.ok": "Connexion réussie.", "login.bad": "Mot de passe incorrect.",

    "up.media": "Photo ou vidéo", "up.desc": "Description", "up.submit": "Envoyer",
    "up.uploading": (name) => `Envoi de « ${name} »…`, "up.done": (name) => `« ${name} » envoyé.`,
    "up.failed": (name) => `L'envoi de « ${name} » a échoué.`,
  },
};

// Looks a message up in the current language, falling back to Italian.
export function t(key, ...args) {
  const entry = MESSAGES[lang][key] ?? MESSAGES[DEFAULT][key] ?? key;
  return typeof entry === "function" ? entry(...args) : entry;
}

// Translation of a piece of page text, or null when the Italian in the page should stay.
export const pageText = (key) => PAGE_TEXT[lang]?.[key] ?? null;

// Swaps the Italian written in the page for the current language.
export function translatePage(root = document) {
  document.documentElement.lang = lang;
  if (lang === DEFAULT) return;
  for (const node of root.querySelectorAll("[data-i18n]")) {
    const text = pageText(node.dataset.i18n);
    if (text != null) node.textContent = text;
  }
  for (const node of root.querySelectorAll("[data-i18n-html]")) {
    const html = pageText(node.dataset.i18nHtml);
    if (html != null) node.innerHTML = html;
  }
}
