import { clientIp, memLimit } from "@/lib/auth";
import { recordPageView, type BeaconBody } from "@/lib/analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Beacon de analítica (sendBeacon desde el navegador). Responde 204 siempre: el navegador no espera respuesta. */
export async function POST(req: Request) {
  const none = new Response(null, { status: 204 });
  // un navegador real no manda más de unas pocas vistas por minuto
  if (!memLimit(`t:${clientIp(req)}`, 120, 60_000)) return none;
  const text = await req.text().catch(() => "");
  if (!text || text.length > 4000) return none;
  let body: BeaconBody;
  try {
    body = JSON.parse(text);
  } catch {
    return none;
  }
  await recordPageView(req, body).catch((e) => console.error("[analytics] vista", e instanceof Error ? e.message : e));
  return none;
}
