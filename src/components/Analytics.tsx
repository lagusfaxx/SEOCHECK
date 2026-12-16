"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Cuenta visitas para el panel de administración (analítica propia, sin terceros ni cookies). El visitante y la
 * sesión son ids aleatorios en localStorage; con "No rastrear" (DNT/GPC) el id dura solo la pestaña.
 */
const SESSION_MS = 30 * 60_000;
const rid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
const privacy = () => typeof navigator !== "undefined" && (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);

function store(): Storage | null {
  try {
    const s = privacy() ? sessionStorage : localStorage;
    s.setItem("fsv_t", "1");
    return s;
  } catch {
    return null;
  }
}

/** Id del visitante (también lo mandan los formularios públicos para atribuir la conversión). */
export function visitorId(): string | null {
  const s = store();
  if (!s) return null;
  let v = s.getItem("fsv_vid");
  if (!v || !/^[A-Za-z0-9_-]{8,64}$/.test(v)) s.setItem("fsv_vid", (v = rid()));
  return v;
}

/** Cabeceras para fetch de formularios públicos: atribuyen la conversión a la fuente de la visita. */
export const visitorHeaders = (): Record<string, string> => {
  const v = visitorId();
  return v ? { "x-fsv-vid": v } : {};
};

function session(): { id: string; entry: boolean } | null {
  const s = store();
  if (!s) return null;
  const now = Date.now();
  const last = Number(s.getItem("fsv_slast") ?? 0);
  let id = s.getItem("fsv_sid");
  const entry = !id || now - last > SESSION_MS;
  if (entry) s.setItem("fsv_sid", (id = rid()));
  s.setItem("fsv_slast", String(now));
  return { id: id!, entry };
}

export function Analytics() {
  const path = usePathname();
  const params = useSearchParams();
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (!path || sent.current === path) return;
    sent.current = path;
    const v = visitorId();
    const s = session();
    if (!v || !s) return;
    const body = JSON.stringify({
      p: path,
      r: s.entry ? document.referrer : "",
      v,
      s: s.id,
      e: s.entry,
      us: params?.get("utm_source") ?? undefined,
      um: params?.get("utm_medium") ?? undefined,
      uc: params?.get("utm_campaign") ?? undefined,
      ut: params?.get("utm_term") ?? undefined,
    });
    try {
      if (!navigator.sendBeacon?.("/api/t", new Blob([body], { type: "application/json" })))
        fetch("/api/t", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    } catch {
      /* la analítica nunca rompe la página */
    }
  }, [path, params]);
  return null;
}
