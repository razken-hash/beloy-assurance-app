// Central application configuration.
export const CONFIG = Object.freeze({
  // Same origin by default (the backend serves this frontend). To run the frontend from another
  // dev server, add <meta name="kloy-api-base" content="http://127.0.0.1:4000"> to index.html.
  API_BASE: document.querySelector('meta[name="kloy-api-base"]')?.content ?? "",
  PROGRAM: "bmw-fr-ev",
  CURRENCY: "EUR",
  // Lowest monthly premium shown in the hero ("From €38.50 a month"), in minor units.
  HERO_FROM_MONTHLY: 3850,
  MODELS: Object.freeze(["i4", "i5", "i7", "iX1", "iX2", "iX3"]),
  DEFAULT_VEHICLE: Object.freeze({
    model_code: "i4",
    list_price: 5959000,
    delivery_date: "2027-06-04",
  }),
  DEFAULT_DRIVER: Object.freeze({
    claims_3y: 0,
    annual_km: 12000,
    parking: "street",
  }),
  ADDONS: Object.freeze(["WALLBOX", "CABLE", "BATTERY", "STRANDED", "GLASS"]),
  ICONS: Object.freeze({
    WALLBOX: "fa-plug-circle-bolt",
    CABLE: "fa-plug",
    BATTERY: "fa-battery-half",
    STRANDED: "fa-truck-pickup",
    GLASS: "fa-window-restore",
  }),
  STEPS: Object.freeze([
    { key: "vehicle", icon: "fa-car", next: "btn.next" },
    { key: "driver", icon: "fa-user", next: "btn.quote" },
    { key: "cover", icon: "fa-shield-halved", next: "btn.continue" },
    { key: "review", icon: "fa-file-lines", next: "btn.confirm" },
    { key: "payment", icon: "fa-receipt", next: "btn.done" },
    { key: "confirmation", icon: "fa-circle-check", next: null },
  ]),
});
