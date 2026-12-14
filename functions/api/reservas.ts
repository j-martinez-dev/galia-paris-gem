// Cloudflare Pages Function para la web de Galia: POST /api/reservas
// Pasa el formulario tal cual al Worker "galia-api" por un service binding
// (sin salir a Internet y sin claves en la web). El Worker valida, comprueba
// Turnstile, guarda en D1 y avisa por email.
//
// En Pages → Settings → Bindings → Service binding: nombre GALIA_API, servicio galia-api.
// En src/content/restaurant.yaml: formulaires.reservation: /api/reservas

interface Env {
  GALIA_API: Fetcher;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  url.pathname = '/web/reserva';
  return env.GALIA_API.fetch(new Request(url, request));
};
