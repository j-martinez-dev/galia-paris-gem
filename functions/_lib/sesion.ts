// Login del back office con usuario y contraseña (sin servicios externos).
//
// Usuarios: secreto ADMIN_USUARIOS en Pages (Settings → Variables and secrets, tipo "Secret"),
// una línea por persona:
//   usuario:pbkdf2$100000$<sal en base64>$<hash en base64>
// La línea se genera en /admin-usuario.html (en el propio navegador, la contraseña no se envía a ningún sitio).
//
// Sesión: cookie firmada (HMAC-SHA256) que caduca a las 12 horas. La clave de firma se deriva de
// ADMIN_USUARIOS, así que al cambiar o quitar un usuario se cierran todas las sesiones.

export interface EnvSesion {
  ADMIN_USUARIOS?: string;
}

export const COOKIE = 'galia_admin';
const DURACION_S = 12 * 60 * 60;
const te = new TextEncoder();

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b)));
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (b: ArrayBuffer | Uint8Array) => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Compara en tiempo constante (sin cortar en el primer byte distinto). */
function iguales(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

function usuarios(env: EnvSesion): Map<string, string> {
  const m = new Map<string, string>();
  for (const linea of (env.ADMIN_USUARIOS ?? '').split(/\r?\n/)) {
    const i = linea.indexOf(':');
    if (i > 0) m.set(linea.slice(0, i).trim().toLowerCase(), linea.slice(i + 1).trim());
  }
  return m;
}

export const configurado = (env: EnvSesion) => usuarios(env).size > 0;

async function pbkdf2(clave: string, sal: Uint8Array, iteraciones: number) {
  const k = await crypto.subtle.importKey('raw', te.encode(clave), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteraciones }, k, 256));
}

// Hash de relleno para que un usuario inexistente tarde lo mismo que uno real.
const RELLENO = `pbkdf2$100000$${b64(new Uint8Array(16))}$${b64(new Uint8Array(32))}`;

/** Devuelve el nombre de usuario si usuario y contraseña son correctos; si no, null. */
export async function comprobar(env: EnvSesion, usuario: string, clave: string): Promise<string | null> {
  const nombre = usuario.trim().toLowerCase();
  const guardado = usuarios(env).get(nombre);
  const [alg, it, sal, hash] = (guardado ?? RELLENO).split('$');
  const n = Number(it);
  if (alg !== 'pbkdf2' || !Number.isInteger(n) || n < 10_000 || n > 100_000 || !sal || !hash) return null;
  try {
    const ok = iguales(await pbkdf2(clave, deB64(sal), n), deB64(hash));
    return ok && guardado ? nombre : null;
  } catch {
    return null;
  }
}

async function claveFirma(env: EnvSesion) {
  const material = await crypto.subtle.digest('SHA-256', te.encode(`galia-admin-sesion\n${env.ADMIN_USUARIOS ?? ''}`));
  return crypto.subtle.importKey('raw', material, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/** Cabecera Set-Cookie con una sesión nueva para `usuario`. */
export async function crearSesion(env: EnvSesion, usuario: string) {
  const datos = b64url(te.encode(JSON.stringify({ u: usuario, exp: Math.floor(Date.now() / 1000) + DURACION_S })));
  const firma = b64url(await crypto.subtle.sign('HMAC', await claveFirma(env), te.encode(datos)));
  return `${COOKIE}=${datos}.${firma}; Path=/; Max-Age=${DURACION_S}; HttpOnly; Secure; SameSite=Strict`;
}

export const cerrarSesion = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

/** Usuario de la sesión de la petición, o null si no hay sesión válida. */
export async function usuarioSesion(request: Request, env: EnvSesion): Promise<string | null> {
  if (!configurado(env)) return null;
  const valor = (request.headers.get('Cookie') ?? '')
    .split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  const [datos, firma] = valor?.split('.') ?? [];
  if (!datos || !firma) return null;
  try {
    const desB64url = (s: string) => deB64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
    const ok = await crypto.subtle.verify('HMAC', await claveFirma(env), desB64url(firma), te.encode(datos));
    if (!ok) return null;
    const { u, exp } = JSON.parse(new TextDecoder().decode(desB64url(datos))) as { u?: string; exp?: number };
    if (!u || !exp || exp * 1000 < Date.now() || !usuarios(env).has(u)) return null;
    return u;
  } catch {
    return null;
  }
}

export const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
