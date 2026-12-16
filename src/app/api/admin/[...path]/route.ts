import { db } from "@/lib/db";
import { AuthError, isInstanceAdmin, requireUser } from "@/lib/auth";
import { workerAlive } from "@/lib/jobs";
import { monthStart } from "@/lib/budget";
import { isPlan, resolvePlan, TRIAL_DAYS } from "@/lib/plans";
import { productionChecks } from "@/lib/prodcheck";
import { IG_REQUEST_STATUS, setIgRequestStatus, type IgRequestStatus } from "@/lib/ig-access";
import { appBaseUrl } from "@/lib/util";
import { funnel, parseRange, revenue, toCsv, traffic } from "@/lib/admin-metrics";

export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => Response.json({ error }, { status });
const days = (n: number) => new Date(Date.now() - n * 864e5);

type Ctx = { url: URL; body: any; me: { id: string } };

const GETS: Record<string, (c: Ctx) => Promise<unknown>> = {
  async overview() {
    const since = monthStart();
    const [users, verified, new7, new30, active7, disabled, workspaces, projects, jobs24, jobsErr24, spend, posts] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { emailVerifiedAt: { not: null } } }),
      db.user.count({ where: { createdAt: { gte: days(7) } } }),
      db.user.count({ where: { createdAt: { gte: days(30) } } }),
      db.user.count({ where: { sessions: { some: { lastSeenAt: { gte: days(7) } } } } }),
      db.user.count({ where: { disabledAt: { not: null } } }),
      db.workspace.count(),
      db.project.count(),
      db.jobRun.count({ where: { createdAt: { gte: days(1) } } }),
      db.jobRun.count({ where: { createdAt: { gte: days(1) }, status: "error" } }),
      db.providerUsage.aggregate({ where: { createdAt: { gte: since } }, _sum: { costUsd: true } }),
      db.socialPost.count({ where: { status: "published" } }),
    ]);
    const pendingIg = await db.igAccessRequest.count({ where: { status: "pending" } });
    const [visits] = await db.$queryRaw<{ today: bigint; d7: bigint }[]>`
      SELECT COUNT(DISTINCT "visitorId") FILTER (WHERE "createdAt" >= date_trunc('day', now() AT TIME ZONE 'America/Santiago') AT TIME ZONE 'America/Santiago') AS today,
             COUNT(DISTINCT "visitorId") AS d7
      FROM "PageView" WHERE "createdAt" >= ${days(7)}`;
    const rev = await revenue();
    const signups = await db.$queryRaw<{ d: Date; n: number }[]>`
      SELECT date_trunc('day', "createdAt") AS d, COUNT(*)::int AS n FROM "User" WHERE "createdAt" >= ${days(30)} GROUP BY 1 ORDER BY 1`;
    return { users, verified, new7, new30, active7, disabled, workspaces, projects, jobs24, jobsErr24, spendMonth: spend._sum.costUsd ?? 0, postsPublished: posts, pendingIg, signups, workerAlive: await workerAlive(),
      visitorsToday: Number(visits?.today ?? 0), visitors7: Number(visits?.d7 ?? 0),
      mrr: rev.mrr, activeSubscriptions: rev.activeSubscriptions, revenueThisMonth: rev.revenueThisMonth, trialsActive: rev.trialsActive, failed30: rev.failed30 };
  },

  async users({ url }) {
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 100);
    const rows = await db.user.findMany({
      where: q ? { OR: [{ email: { contains: q } }, { name: { contains: q, mode: "insensitive" } }] } : {},
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true, email: true, name: true, createdAt: true, lastLoginAt: true, emailVerifiedAt: true, googleSub: true, disabledAt: true,
        memberships: { select: { role: true, workspace: { select: { id: true, name: true, plan: true, trusted: true, trialEndsAt: true, planValidUntil: true, _count: { select: { projects: true } } } } } },
      },
    });
    return rows.map(({ googleSub, emailVerifiedAt, memberships, ...u }) => ({
      ...u,
      verified: Boolean(emailVerifiedAt),
      google: Boolean(googleSub),
      memberships: memberships.map((m) => ({ role: m.role, workspace: { id: m.workspace.id, name: m.workspace.name, trusted: m.workspace.trusted, projects: m.workspace._count.projects, planLabel: resolvePlan(m.workspace).limits.label } })),
    }));
  },

  async workspaces() {
    const since = monthStart();
    const ws = await db.workspace.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
      select: { id: true, name: true, plan: true, trusted: true, trialEndsAt: true, planValidUntil: true, seats: true, mpStatus: true, createdAt: true, _count: { select: { projects: true, members: true } }, projects: { select: { id: true } } },
    });
    const spend = await db.providerUsage.groupBy({ by: ["projectId"], where: { createdAt: { gte: since }, projectId: { not: null } }, _sum: { costUsd: true } });
    const byProject = new Map(spend.map((s) => [s.projectId, s._sum.costUsd ?? 0]));
    return ws.map(({ projects, ...w }) => {
      const r = resolvePlan(w);
      return { ...w, effectivePlan: r.key, planLabel: r.limits.label, expired: r.expired, spendMonth: projects.reduce((t, p) => t + (byProject.get(p.id) ?? 0), 0) };
    });
  },

  async "ig-requests"() {
    const rows = await db.igAccessRequest.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 300, include: { project: { select: { id: true, domain: true } } } });
    const users = await db.user.findMany({ where: { id: { in: [...new Set(rows.map((r) => r.userId))] } }, select: { id: true, email: true } });
    const email = new Map(users.map((u) => [u.id, u.email]));
    const order = { pending: 0, invited: 1, connected: 2, rejected: 3 } as Record<string, number>;
    return rows
      .map((r) => ({ id: r.id, username: r.username, status: r.status, createdAt: r.createdAt, updatedAt: r.updatedAt, project: r.project, email: email.get(r.userId) ?? null }))
      .sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  },

  async traffic({ url }) {
    const area = url.searchParams.get("area");
    return traffic(parseRange(url.searchParams.get("days")), area === "site" || area === "app" ? area : "all");
  },
  async funnel({ url }) {
    return funnel(parseRange(url.searchParams.get("days")));
  },
  async revenue() {
    return revenue();
  },
  /** ?type=payments|subscriptions|users|events: CSV para Excel o Google Sheets */
  async export({ url }) {
    const type = url.searchParams.get("type");
    let rows: Record<string, unknown>[] = [];
    if (type === "payments") rows = (await revenue()).payments.map((p) => ({ id: p.id, fecha: p.paidAt ?? p.createdAt, workspace: p.workspace, estado: p.status, detalle: p.detail, monto: p.amount, comision: p.fee, neto: p.net, reembolsado: p.refunded, medio: p.method, pagador: p.payer }));
    else if (type === "subscriptions") rows = (await revenue()).subscriptions.map((s) => ({ workspace: s.name, dueno: s.owner, plan: s.planLabel, vencido: s.expired, estado_mp: s.mpStatus, perfiles: s.seats, proyectos: s.projects, mrr: s.mrr, ltv: s.ltv, cobros: s.payments, ultimo_cobro: s.lastPaidAt, alta: s.createdAt, fin_prueba: s.trialEndsAt, pagado_hasta: s.planValidUntil }));
    else if (type === "users") rows = (await db.user.findMany({ orderBy: { createdAt: "desc" }, select: { email: true, name: true, createdAt: true, lastLoginAt: true, emailVerifiedAt: true, disabledAt: true } })).map((u) => ({ email: u.email, nombre: u.name, alta: u.createdAt, ultimo_acceso: u.lastLoginAt, verificado: Boolean(u.emailVerifiedAt), suspendido: Boolean(u.disabledAt) }));
    else if (type === "events") rows = (await db.analyticsEvent.findMany({ where: { createdAt: { gte: days(parseRange(url.searchParams.get("days"))) } }, orderBy: { createdAt: "desc" }, take: 20000 })).map((e) => ({ fecha: e.createdAt, evento: e.name, fuente: e.source, medio: e.medium, campana: e.campaign, workspace: e.workspaceId, usuario: e.userId, datos: JSON.stringify(e.props) }));
    else throw new AuthError(400, "Tipo de exportación inválido");
    return new Response("\ufeff" + toCsv(rows), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="fsv-${type}-${new Date().toISOString().slice(0, 10)}.csv"` } });
  },
  async checks() {
    const alive = await workerAlive();
    return [...productionChecks(), { key: "worker", label: "Worker (trabajos en segundo plano)", level: alive ? "ok" : "error", detail: alive ? "Activo" : "No responde: revisa el servicio worker" }];
  },
};

const POSTS: Record<string, (c: Ctx) => Promise<unknown>> = {
  /** {userId, disabled}: suspender o reactivar una cuenta (cierra sus sesiones) */
  async "users/status"({ body, me }) {
    const userId = String(body.userId ?? "");
    if (userId === me.id) throw new AuthError(400, "No puedes suspender tu propia cuenta");
    if (body.disabled && (await isInstanceAdmin(userId))) throw new AuthError(400, "No se puede suspender a un administrador de la instancia");
    await db.user.update({ where: { id: userId }, data: { disabledAt: body.disabled ? new Date() : null } });
    if (body.disabled) await db.session.deleteMany({ where: { userId } });
    return { ok: true };
  },
  /** {id, status}: invitado (le llega un correo con los pasos), rechazado, etc. */
  async "ig-requests/status"({ body, url }) {
    const status = String(body.status ?? "") as IgRequestStatus;
    if (!IG_REQUEST_STATUS.includes(status)) throw new AuthError(400, "Estado inválido");
    const r = await setIgRequestStatus(String(body.id ?? ""), status, appBaseUrl(url.origin));
    return { ok: true, status: r.status };
  },
  /** Sincroniza ahora las suscripciones y los cobros con Mercado Pago (además del job diario de las 06:20). */
  async "billing/sync"() {
    const { mpConfigured, syncAllSubscriptions } = await import("@/lib/mercadopago");
    if (!mpConfigured()) throw new AuthError(400, "Falta MP_ACCESS_TOKEN: Mercado Pago no está configurado");
    return syncAllSubscriptions();
  },
  /** {userId}: marcar el correo como verificado a mano */
  async "users/verify"({ body }) {
    await db.user.updateMany({ where: { id: String(body.userId ?? ""), emailVerifiedAt: null }, data: { emailVerifiedAt: new Date() } });
    return { ok: true };
  },
  /** {workspaceId, plan}: asignar plan a mano (sin cobro) */
  async "workspaces/plan"({ body }) {
    const plan = String(body.plan ?? "");
    if (!isPlan(plan)) throw new AuthError(400, "Plan inválido");
    const w = await db.workspace.findUniqueOrThrow({ where: { id: String(body.workspaceId ?? "") }, select: { trusted: true } });
    if (w.trusted) throw new AuthError(400, "El workspace de la instancia no tiene plan");
    // a mano: sin vencimiento; "trial" da 7 días nuevos desde hoy
    await db.workspace.update({ where: { id: String(body.workspaceId) }, data: { plan, planValidUntil: null, ...(plan === "trial" ? { trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 864e5) } : {}) } });
    return { ok: true };
  },
};

function make(table: Record<string, (c: Ctx) => Promise<unknown>>) {
  return async (req: Request, { params }: { params: { path: string[] } }) => {
    const h = table[params.path.join("/")];
    if (!h) return fail("not found", 404);
    try {
      const me = await requireUser(req);
      // sin permiso: 404, no se revela que el panel existe
      if (!(await isInstanceAdmin(me.id))) return fail("not found", 404);
      const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
      const out = await h({ url: new URL(req.url), body, me });
      return out instanceof Response ? out : Response.json(out);
    } catch (e) {
      if (e instanceof AuthError) return fail(e.message, e.status);
      console.error("[admin]", e);
      return fail(e instanceof Error ? e.message : "Error interno", 500);
    }
  };
}

export const GET = make(GETS);
export const POST = make(POSTS);
