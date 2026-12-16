import { test } from "node:test";
import assert from "node:assert/strict";
import { countryOf, isBot, normPath, parseUa, referrerHost, sourceName } from "./analytics";
import { channelOf, toCsv } from "./admin-metrics";

test("bots y agentes", () => {
  assert.ok(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"));
  assert.ok(isBot("Mozilla/5.0 (Windows NT 10.0) HeadlessChrome/120.0"));
  assert.ok(isBot("curl/8.0"));
  assert.ok(isBot(null));
  assert.ok(!isBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"));
  assert.deepEqual(parseUa("Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36"), { device: "móvil", browser: "Chrome", os: "Android" });
  assert.deepEqual(parseUa("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15"), { device: "escritorio", browser: "Safari", os: "macOS" });
  assert.equal(parseUa("Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36 Edg/131.0").browser, "Edge");
});

test("país, referencia, fuente y canal", () => {
  assert.equal(countryOf(new Headers({ "cf-ipcountry": "cl" })), "CL");
  assert.equal(countryOf(new Headers({ "cf-ipcountry": "XX", "accept-language": "es-AR,es;q=0.9" })), "AR");
  assert.equal(countryOf(new Headers({ "accept-language": "es" })), null);
  assert.equal(referrerHost("https://www.google.cl/search?q=x", "fsvc.cl"), "google.cl");
  assert.equal(referrerHost("https://fsvc.cl/search", "www.fsvc.cl"), null);
  assert.equal(referrerHost("android-app://com.google", "fsvc.cl"), null);
  assert.equal(sourceName(null, "google.cl"), "google");
  assert.equal(sourceName("Newsletter", "google.cl"), "newsletter");
  assert.equal(sourceName(null, null), "directo");
  assert.equal(channelOf("google", null, null), "Búsqueda orgánica");
  assert.equal(channelOf("google", "google", "cpc"), "Pago (anuncios)");
  assert.equal(channelOf("chatgpt", null, null), "Asistentes de IA");
  assert.equal(channelOf("instagram", null, null), "Redes sociales");
  assert.equal(channelOf("blog.cl", null, null), "Referencias");
});

test("rutas agrupadas y CSV seguro", () => {
  assert.equal(normPath("/p/cmxq9k66x000btxk6w02ep71y/content/cmxq9k66x000btxk6w02ep7zz?tab=1"), "/p/:id/content/:cid");
  assert.equal(normPath("/search/"), "/search");
  assert.equal(normPath("https://otro.cl/x"), null);
  assert.equal(toCsv([{ a: "=HYPERLINK(1)", b: 'dice "hola", ok', c: 5 }]), 'a,b,c\n\'=HYPERLINK(1),"dice ""hola"", ok",5');
});
