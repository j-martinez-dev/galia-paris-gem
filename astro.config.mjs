// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Producción: www.restaurantgalia.com en la raíz. Para una copia de pruebas en otra URL:
//   SITE_URL=https://usuario.github.io BASE_PATH=/repo npm run build
const site = process.env.SITE_URL ?? 'https://www.restaurantgalia.com';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  // Genera /galia.html, /reservation.html... igual que la web anterior,
  // para no romper enlaces ni posicionamiento.
  build: { format: 'file' },
  trailingSlash: 'never',
  // Fuera del sitemap: el back office (/admin), /news (solo redirige a la portada) y la 404.
  integrations: [sitemap({ filter: (page) => !/\/(admin|news|404)(\.html)?$/.test(new URL(page).pathname) })],
  vite: { plugins: [tailwindcss()] },
});
