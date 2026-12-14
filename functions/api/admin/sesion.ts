// Cloudflare Pages Function del login del back office.
//   POST   /api/admin/sesion  { usuario, clave }  → abre sesión (cookie)
//   DELETE /api/admin/sesion                      → cierra sesión
//   GET    /api/admin/sesion                      → { usuario } si hay sesión
import { comprobar, configurado, crearSesion, cerrarSesion, usuarioSesion, json, type EnvSesion } from '../../_lib/sesion';

export const onRequestPost: PagesFunction<EnvSesion> = async ({ request, env }) => {
  if (!configurado(env)) return json({ error: 'Back office sin usuarios (falta el secreto ADMIN_USUARIOS).' }, 503);
  // Solo peticiones de la propia web (la página /admin), no formularios de otros sitios.
  const origen = request.headers.get('Origin');
  if (origen && origen !== new URL(request.url).origin) return json({ error: 'Origen no permitido.' }, 403);

  let usuario = '';
  let clave = '';
  try {
    const d = (await request.json()) as { usuario?: unknown; clave?: unknown };
    usuario = typeof d.usuario === 'string' ? d.usuario.slice(0, 100) : '';
    clave = typeof d.clave === 'string' ? d.clave.slice(0, 200) : '';
  } catch {
    return json({ error: 'Petición no válida.' }, 400);
  }

  const nombre = await comprobar(env, usuario, clave);
  if (!nombre) {
    // Pequeña espera para frenar los intentos repetidos.
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: 'Usuario o contraseña incorrectos.' }, 401);
  }
  return json({ usuario: nombre }, 200, { 'Set-Cookie': await crearSesion(env, nombre) });
};

export const onRequestDelete: PagesFunction<EnvSesion> = async () => json({ ok: true }, 200, { 'Set-Cookie': cerrarSesion() });

export const onRequestGet: PagesFunction<EnvSesion> = async ({ request, env }) => {
  const usuario = await usuarioSesion(request, env);
  return usuario ? json({ usuario }) : json({ error: 'Sin sesión.' }, 401);
};
