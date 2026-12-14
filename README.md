# Restaurant Galia — www.restaurantgalia.com

Web estática (Astro + Tailwind) en francés, español e inglés.

- Contenido editable: `src/content/` (YAML) y `src/assets/` (fotos).
- Guía completa para editar (personas y agentes): [CLAUDE.md](CLAUDE.md).

```bash
npm install
npm run dev     # http://localhost:4321
npm run build   # valida el contenido y genera dist/
```

Versión de pruebas: GitHub Pages, publicada sola al hacer push a `main` (`.github/workflows/deploy.yml`).
Web definitiva: Cloudflare Pages (`npm run build`, salida `dist/`; las reservas van por `functions/api/reservas.ts`).
