/**
 * Analítica propia de FSV Search (sin servicios de terceros): visitas al sitio público y a la app, y eventos de
 * conversión (auditoría gratis, registro, proyecto, checkout, pago). No guarda IP ni correo: el visitante es un id
 * aleatorio que genera el navegador. Los bots y las visitas del equipo (administradores de la instancia) no cuentan.
 */
import { db } from "./db";
import { isInstanceAdmin, userFromRequest } from "./auth";

const BOT_RE =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python|java\/|go-http|axios|node-fetch|undici|postman|insomnia|httpclient|okhttp|scrapy|phantom|selenium|puppeteer|playwright|chrome-lighthouse|semrush|ahrefs|mj12|dotbot|petalbot|yandex|baiduspider|sogou|exabot|seznam|applebot|duckduckbot|bytespider|gptbot|claudebot|perplexity|ccbot|amazonbot/i;

export const isBot = (ua: string | null | undefined) => !ua || ua.length < 20 || BOT_RE.test(ua);

/** Dispositivo, navegador y sistema desde el User-Agent (suficiente para métricas; sin librerías). */
export function parseUa(ua: string): { device: string; browser: string; os: string } {
  const device = /ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua) ? "tablet" : /mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua) ? "móvil" : "escritorio";
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /samsungbrowser/i.test(ua)
        ? "Samsung Internet"
        : /firefox|fxios/i.test(ua)
          ? "Firefox"
          : /chrome|crios/i.test(ua)
            ? "Chrome"
            : /safari/i.test(ua)
              ? "Safari"
              : "Otro";
  const os = /windows/i.test(ua) ? "Windows" : /iphone|ipad|ipod/i.test(ua) ? "iOS" : /android/i.test(ua) ? "Android" : /mac os x|macintosh/i.test(ua) ? "macOS" : /cros/i.test(ua) ? "ChromeOS" : /linux/i.test(ua) ? "Linux" : "Otro";
  return { device, browser, os };
}

/** País: cabecera de geolocalización del proxy/CDN si existe (Cloudflare, Vercel…); si no, la región del idioma del navegador (es-CL → CL). */
export function countryOf(h: Headers): string | null {
  const geo = h.get("cf-ipcountry") ?? h.get("x-vercel-ip-country") ?? h.get("x-country-code") ?? h.get("x-geo-country");
  if (geo && /^[A-Z]{2}$/i.test(geo) && !/^(XX|T1)$/i.test(geo)) return geo.toUpperCase();
  const lang = h.get("accept-language") ?? "";
  const m = lang.match(/^[a-z]{2,3}-([A-Z]{2})\b/i);
  return m ? m[1].toUpperCase() : null;
}

/** Dominio de referencia limpio; null si es el mismo sitio (navegación interna) o no es una URL. */
export function referrerHost(ref: unknown, ownHost: string | null): string | null {
  if (typeof ref !== "string" || !ref) return null;
  try {
    const u = new URL(ref);
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (ownHost && host === ownHost.replace(/^www\./, "").split(":")[0].toLowerCase()) return null;
    return host.slice(0, 120);
  } catch {
    return null;
  }
}

/** Nombre de la fuente para agrupar: utm_source o el dominio de referencia, normalizado (google.cl → google). */
export function sourceName(utmSource: string | null | undefined, ref: string | null | undefined): string {
  if (utmSource) return utmSource.toLowerCase().slice(0, 60);
  if (!ref) return "directo";
  if (/(^|\.)google\./.test(ref)) return "google";
  if (/(^|\.)bing\.com$/.test(ref)) return "bing";
  if (/duckduckgo\.com$/.test(ref)) return "duckduckgo";
  if (/(^|\.)yahoo\./.test(ref)) return "yahoo";
  if (/(^|\.)(facebook\.com|fb\.com|l\.facebook\.com|m\.facebook\.com)$/.test(ref)) return "facebook";
  if (/instagram\.com$/.test(ref)) return "instagram";
  if (/(^|\.)(t\.co|twitter\.com|x\.com)$/.test(ref)) return "x";
  if (/linkedin\.com$|lnkd\.in$/.test(ref)) return "linkedin";
  if (/youtube\.com$|youtu\.be$/.test(ref)) return "youtube";
  if (/tiktok\.com$/.test(ref)) return "tiktok";
  if (/chatgpt\.com$|openai\.com$/.test(ref)) return "chatgpt";
  if (/perplexity\.ai$/.test(ref)) return "perplexity";
  if (/claude\.ai$/.test(ref)) return "claude";
  return ref;
}

const clip = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

export type BeaconBody = {
  /** ruta (sin dominio) */
  p?: unknown;
  /** document.referrer */
  r?: unknown;
  /** id del visitante y de la sesión (aleatorios, del navegador) */
  v?: unknown;
  s?: unknown;
  /** primera vista de la sesión */
  e?: unknown;
  /** parámetros UTM de la URL */
  us?: unknown;
  um?: unknown;
  uc?: unknown;
  ut?: unknown;
};

/** Ruta normalizada para agrupar: sin query ni hash; los ids de proyecto se agrupan (/p/:id/audit). */
export function normPath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/")) return null;
  let p = raw.split(/[?#]/)[0].slice(0, 300);
  p = p.replace(/^\/p\/[a-z0-9]{20,40}(?=\/|$)/i, "/p/:id").replace(/(\/content\/)[a-z0-9]{20,40}$/i, "$1:cid");
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

const APP_RE = /^\/(app|p\/|admin|setup)/;

/** Registra una vista. Devuelve el motivo si no se guarda (bot, equipo, datos inválidos). */
export async function recordPageView(req: Request, b: BeaconBody): Promise<{ ok: boolean; skipped?: string }> {
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return { ok: false, skipped: "bot" };
  const path = normPath(b.p);
  const visitorId = typeof b.v === "string" && ID_RE.test(b.v) ? b.v : null;
  const sessionId = typeof b.s === "string" && ID_RE.test(b.s) ? b.s : null;
  if (!path || !visitorId || !sessionId) return { ok: false, skipped: "invalid" };
  if (path.startsWith("/api/")) return { ok: false, skipped: "invalid" };
  const user = await userFromRequest(req).catch(() => null);
  if (user && (await isInstanceAdmin(user.id))) return { ok: false, skipped: "team" };
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const { device, browser, os } = parseUa(ua);
  await db.pageView.create({
    data: {
      area: APP_RE.test(path) ? "app" : "site",
      path,
      visitorId,
      sessionId,
      entry: b.e === true || b.e === 1,
      referrer: referrerHost(b.r, host),
      utmSource: clip(b.us, 60)?.toLowerCase() ?? null,
      utmMedium: clip(b.um, 60)?.toLowerCase() ?? null,
      utmCampaign: clip(b.uc, 100),
      utmTerm: clip(b.ut, 100),
      country: countryOf(req.headers),
      device,
      browser,
      os,
      userId: user?.id ?? null,
    },
  });
  // atribución: el registro de este usuario aún no sabe de dónde vino → la primera visita de este navegador
  if (user) await attributeSignup(user.id, visitorId).catch(() => {});
  return { ok: true };
}

/** Fuente de la primera visita de un navegador (la landing de su primera sesión). */
export async function firstTouch(visitorId: string) {
  const pv = await db.pageView.findFirst({ where: { visitorId, entry: true }, orderBy: { createdAt: "asc" }, select: { utmSource: true, utmMedium: true, utmCampaign: true, referrer: true, path: true } });
  if (!pv) return null;
  return { source: sourceName(pv.utmSource, pv.referrer), medium: pv.utmMedium ?? (pv.utmSource ? null : pv.referrer ? (/^(google|bing|duckduckgo|yahoo)$/.test(sourceName(null, pv.referrer)) ? "orgánico" : "referencia") : "directo"), campaign: pv.utmCampaign, landing: pv.path };
}

async function attributeSignup(userId: string, visitorId: string) {
  const ev = await db.analyticsEvent.findFirst({ where: { name: "signup", userId, visitorId: null }, select: { id: true } });
  if (!ev) return;
  const ft = await firstTouch(visitorId);
  await db.analyticsEvent.update({ where: { id: ev.id }, data: { visitorId, source: ft?.source ?? "directo", medium: ft?.medium ?? null, campaign: ft?.campaign ?? null, props: { landing: ft?.landing ?? null } } });
}

export const EVENT_NAMES = ["free_audit", "security_check", "idea", "signup", "project_created", "checkout_start", "subscription_active", "payment_approved", "payment_failed", "subscription_cancelled"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** Guarda un evento de negocio. Nunca lanza: la analítica no puede romper el flujo que la llama. */
export async function track(name: EventName, data: { userId?: string | null; workspaceId?: string | null; visitorId?: string | null; props?: Record<string, unknown> } = {}) {
  try {
    const visitorId = data.visitorId && ID_RE.test(data.visitorId) ? data.visitorId : null;
    const ft = visitorId ? await firstTouch(visitorId) : null;
    await db.analyticsEvent.create({
      data: {
        name,
        userId: data.userId ?? null,
        workspaceId: data.workspaceId ?? null,
        visitorId,
        source: ft?.source ?? null,
        medium: ft?.medium ?? null,
        campaign: ft?.campaign ?? null,
        props: JSON.parse(JSON.stringify({ ...(data.props ?? {}), ...(ft?.landing ? { landing: ft.landing } : {}) })),
      },
    });
  } catch (e) {
    console.error("[analytics]", name, e instanceof Error ? e.message : e);
  }
}

/** Id del visitante que manda el navegador en la cabecera x-fsv-vid (formularios públicos). */
export const visitorFrom = (req: Request) => {
  const v = req.headers.get("x-fsv-vid");
  return v && ID_RE.test(v) ? v : null;
};

/** Borra las vistas de más de 13 meses (los eventos de negocio se conservan). */
export async function pruneAnalytics() {
  const r = await db.pageView.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 400 * 864e5) } } });
  return { deleted: r.count };
}
