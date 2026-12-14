// Cloudflare Pages Function: GET /api/admin/dia?fecha=AAAA-MM-DD
// Datos de un día para la página /admin (back office de SOLO LECTURA):
// reservas y pedidos de cada restaurante, y correos que Hermes aún no ha procesado.
//
// Necesita una sesión abierta con usuario y contraseña (functions/_lib/sesion.ts);
// sin ella responde 401 y no da datos. Solo hace SELECT. Los cambios se piden a Hermes.
//
// Configuración en Pages → Settings:
//   - Bindings → D1 database: nombre DB, base de datos "galia".
//   - Variables and secrets → secreto ADMIN_USUARIOS (ver CLAUDE.md → "Back office").
import { usuarioSesion, configurado, json, type EnvSesion } from '../../_lib/sesion';

interface Env extends EnvSesion {
  DB: D1Database;
}

/** Fecha de hoy en París: "2026-12-14". */
const hoyParis = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(),
  );

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!configurado(env)) return json({ error: 'Back office sin usuarios (falta el secreto ADMIN_USUARIOS).' }, 503);
  const usuario = await usuarioSesion(request, env);
  if (!usuario) return json({ error: 'Sin sesión.' }, 401);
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
    usuario,
    generado: new Date().toISOString(),
    restaurantes: restaurantes.results,
    reservas: reservas.results,
    pedidos: pedidos.results,
    correosPendientes: correos.results,
  });
};
