/** Cobros de Mercado Pago (simulado) → registro de pagos, eventos y métricas del panel admin. Requiere DATABASE_URL. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { db } from "./db";
import { applyPreapproval, handleMpNotification, setMpFetch, syncPaymentsOf, type Preapproval } from "./mercadopago";
import { funnel, revenue, traffic } from "./admin-metrics";
import { recordPageView, track } from "./analytics";

const enabled = !!process.env.DATABASE_URL;
const env = { ...process.env };
const suffix = crypto.randomUUID().slice(0, 8);
const pre = `pre${suffix}`;
let wid: string, uid: string;

before(async () => {
  if (!enabled) return;
  process.env.MP_ACCESS_TOKEN = "TEST-token";
  const u = await db.user.create({ data: { email: `metrics-${suffix}@example.com`, passwordHash: "x" } });
  uid = u.id;
  wid = (await db.workspace.create({ data: { name: `metrics ${suffix}`, members: { create: { userId: uid, role: "owner" } } } })).id;
  await db.billingOrder.create({ data: { workspaceId: wid, product: "pro", provider: "mercadopago", providerId: pre, amount: 19980, seats: 2 } });
});
after(async () => {
  setMpFetch(null);
  process.env = env;
  if (!enabled) return;
  await db.payment.deleteMany({ where: { preapprovalId: pre } });
  await db.analyticsEvent.deleteMany({ where: { workspaceId: wid } });
  await db.pageView.deleteMany({ where: { visitorId: { startsWith: `v${suffix}` } } });
  await db.analyticsEvent.deleteMany({ where: { visitorId: { startsWith: `v${suffix}` } } });
  await db.workspace.deleteMany({ where: { id: wid } });
  await db.user.deleteMany({ where: { id: uid } });
  await db.$disconnect();
});

const preapproval = (status: string): Preapproval => ({
  id: pre, status, external_reference: wid,
  auto_recurring: { transaction_amount: 19980, currency_id: "CLP" },
  summarized: { last_charged_date: new Date(Date.now() - 864e5).toISOString() },
  next_payment_date: new Date(Date.now() + 29 * 864e5).toISOString(),
});
const payment = (id: string, status: string, extra: Record<string, unknown> = {}) => ({
  id, status, status_detail: status === "approved" ? "accredited" : "cc_rejected_insufficient_amount", transaction_amount: 19980, currency_id: "CLP",
  date_approved: status === "approved" ? new Date().toISOString() : null, payment_method_id: "visa", payer: { email: "Pagador@Example.com" },
  transaction_details: { net_received_amount: 18900 }, fee_details: [{ amount: 1080 }], ...extra,
});

test("cobro de suscripción: se registra con comisión y neto, y un rechazo también queda", { skip: !enabled }, async () => {
  const calls: string[] = [];
  setMpFetch((async (url: string) => {
    calls.push(url);
    if (url.includes("/authorized_payments/search")) return Response.json({ results: [
      { id: 7001, preapproval_id: pre, status: "processed", payment: { id: 9001, status: "approved" } },
      { id: 7002, preapproval_id: pre, status: "recycling", payment: { id: 9002, status: "rejected" } },
      { id: 7003, preapproval_id: pre, status: "scheduled", payment: null },
    ] });
    if (url.endsWith("/v1/payments/9001")) return Response.json(payment("9001", "approved"));
    if (url.endsWith("/v1/payments/9002")) return Response.json(payment("9002", "rejected", { transaction_details: { net_received_amount: 0 } }));
    return Response.json({ message: "no" }, { status: 404 });
  }) as any);
  assert.equal(await syncPaymentsOf(pre), 2);
  const ok = await db.payment.findUniqueOrThrow({ where: { id: "9001" } });
  assert.equal(ok.workspaceId, wid);
  assert.equal(ok.amount, 19980);
  assert.equal(ok.netAmount, 18900);
  assert.equal(ok.feeAmount, 1080);
  assert.equal(ok.payerEmail, "pagador@example.com");
  assert.equal(ok.authorizedPaymentId, "7001");
  assert.equal((await db.payment.findUniqueOrThrow({ where: { id: "9002" } })).status, "rejected");
  assert.ok(!calls.some((c) => c.includes("/v1/payments/undefined")), "un cobro programado sin pago no se consulta");
  // idempotente: correr de nuevo no duplica ni repite eventos
  await syncPaymentsOf(pre);
  assert.equal(await db.payment.count({ where: { preapprovalId: pre } }), 2);
  assert.equal(await db.analyticsEvent.count({ where: { workspaceId: wid, name: "payment_approved" } }), 1);
  assert.equal(await db.analyticsEvent.count({ where: { workspaceId: wid, name: "payment_failed" } }), 1);
});

test("aviso de pago: un reembolso actualiza el cobro; un pago ajeno no entra", { skip: !enabled }, async () => {
  setMpFetch((async (url: string) => {
    if (url.endsWith("/v1/payments/9001")) return Response.json(payment("9001", "refunded", { transaction_amount_refunded: 19980 }));
    if (url.endsWith("/v1/payments/5555")) return Response.json(payment("5555", "approved"));
    return Response.json({}, { status: 404 });
  }) as any);
  assert.equal(await handleMpNotification("payment", "9001"), true);
  const r = await db.payment.findUniqueOrThrow({ where: { id: "9001" } });
  assert.equal(r.status, "refunded");
  assert.equal(r.refundedAmount, 19980);
  assert.equal(await handleMpNotification("payment", "5555"), false);
  assert.equal(await db.payment.count({ where: { id: "5555" } }), 0);
  // vuelve a aprobado para las métricas
  await db.payment.update({ where: { id: "9001" }, data: { status: "approved", refundedAmount: 0 } });
});

test("suscripción activa: MRR, cobrado del mes y eventos de alta y baja", { skip: !enabled }, async () => {
  setMpFetch((async () => Response.json({})) as any);
  assert.equal(await applyPreapproval(preapproval("authorized")), true);
  assert.equal(await db.analyticsEvent.count({ where: { workspaceId: wid, name: "subscription_active" } }), 1);
  await applyPreapproval(preapproval("authorized"));
  assert.equal(await db.analyticsEvent.count({ where: { workspaceId: wid, name: "subscription_active" } }), 1, "resincronizar no repite el alta");
  const r = await revenue();
  const me = r.subscriptions.find((s) => s.id === wid)!;
  assert.equal(me.active, true);
  assert.equal(me.mrr, 19980);
  assert.equal(me.ltv, 19980);
  assert.ok(r.mrr >= 19980);
  assert.ok(r.revenueThisMonth >= 19980);
  assert.ok(r.payments.some((p) => p.id === "9002" && p.status === "rejected"));
  await applyPreapproval(preapproval("cancelled"));
  assert.equal(await db.analyticsEvent.count({ where: { workspaceId: wid, name: "subscription_cancelled" } }), 1);
  assert.equal((await revenue()).subscriptions.find((s) => s.id === wid)!.mrr, 0);
});

const req = (ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1") =>
  new Request("http://localhost:3000/api/t", { method: "POST", headers: { "user-agent": ua, "accept-language": "es-CL,es;q=0.9", host: "localhost:3000" } });

test("visitas: bots fuera, landing con fuente, embudo atribuido", { skip: !enabled }, async () => {
  const v = `v${suffix}aaaa`;
  assert.equal((await recordPageView(req("Googlebot/2.1 (+http://www.google.com/bot.html) compatible"), { p: "/search", v, s: `${v}s1`, e: true })).skipped, "bot");
  assert.equal((await recordPageView(req(), { p: "/search?x=1", r: "https://www.google.cl/", v, s: `${v}s1`, e: true })).ok, true);
  assert.equal((await recordPageView(req(), { p: "/search/auditoria-gratis", v, s: `${v}s1`, e: false })).ok, true);
  assert.equal((await recordPageView(req(), { p: "/p/cmxq9k66x000btxk6w02ep71y/audit", v, s: `${v}s2`, e: true })).ok, true);
  const pv = await db.pageView.findMany({ where: { visitorId: v }, orderBy: { id: "asc" } });
  assert.deepEqual(pv.map((p) => [p.path, p.area]), [["/search", "site"], ["/search/auditoria-gratis", "site"], ["/p/:id/audit", "app"]]);
  assert.equal(pv[0].referrer, "google.cl");
  assert.equal(pv[0].country, "CL");
  assert.equal(pv[0].device, "móvil");
  await track("free_audit", { visitorId: v, props: { host: "x.cl", score: 70 } });
  const ev = await db.analyticsEvent.findFirstOrThrow({ where: { visitorId: v, name: "free_audit" } });
  assert.equal(ev.source, "google");
  assert.equal(ev.medium, "orgánico");
  const t = await traffic(1, "site");
  assert.ok(t.current.visitors >= 1);
  assert.ok(t.channels.some((c) => c.key === "Búsqueda orgánica"));
  assert.ok(t.pages.some((p) => p.key === "/search/auditoria-gratis"));
  const f = await funnel(1);
  assert.ok(f.steps.find((s) => s.key === "free_audit")!.n >= 1);
});
