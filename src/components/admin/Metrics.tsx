"use client";
import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, cx, Empty, fmt, fmtDate, Icon, pct, Spinner, Stat, Tabs, toast, useApi } from "../ui";

const ACC = "#5b5bf6";
const SOFT = "#a5a5fb";
const clp = (n: number | null | undefined) => (n == null ? "–" : `$${Math.round(n).toLocaleString("es-CL")}`);
const dur = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`);
/** variación contra el periodo anterior; null si no hay base */
const delta = (cur: number, prev: number) => (prev > 0 ? (cur - prev) / prev : null);
const Loading = () => <div className="flex items-center gap-2 text-ink-500"><Spinner />Cargando…</div>;

function Delta({ cur, prev, invert }: { cur: number; prev: number; invert?: boolean }) {
  const d = delta(cur, prev);
  if (d === null) return <span className="text-ink-400">sin periodo anterior</span>;
  const good = invert ? d < 0 : d > 0;
  return <span className={cx(d === 0 ? "text-ink-500" : good ? "text-emerald-600" : "text-rose-600")}>{d > 0 ? "▲" : d < 0 ? "▼" : "="} {pct(Math.abs(d), 0)} vs. periodo anterior</span>;
}

function RangePicker({ days, onChange }: { days: number; onChange: (d: number) => void }) {
  return (
    <Tabs value={String(days)} onChange={(v) => onChange(Number(v))} items={[
      { id: "1", label: "24 h" }, { id: "7", label: "7 días" }, { id: "30", label: "30 días" }, { id: "90", label: "90 días" }, { id: "365", label: "12 meses" },
    ]} />
  );
}

/** Tabla de ranking con barra proporcional (páginas, fuentes, países…). */
function RankTable({ title, rows, valueLabel = "Visitantes", value = (r) => r.visitors, label = (k) => k, empty = "Sin datos en el periodo" }: {
  title: string; rows: any[]; valueLabel?: string; value?: (r: any) => number; label?: (k: string) => string; empty?: string;
}) {
  const max = Math.max(1, ...rows.map(value));
  return (
    <div className="card p-4">
      <div className="mb-2 flex items-center justify-between"><div className="lbl">{title}</div><div className="text-[11px] text-ink-400">{valueLabel}</div></div>
      {!rows.length ? <p className="text-sm text-ink-500">{empty}</p> : (
        <ul className="space-y-1">
          {rows.map((r) => (
            <li key={r.key} className="relative flex items-center justify-between gap-3 rounded px-2 py-1 text-sm">
              <div className="absolute inset-y-0 left-0 rounded bg-acc/10" style={{ width: `${(value(r) / max) * 100}%` }} />
              <span className="relative min-w-0 truncate" title={r.key}>{label(r.key)}</span>
              <span className="relative shrink-0 tabular-nums text-ink-600 dark:text-ink-300">{fmt(value(r))}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const COUNTRY: Record<string, string> = { CL: "Chile", AR: "Argentina", PE: "Perú", MX: "México", CO: "Colombia", ES: "España", US: "Estados Unidos", UY: "Uruguay", BO: "Bolivia", EC: "Ecuador", VE: "Venezuela", BR: "Brasil", "??": "Desconocido" };

type Traffic = {
  days: number; realtime: number;
  current: { views: number; visitors: number; sessions: number; bounceRate: number; avgSessionSec: number; pagesPerSession: number; newVisitors: number };
  previous: { views: number; visitors: number; sessions: number; bounceRate: number; avgSessionSec: number; pagesPerSession: number };
  series: { d: string; views: number; visitors: number }[];
  pages: Row[]; landings: Row[]; referrers: Row[]; utm: Row[]; campaigns: Row[]; countries: Row[]; devices: Row[]; browsers: Row[]; os: Row[];
  channels: { key: string; sessions: number }[]; sources: { key: string; sessions: number }[];
};
type Row = { key: string; views: number; visitors: number };

export function TrafficTab() {
  const [days, setDays] = useState(30);
  const [area, setArea] = useState<"all" | "site" | "app">("site");
  const { data } = useApi<Traffic>(`/api/admin/traffic?days=${days}&area=${area}`, { refreshInterval: 60000 });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <RangePicker days={days} onChange={setDays} />
        <Tabs value={area} onChange={setArea} items={[{ id: "site", label: "Sitio público" }, { id: "app", label: "App" }, { id: "all", label: "Todo" }]} />
        {data && <span className="ml-auto inline-flex items-center gap-1.5 text-sm text-ink-600"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />{fmt(data.realtime)} en línea ahora</span>}
      </div>
      {!data ? <Loading /> : (
        <>
          <div className="card grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <Stat label="Visitantes únicos" value={fmt(data.current.visitors)} sub={<Delta cur={data.current.visitors} prev={data.previous.visitors} />} hint="Navegadores distintos que vieron al menos una página (sin bots ni el equipo)." />
            <Stat label="Nuevos" value={fmt(data.current.newVisitors)} sub={`${pct(data.current.visitors ? data.current.newVisitors / data.current.visitors : 0, 0)} del total`} hint="Visitantes cuya primera visita fue en este periodo." />
            <Stat label="Páginas vistas" value={fmt(data.current.views)} sub={<Delta cur={data.current.views} prev={data.previous.views} />} />
            <Stat label="Sesiones" value={fmt(data.current.sessions)} sub={`${data.current.pagesPerSession} páginas por sesión`} hint="Una sesión termina tras 30 minutos sin actividad." />
            <Stat label="Rebote" value={pct(data.current.bounceRate, 0)} sub={<Delta cur={data.current.bounceRate} prev={data.previous.bounceRate} invert />} hint="Sesiones que vieron una sola página." />
            <Stat label="Duración media" value={dur(data.current.avgSessionSec)} sub="por sesión" hint="Del primer al último clic de la sesión (las de una sola página cuentan 0 s)." />
          </div>
          <div className="card p-4">
            <div className="lbl mb-3">Visitantes y páginas vistas</div>
            {!data.series.length ? <p className="text-sm text-ink-500">Todavía no hay visitas registradas en este periodo.</p> : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.series.map((s) => ({ ...s, label: days <= 1 ? new Date(s.d).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) : fmtDate(s.d.slice(0, 10) + "T12:00:00", "dm") }))} margin={{ left: -20, right: 8, top: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={24} />
                    <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v: any, name: any) => [fmt(Number(v)), name === "views" ? "Páginas vistas" : "Visitantes"]} />
                    <Area dataKey="views" stroke={SOFT} fill={SOFT} fillOpacity={0.12} strokeWidth={1.5} />
                    <Area dataKey="visitors" stroke={ACC} fill={ACC} fillOpacity={0.18} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <RankTable title="Canales" rows={data.channels} valueLabel="Sesiones" value={(r) => r.sessions} />
            <RankTable title="Fuentes" rows={data.sources} valueLabel="Sesiones" value={(r) => r.sessions} />
            <RankTable title="Páginas más vistas" rows={data.pages} valueLabel="Visitantes" />
            <RankTable title="Páginas de entrada" rows={data.landings} valueLabel="Visitantes" />
            <RankTable title="Sitios de referencia" rows={data.referrers.slice(0, 15)} empty="Nadie llegó desde otro sitio en este periodo." />
            <RankTable title="Campañas (UTM fuente / medio)" rows={data.utm} empty="Sin visitas con utm_source. Agrega ?utm_source=…&utm_medium=… a tus links de redes y anuncios." />
            <RankTable title="Países" rows={data.countries} label={(k) => COUNTRY[k] ?? k} />
            <RankTable title="Dispositivos" rows={data.devices} />
            <RankTable title="Navegadores" rows={data.browsers} />
            <RankTable title="Sistemas operativos" rows={data.os} />
          </div>
          <p className="text-xs text-ink-500">Analítica propia: sin cookies de terceros ni IP guardada. No cuenta bots, monitores ni a los administradores. El país sale de la cabecera del proxy (Cloudflare) o, si no hay, del idioma del navegador.</p>
        </>
      )}
    </div>
  );
}

type Funnel = {
  steps: { key: string; label: string; n: number }[];
  other: Record<string, number>;
  bySource: { source: string; signups: number; paid: number }[];
  recent: { id: string; createdAt: string; name: string; source: string | null; email: string | null; props: any }[];
};
const EVENT_LABEL: Record<string, string> = {
  free_audit: "Auditoría gratis", security_check: "Revisión de seguridad", idea: "Idea enviada", signup: "Registro", project_created: "Proyecto creado",
  checkout_start: "Inicio de pago", subscription_active: "Suscripción activa", payment_approved: "Pago aprobado", payment_failed: "Pago rechazado", subscription_cancelled: "Suscripción cancelada",
};
const EVENT_TONE: Record<string, string> = { payment_approved: "!bg-emerald-100 !text-emerald-800", subscription_active: "!bg-emerald-100 !text-emerald-800", payment_failed: "!bg-rose-100 !text-rose-800", subscription_cancelled: "!bg-rose-100 !text-rose-800", signup: "!bg-sky-100 !text-sky-800" };

function eventDetail(e: Funnel["recent"][number]) {
  const p = e.props ?? {};
  const bits = [e.email, p.host, p.domain, p.score != null ? `puntaje ${p.score}` : null, p.amount ? clp(p.amount) : null, p.method === "google" ? "con Google" : null, e.source ? `vía ${e.source}` : null];
  return bits.filter(Boolean).join(" · ");
}

export function FunnelTab() {
  const [days, setDays] = useState(30);
  const { data } = useApi<Funnel>(`/api/admin/funnel?days=${days}`, { refreshInterval: 60000 });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <RangePicker days={days} onChange={setDays} />
        <a className="btn-g ml-auto text-sm" href={`/api/admin/export?type=events&days=${days}`}><Icon name="down" className="h-3.5 w-3.5" />Exportar eventos (CSV)</a>
      </div>
      {!data ? <Loading /> : (
        <>
          <div className="card p-4">
            <div className="lbl mb-3">Embudo de conversión</div>
            <ol className="space-y-2">
              {data.steps.map((s, i) => {
                const top = data.steps[0].n || Math.max(1, ...data.steps.map((x) => x.n));
                const prev = i > 0 ? data.steps[i - 1].n : 0;
                return (
                  <li key={s.key} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 text-sm">
                    <span className="truncate">{s.label}</span>
                    <div className="h-6 rounded bg-ink-100 dark:bg-ink-800"><div className="h-6 rounded bg-acc/80" style={{ width: `${Math.max(s.n ? 1.5 : 0, (s.n / top) * 100)}%` }} /></div>
                    <span className="w-48 whitespace-nowrap text-right tabular-nums">
                      <b>{fmt(s.n)}</b>
                      {i > 0 && <span className="ml-2 text-xs text-ink-500">{prev ? pct(s.n / prev, 1) : "–"} vs. paso anterior</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-xs text-ink-500">Cada paso cuenta eventos del periodo (no siempre son las mismas personas: alguien puede registrarse sin pasar por la auditoría gratis).</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(["security_check", "idea", "payment_approved", "payment_failed", "subscription_cancelled"] as const).map((k) => (
              <div key={k} className="card p-4"><Stat label={EVENT_LABEL[k]} value={fmt(data.other[k] ?? 0)} tone={k === "payment_failed" || k === "subscription_cancelled" ? (data.other[k] ? "bad" : undefined) : undefined} /></div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card overflow-x-auto p-4">
              <div className="lbl mb-2">Registros por fuente de la primera visita</div>
              {!data.bySource.length ? <p className="text-sm text-ink-500">Sin registros en el periodo.</p> : (
                <table className="tbl">
                  <thead><tr><th>Fuente</th><th className="text-right">Registros</th><th className="text-right">Pagaron</th><th className="text-right">Conversión</th></tr></thead>
                  <tbody>{data.bySource.map((r) => <tr key={r.source}><td>{r.source}</td><td className="text-right tabular-nums">{fmt(r.signups)}</td><td className="text-right tabular-nums">{fmt(r.paid)}</td><td className="text-right tabular-nums">{pct(r.signups ? r.paid / r.signups : 0, 0)}</td></tr>)}</tbody>
                </table>
              )}
            </div>
            <div className="card p-4">
              <div className="lbl mb-2">Actividad reciente</div>
              {!data.recent.length ? <p className="text-sm text-ink-500">Sin eventos en el periodo.</p> : (
                <ul className="max-h-96 space-y-1.5 overflow-y-auto text-sm">
                  {data.recent.map((e) => (
                    <li key={e.id} className="flex items-start gap-2">
                      <span className={cx("chip shrink-0", EVENT_TONE[e.name])}>{EVENT_LABEL[e.name] ?? e.name}</span>
                      <span className="min-w-0 flex-1 truncate text-ink-600 dark:text-ink-300" title={eventDetail(e)}>{eventDetail(e) || "—"}</span>
                      <span className="shrink-0 text-xs text-ink-400">{fmtDate(e.createdAt, "datetime")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

type Revenue = {
  mrr: number; arr: number; activeSubscriptions: number; seats: number; arpu: number; revenueThisMonth: number; netThisMonth: number; revenueLastMonth: number;
  totalRevenue: number; ltv: number; churn30: number; cancelled30: number; trialsActive: number; trialsEnded: number; trialConversion: number; pastDue: number; failed30: number;
  months: { month: string; gross: number; net: number; refunds: number; count: number; failed: number }[];
  subscriptions: { id: string; name: string; owner: string | null; planLabel: string; plan: string; expired: boolean; mpStatus: string | null; seats: number; projects: number; mrr: number; active: boolean; ltv: number; payments: number; lastPaidAt: string | null; trialEndsAt: string; planValidUntil: string | null; createdAt: string }[];
  payments: { id: string; workspace: string | null; amount: number; net: number | null; fee: number | null; refunded: number; status: string; detail: string | null; method: string | null; payer: string | null; paidAt: string | null; createdAt: string }[];
};
const PAY_STATUS: Record<string, [string, string]> = {
  approved: ["Aprobado", "!bg-emerald-100 !text-emerald-800"], rejected: ["Rechazado", "!bg-rose-100 !text-rose-800"], refunded: ["Reembolsado", "!bg-amber-100 !text-amber-800"],
  charged_back: ["Contracargo", "!bg-rose-100 !text-rose-800"], pending: ["Pendiente", "!bg-sky-100 !text-sky-800"], in_process: ["En proceso", "!bg-sky-100 !text-sky-800"], cancelled: ["Cancelado", ""],
};
const MONTH = (m: string) => new Date(`${m}-15T12:00:00`).toLocaleDateString("es-CL", { month: "short", year: "2-digit" });

export function RevenueTab() {
  const { data, mutate } = useApi<Revenue>("/api/admin/revenue", { refreshInterval: 120000 });
  const [syncing, setSyncing] = useState(false);
  const [filter, setFilter] = useState<"active" | "trial" | "all">("active");
  const sync = async () => {
    setSyncing(true);
    try {
      const r = await api<{ synced: number; payments: number }>("/api/admin/billing/sync", "POST", {});
      toast(`Sincronizado: ${r.synced} suscripciones, ${r.payments} cobros`, "ok");
      mutate();
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e));
    } finally {
      setSyncing(false);
    }
  };
  if (!data) return <Loading />;
  const subs = data.subscriptions.filter((s) => (filter === "all" ? true : filter === "active" ? s.active : s.plan === "trial"));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-g text-sm" disabled={syncing} onClick={sync}>{syncing ? <Spinner /> : <Icon name="refresh" className="h-3.5 w-3.5" />}Sincronizar con Mercado Pago</button>
        <a className="btn-g text-sm" href="/api/admin/export?type=payments"><Icon name="down" className="h-3.5 w-3.5" />Cobros (CSV)</a>
        <a className="btn-g text-sm" href="/api/admin/export?type=subscriptions"><Icon name="down" className="h-3.5 w-3.5" />Clientes (CSV)</a>
      </div>
      <div className="card grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="MRR" value={clp(data.mrr)} sub={`ARR ${clp(data.arr)}`} hint="Ingreso mensual recurrente: suma del monto mensual de las suscripciones activas y al día." />
        <Stat label="Suscripciones activas" value={fmt(data.activeSubscriptions)} sub={`${fmt(data.seats)} perfiles · ARPU ${clp(data.arpu)}`} />
        <Stat label="Cobrado este mes" value={clp(data.revenueThisMonth)} sub={<>neto {clp(data.netThisMonth)} · <Delta cur={data.revenueThisMonth} prev={data.revenueLastMonth} /></>} hint="Cobros aprobados del mes calendario (hora de Chile). Neto = después de la comisión de Mercado Pago y reembolsos." />
        <Stat label="Ingresos totales" value={clp(data.totalRevenue)} sub={`LTV promedio ${clp(data.ltv)}`} hint="Todo lo cobrado (menos reembolsos) y su promedio por cliente que pagó al menos una vez." />
        <Stat label="Pruebas activas" value={fmt(data.trialsActive)} sub={`conversión ${pct(data.trialConversion, 0)} de ${fmt(data.trialsEnded)} terminadas`} hint="Conversión: workspaces de los últimos 6 meses con la prueba terminada que pagaron al menos un cobro." />
        <Stat label="Churn 30 días" value={pct(data.churn30, 1)} sub={`${fmt(data.cancelled30)} cancelaciones`} tone={data.churn30 > 0.08 ? "bad" : undefined} hint="Suscripciones canceladas en 30 días sobre las activas al inicio del periodo." />
        <Stat label="Pagos rechazados (30 d)" value={fmt(data.failed30)} tone={data.failed30 ? "bad" : undefined} hint="Mercado Pago reintenta el cobro; si no se recupera, la suscripción se pausa." />
        <Stat label="Atrasados" value={fmt(data.pastDue)} tone={data.pastDue ? "bad" : undefined} sub="pausados o con el plan vencido" />
      </div>
      <div className="card p-4">
        <div className="lbl mb-3">Ingresos por mes (CLP)</div>
        {!data.months.some((m) => m.gross) ? <p className="text-sm text-ink-500">Aún no hay cobros aprobados. Aparecen aquí cuando Mercado Pago cobra una suscripción (webhook o sincronización diaria).</p> : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.months.map((m) => ({ ...m, label: MONTH(m.month) }))} margin={{ left: 0, right: 8, top: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v: any, name: any) => [clp(Number(v)), name === "gross" ? "Bruto" : "Neto"]} />
                <Bar dataKey="gross" fill={SOFT} radius={[3, 3, 0, 0]} />
                <Bar dataKey="net" fill={ACC} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <div className="card overflow-x-auto">
        <div className="flex items-center gap-2 p-3">
          <div className="lbl">Clientes</div>
          <div className="ml-auto"><Tabs value={filter} onChange={setFilter} items={[{ id: "active", label: "Pagando" }, { id: "trial", label: "En prueba" }, { id: "all", label: "Todos" }]} /></div>
        </div>
        {!subs.length ? <Empty icon="users" title="Sin clientes en esta vista" compact /> : (
          <table className="tbl min-w-[860px]">
            <thead><tr><th>Workspace</th><th>Plan</th><th className="text-right">Perfiles</th><th className="text-right">MRR</th><th className="text-right">LTV</th><th>Último cobro</th><th>Vigente hasta</th></tr></thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td><div className="font-medium">{s.name}</div><div className="text-xs text-ink-500">{s.owner ?? "—"}</div></td>
                  <td className="text-xs">{s.planLabel}{s.expired && <span className="ml-1 text-rose-600">(vencido)</span>}{s.mpStatus && <div className="text-ink-500">Mercado Pago: {s.mpStatus}</div>}</td>
                  <td className="text-right tabular-nums">{s.seats}<span className="text-xs text-ink-400"> / {s.projects} usados</span></td>
                  <td className="text-right tabular-nums">{s.mrr ? clp(s.mrr) : "–"}</td>
                  <td className="text-right tabular-nums">{s.ltv ? clp(s.ltv) : "–"}</td>
                  <td className="text-xs">{fmtDate(s.lastPaidAt)}</td>
                  <td className="text-xs">{s.plan === "trial" ? `prueba: ${fmtDate(s.trialEndsAt)}` : fmtDate(s.planValidUntil)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="card overflow-x-auto">
        <div className="lbl p-3">Últimos cobros</div>
        {!data.payments.length ? <Empty icon="coin" title="Sin cobros registrados" compact>Con BILLING_ENABLED=true y Mercado Pago configurado, cada cobro mensual queda aquí con su comisión y su neto.</Empty> : (
          <table className="tbl min-w-[860px]">
            <thead><tr><th>Fecha</th><th>Workspace</th><th>Estado</th><th className="text-right">Monto</th><th className="text-right">Comisión</th><th className="text-right">Neto</th><th>Medio</th><th>ID</th></tr></thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p.id}>
                  <td className="text-xs">{fmtDate(p.paidAt ?? p.createdAt, "datetime")}</td>
                  <td className="text-xs">{p.workspace ?? "—"}<div className="text-ink-400">{p.payer ?? ""}</div></td>
                  <td><span className={cx("chip", PAY_STATUS[p.status]?.[1])} title={p.detail ?? ""}>{PAY_STATUS[p.status]?.[0] ?? p.status}</span>{p.refunded > 0 && p.status === "approved" && <div className="text-[11px] text-amber-700">reembolso {clp(p.refunded)}</div>}</td>
                  <td className="text-right tabular-nums">{clp(p.amount)}</td>
                  <td className="text-right tabular-nums text-ink-500">{p.fee ? clp(p.fee) : "–"}</td>
                  <td className="text-right tabular-nums">{p.net != null ? clp(p.net) : "–"}</td>
                  <td className="text-xs">{p.method ?? "—"}</td>
                  <td className="font-mono text-[11px] text-ink-500">{p.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
