/**
 * Métricas del panel /admin: tráfico (sitio público y app), embudo de conversión e ingresos. Todo sale de la base
 * propia (PageView, AnalyticsEvent, Payment, Workspace); los días se cortan en hora de Chile.
 */
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { resolvePlan } from "./plans";
import { sourceName } from "./analytics";

const TZ = "America/Santiago";
export const RANGES = [1, 7, 30, 90, 365] as const;
export const parseRange = (v: string | null) => {
  const n = Number(v);
  return (RANGES as readonly number[]).includes(n) ? n : 30;
};
const ago = (days: number) => new Date(Date.now() - days * 864e5);
const n = (v: unknown) => Number(v ?? 0);

type Area = "all" | "site" | "app";
const areaSql = (area: Area) => (area === "all" ? Prisma.empty : Prisma.sql`AND "area" = ${area}`);

/** Tráfico del periodo y comparación con el periodo anterior de igual largo. */
export async function traffic(days: number, area: Area = "all") {
  const since = ago(days);
  const prevSince = ago(days * 2);
  const a = areaSql(area);

  const totals = async (from: Date, to: Date) => {
    const [r] = await db.$queryRaw<{ views: bigint; visitors: bigint; sessions: bigint }[]>`
      SELECT COUNT(*) AS views, COUNT(DISTINCT "visitorId") AS visitors, COUNT(DISTINCT "sessionId") AS sessions
      FROM "PageView" WHERE "createdAt" >= ${from} AND "createdAt" < ${to} ${a}`;
    const [s] = await db.$queryRaw<{ bounce: bigint; avg_sec: number | null; pages: number | null }[]>`
      SELECT COUNT(*) FILTER (WHERE c = 1) AS bounce, AVG(EXTRACT(EPOCH FROM (mx - mn)))::float AS avg_sec, AVG(c)::float AS pages
      FROM (SELECT "sessionId", COUNT(*) c, MIN("createdAt") mn, MAX("createdAt") mx FROM "PageView"
            WHERE "createdAt" >= ${from} AND "createdAt" < ${to} ${a} GROUP BY 1) t`;
    const sessions = n(r.sessions);
    return {
      views: n(r.views),
      visitors: n(r.visitors),
      sessions,
      bounceRate: sessions ? n(s.bounce) / sessions : 0,
      avgSessionSec: Math.round(s.avg_sec ?? 0),
      pagesPerSession: Math.round((s.pages ?? 0) * 10) / 10,
    };
  };
  const now = new Date();
  const [cur, prev] = await Promise.all([totals(since, now), totals(prevSince, since)]);

  // nuevos: visitantes cuya primera vista de la historia cae en el periodo
  const [nw] = await db.$queryRaw<{ n: bigint }[]>`
    SELECT COUNT(*) AS n FROM (SELECT "visitorId", MIN("createdAt") f FROM "PageView" WHERE 1=1 ${a} GROUP BY 1) t WHERE f >= ${since}`;

  const bucket = days <= 1 ? Prisma.sql`'hour'` : Prisma.sql`'day'`;
  const series = await db.$queryRaw<{ d: Date; views: bigint; visitors: bigint }[]>`
    SELECT date_trunc(${bucket}, "createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${TZ}) AS d, COUNT(*) AS views, COUNT(DISTINCT "visitorId") AS visitors
    FROM "PageView" WHERE "createdAt" >= ${since} ${a} GROUP BY 1 ORDER BY 1`;

  const top = (col: Prisma.Sql, extra: Prisma.Sql = Prisma.empty, limit = 15) =>
    db.$queryRaw<{ k: string | null; views: bigint; visitors: bigint }[]>`
      SELECT ${col} AS k, COUNT(*) AS views, COUNT(DISTINCT "visitorId") AS visitors
      FROM "PageView" WHERE "createdAt" >= ${since} ${a} ${extra} GROUP BY 1 ORDER BY 3 DESC, 2 DESC LIMIT ${limit}`;
  const [pages, landings, referrers, utm, campaigns, countries, devices, browsers, oses, realtime] = await Promise.all([
    top(Prisma.sql`"path"`, Prisma.empty, 25),
    top(Prisma.sql`"path"`, Prisma.sql`AND "entry"`, 15),
    top(Prisma.sql`"referrer"`, Prisma.sql`AND "entry" AND "referrer" IS NOT NULL`, 50),
    top(Prisma.sql`COALESCE("utmSource",'') || ' / ' || COALESCE("utmMedium",'')`, Prisma.sql`AND "entry" AND "utmSource" IS NOT NULL`),
    top(Prisma.sql`"utmCampaign"`, Prisma.sql`AND "entry" AND "utmCampaign" IS NOT NULL`),
    top(Prisma.sql`COALESCE("country",'??')`),
    top(Prisma.sql`"device"`),
    top(Prisma.sql`"browser"`),
    top(Prisma.sql`"os"`),
    db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT "visitorId") AS n FROM "PageView" WHERE "createdAt" >= ${new Date(Date.now() - 5 * 60_000)}`,
  ]);

  // canales: buscadores, redes, IA, campañas, directo y referencias (por sesión de entrada)
  const entries = await db.$queryRaw<{ utm: string | null; medium: string | null; ref: string | null; sessions: bigint }[]>`
    SELECT "utmSource" AS utm, "utmMedium" AS medium, "referrer" AS ref, COUNT(*) AS sessions FROM "PageView"
    WHERE "createdAt" >= ${since} AND "entry" ${a} GROUP BY 1,2,3`;
  const channels = new Map<string, number>();
  const sources = new Map<string, number>();
  for (const e of entries) {
    const src = sourceName(e.utm, e.ref);
    const ch = channelOf(src, e.utm, e.medium);
    channels.set(ch, (channels.get(ch) ?? 0) + n(e.sessions));
    sources.set(src, (sources.get(src) ?? 0) + n(e.sessions));
  }
  const rows = (r: { k: string | null; views: bigint; visitors: bigint }[]) => r.map((x) => ({ key: x.k ?? "—", views: n(x.views), visitors: n(x.visitors) }));
  return {
    days,
    area,
    current: { ...cur, newVisitors: n(nw.n) },
    previous: prev,
    realtime: n(realtime[0]?.n),
    series: series.map((s) => ({ d: s.d.toISOString(), views: n(s.views), visitors: n(s.visitors) })),
    pages: rows(pages),
    landings: rows(landings),
    referrers: rows(referrers),
    utm: rows(utm),
    campaigns: rows(campaigns),
    countries: rows(countries),
    devices: rows(devices),
    browsers: rows(browsers),
    os: rows(oses),
    channels: [...channels.entries()].map(([key, sessions]) => ({ key, sessions })).sort((x, y) => y.sessions - x.sessions),
    sources: [...sources.entries()].map(([key, sessions]) => ({ key, sessions })).sort((x, y) => y.sessions - x.sessions).slice(0, 20),
  };
}

const SEARCH = new Set(["google", "bing", "duckduckgo", "yahoo"]);
const SOCIAL = new Set(["facebook", "instagram", "x", "linkedin", "youtube", "tiktok"]);
const AI = new Set(["chatgpt", "perplexity", "claude"]);
export function channelOf(src: string, utm: string | null, medium: string | null): string {
  const m = (medium ?? "").toLowerCase();
  if (/cpc|ppc|paid|ads|display/.test(m)) return "Pago (anuncios)";
  if (/email|newsletter|mail/.test(m)) return "Correo";
  if (SEARCH.has(src)) return utm ? "Campañas" : "Búsqueda orgánica";
  if (SOCIAL.has(src)) return "Redes sociales";
  if (AI.has(src)) return "Asistentes de IA";
  if (utm) return "Campañas";
  if (src === "directo") return "Directo";
  return "Referencias";
}

/** Embudo del periodo: visitantes del sitio → auditoría gratis → registro → proyecto → checkout → pago. Conversión por fuente. */
export async function funnel(days: number) {
  const since = ago(days);
  const [site] = await db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT "visitorId") AS n FROM "PageView" WHERE "createdAt" >= ${since} AND "area" = 'site'`;
  const ev = await db.analyticsEvent.groupBy({ by: ["name"], where: { createdAt: { gte: since } }, _count: { _all: true } });
  const count = (name: string) => ev.find((e) => e.name === name)?._count._all ?? 0;
  const steps = [
    { key: "visitors", label: "Visitantes del sitio", n: n(site.n) },
    { key: "free_audit", label: "Auditorías gratis", n: count("free_audit") },
    { key: "signup", label: "Registros", n: count("signup") },
    { key: "project_created", label: "Proyectos creados", n: count("project_created") },
    { key: "checkout_start", label: "Inicios de pago", n: count("checkout_start") },
    { key: "subscription_active", label: "Suscripciones activadas", n: count("subscription_active") },
  ];
  const bySource = await db.$queryRaw<{ source: string | null; signups: bigint; paid: bigint }[]>`
    SELECT COALESCE(s."source", 'sin datos') AS source, COUNT(*) AS signups,
      COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM "Payment" p WHERE p."workspaceId" = s."workspaceId" AND p."status" = 'approved')) AS paid
    FROM "AnalyticsEvent" s WHERE s."name" = 'signup' AND s."createdAt" >= ${since} GROUP BY 1 ORDER BY 2 DESC LIMIT 20`;
  const other = Object.fromEntries(["security_check", "idea", "payment_approved", "payment_failed", "subscription_cancelled"].map((k) => [k, count(k)]));
  const recent = await db.analyticsEvent.findMany({ where: { createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, createdAt: true, name: true, source: true, userId: true, workspaceId: true, props: true } });
  const emails = new Map((await db.user.findMany({ where: { id: { in: recent.map((r) => r.userId).filter(Boolean) as string[] } }, select: { id: true, email: true } })).map((u) => [u.id, u.email]));
  return {
    steps,
    other,
    bySource: bySource.map((r) => ({ source: r.source ?? "sin datos", signups: n(r.signups), paid: n(r.paid) })),
    recent: recent.map((r) => ({ ...r, email: r.userId ? (emails.get(r.userId) ?? null) : null })),
  };
}

const monthKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit" });

/** Ingresos y suscripciones: MRR, cobros por mes, churn, conversión de la prueba, pagos fallidos y lista de clientes. */
export async function revenue() {
  const now = new Date();
  const [workspaces, payments] = await Promise.all([
    db.workspace.findMany({
      where: { trusted: false },
      select: {
        id: true, name: true, plan: true, trusted: true, trialEndsAt: true, planValidUntil: true, seats: true, mpStatus: true, mpPreapprovalId: true, createdAt: true,
        _count: { select: { projects: true } },
        members: { where: { role: "owner" }, take: 1, select: { user: { select: { email: true } } } },
      },
    }),
    db.payment.findMany({ where: { createdAt: { gte: ago(800) } }, orderBy: { createdAt: "desc" }, include: { workspace: { select: { name: true } } } }),
  ]);
  const orders = await db.billingOrder.findMany({ where: { providerId: { in: workspaces.map((w) => w.mpPreapprovalId).filter(Boolean) as string[] } }, select: { providerId: true, amount: true } });
  const amountOf = new Map(orders.map((o) => [o.providerId, o.amount]));

  const subs = workspaces.map((w) => {
    const r = resolvePlan(w);
    const active = w.plan === "pro" && w.mpStatus === "authorized" && !r.expired;
    const paid = payments.filter((p) => p.workspaceId === w.id && p.status === "approved");
    return {
      id: w.id,
      name: w.name,
      owner: w.members[0]?.user.email ?? null,
      plan: r.key,
      planLabel: r.limits.label,
      expired: r.expired,
      mpStatus: w.mpStatus,
      seats: w.seats,
      projects: w._count.projects,
      mrr: active ? (amountOf.get(w.mpPreapprovalId) ?? 0) : 0,
      active,
      createdAt: w.createdAt,
      trialEndsAt: w.trialEndsAt,
      planValidUntil: w.planValidUntil,
      ltv: paid.reduce((t, p) => t + p.amount - p.refundedAmount, 0),
      payments: paid.length,
      lastPaidAt: paid[0]?.paidAt ?? null,
    };
  });
  const active = subs.filter((s) => s.active);
  const mrr = active.reduce((t, s) => t + s.mrr, 0);

  // ingresos por mes (12 meses, hora de Chile): bruto, neto y reembolsos de cobros aprobados
  const months: { month: string; gross: number; net: number; refunds: number; count: number; failed: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(15);
    d.setUTCMonth(d.getUTCMonth() - i);
    months.push({ month: monthKey(d), gross: 0, net: 0, refunds: 0, count: 0, failed: 0 });
  }
  const byMonth = new Map(months.map((m) => [m.month, m]));
  for (const p of payments) {
    const m = byMonth.get(monthKey(p.paidAt ?? p.createdAt));
    if (!m) continue;
    if (p.status === "approved" || p.status === "refunded" || p.status === "charged_back") {
      m.gross += p.amount;
      m.net += (p.netAmount ?? p.amount) - p.refundedAmount;
      m.refunds += p.status === "approved" ? p.refundedAmount : p.amount;
      m.count++;
    } else if (p.status === "rejected") m.failed++;
  }
  const thisMonth = months[months.length - 1];
  const lastMonth = months[months.length - 2];

  // churn de 30 días: suscripciones canceladas / activas al inicio (activas hoy + canceladas en el periodo)
  const since30 = ago(30);
  const cancelled30 = await db.analyticsEvent.count({ where: { name: "subscription_cancelled", createdAt: { gte: since30 } } });
  const activated30 = await db.analyticsEvent.count({ where: { name: "subscription_active", createdAt: { gte: since30 } } });
  const churnBase = active.length + cancelled30 - activated30;

  // prueba gratis: activas, vencidas sin pagar y conversión de las cohortes con la prueba ya terminada
  const trials = subs.filter((s) => s.plan === "trial");
  const trialsActive = trials.filter((s) => !s.expired).length;
  const ended = subs.filter((s) => s.trialEndsAt < now && s.createdAt >= ago(180));
  const converted = ended.filter((s) => s.payments > 0).length;
  const paying = subs.filter((s) => s.payments > 0);
  const totalRevenue = payments.filter((p) => p.status === "approved").reduce((t, p) => t + p.amount - p.refundedAmount, 0);
  const failed30 = payments.filter((p) => p.status === "rejected" && p.createdAt >= since30);

  return {
    currency: "CLP",
    mrr,
    arr: mrr * 12,
    activeSubscriptions: active.length,
    seats: active.reduce((t, s) => t + s.seats, 0),
    arpu: active.length ? Math.round(mrr / active.length) : 0,
    revenueThisMonth: thisMonth.gross,
    netThisMonth: thisMonth.net,
    revenueLastMonth: lastMonth.gross,
    totalRevenue,
    ltv: paying.length ? Math.round(totalRevenue / paying.length) : 0,
    churn30: churnBase > 0 ? cancelled30 / churnBase : 0,
    cancelled30,
    trialsActive,
    trialsEnded: ended.length,
    trialConversion: ended.length ? converted / ended.length : 0,
    pastDue: subs.filter((s) => s.mpStatus === "paused" || (s.plan === "pro" && s.expired)).length,
    failed30: failed30.length,
    months,
    subscriptions: subs.sort((x, y) => y.mrr - x.mrr || +y.createdAt - +x.createdAt),
    payments: payments.slice(0, 200).map((p) => ({ id: p.id, workspace: p.workspace?.name ?? null, workspaceId: p.workspaceId, amount: p.amount, net: p.netAmount, fee: p.feeAmount, refunded: p.refundedAmount, status: p.status, detail: p.statusDetail, method: p.paymentMethod, payer: p.payerEmail, paidAt: p.paidAt, createdAt: p.createdAt })),
  };
}

/** CSV con comillas y sin fórmulas (una celda que empieza con = + - @ se escapa para Excel/Sheets). */
export function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => {
    let s = v instanceof Date ? v.toISOString() : v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}
