// Cloudflare Pages Function: GET /api/admin/dia?fecha=AAAA-MM-DD
// Datos de un día para la página /admin (back office de SOLO LECTURA):
// reservas y pedidos de cada restaurante, y correos que Hermes aún no ha procesado.
//
// Seguridad, en dos capas:
//   1. Cloudflare Access protege /admin y /api/admin (inicio de sesión con código por email).
//   2. Esta función comprueba además el token de Access (cabecera Cf-Access-Jwt-Assertion).
//      Si faltan ACCESS_TEAM_DOMAIN o ACCESS_AUD, o el token no es válido, responde 401/503:
//      nunca devuelve datos sin login.
//
// Solo hace SELECT. Los cambios (anular, confirmar, mover) se piden a Hermes.
//
// Configuración en Pages → Settings:
//   - Bindings → D1 database: nombre DB, base de datos "galia".
//   - Variables: ACCESS_TEAM_DOMAIN = https://<equipo>.cloudflareaccess.com
//                ACCESS_AUD         = "Application Audience (AUD) Tag" de la aplicación de Access.

interface Env {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** Fecha de hoy en París: "2026-12-14". */
const hoyParis = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(),
  );

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return json({ error: 'Back office sin configurar (faltan ACCESS_TEAM_DOMAIN y ACCESS_AUD).' }, 503);
  }
  const email = await usuarioAccess(request, env.ACCESS_TEAM_DOMAIN, env.ACCESS_AUD);
  if (!email) return json({ error: 'No autorizado. Vuelve a cargar la página para iniciar sesión.' }, 401);
  if (!env.DB) return json({ error: 'Falta el binding DB (base de datos D1 "galia").' }, 503);

  const pedida = new URL(request.url).searchParams.get('fecha');
  const fecha = pedida && /^\d{4}-\d{2}-\d{2}$/.test(pedida) ? pedida : hoyParis();

  const [restaurantes, reservas, pedidos, correos] = await env.DB.batch([
    env.DB.prepare(`SELECT id, nombre, tipo FROM restaurantes ORDER BY id`),
    env.DB.prepare(
      `SELECT id, restaurante, fecha, hora, personas, nombre, telefono, email, tipo, origen, estado,
              mensaje, notas_internas, extra, creada_en
         FROM reservas
        WHERE fecha = ?1
        ORDER BY restaurante, hora, id`,
    ).bind(fecha),
    env.DB.prepare(
      `SELECT id, restaurante, cliente, telefono, detalle, total_eur, recogida_en, origen, estado, notas, creado_en
         FROM pedidos
        WHERE coalesce(substr(recogida_en, 1, 10), substr(creado_en, 1, 10)) = ?1
        ORDER BY restaurante, coalesce(recogida_en, creado_en), id`,
    ).bind(fecha),
    env.DB.prepare(
      `SELECT id, restaurante, recibido_en, remitente, asunto
         FROM correos
        WHERE estado = 'nuevo'
        ORDER BY recibido_en
        LIMIT 50`,
    ),
  ]);

  return json({
    fecha,
    usuario: email,
    generado: new Date().toISOString(),
    restaurantes: restaurantes.results,
    reservas: reservas.results,
    pedidos: pedidos.results,
    correosPendientes: correos.results,
  });
};

// ---------------------------------------------------------------------------
// Verificación del token de Cloudflare Access (JWT RS256 firmado por el equipo).

type Jwk = JsonWebKey & { kid: string };
let certs: { keys: Jwk[]; hasta: number } | null = null;

async function clavesAccess(team: string): Promise<Jwk[]> {
  if (certs && certs.hasta > Date.now()) return certs.keys;
  const r = await fetch(`${team}/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error(`certs ${r.status}`);
  const { keys } = (await r.json()) as { keys: Jwk[] };
  certs = { keys, hasta: Date.now() + 10 * 60_000 };
  return keys;
}

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** Devuelve el email del usuario si el token es válido para esta aplicación; si no, null. */
async function usuarioAccess(request: Request, teamDomain: string, aud: string): Promise<string | null> {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) return null;
  try {
    const team = teamDomain.replace(/\/+$/, '');
    const header = JSON.parse(new TextDecoder().decode(b64url(h))) as { kid?: string; alg?: string };
    if (header.alg !== 'RS256') return null;
    const jwk = (await clavesAccess(team)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(s), new TextEncoder().encode(`${h}.${p}`));
    if (!ok) return null;
    const c = JSON.parse(new TextDecoder().decode(b64url(p))) as { aud?: string | string[]; exp?: number; iss?: string; email?: string };
    const auds = Array.isArray(c.aud) ? c.aud : [c.aud];
    if (!auds.includes(aud)) return null;
    if (!c.exp || c.exp * 1000 < Date.now()) return null;
    if (c.iss !== team) return null;
    return c.email ?? 'usuario';
  } catch {
    return null;
  }
}
