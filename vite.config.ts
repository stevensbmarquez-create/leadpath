import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * En desarrollo local, sirve /api/* con el mismo código que usa Vercel,
 * para que `npm run dev` funcione sin instalar nada más.
 */
function localApi(env: Record<string, string>): Plugin {
  return {
    name: 'leadpath-local-api',
    configureServer(server) {
      Object.assign(process.env, env);
      server.middlewares.use('/api', async (req, res) => {
        const mod = await server.ssrLoadModule('/server/handler.ts');
        let raw = '';
        for await (const chunk of req) raw += chunk;
        const route = (req.url ?? '/').split('?')[0].replace(/^\//, '');
        const out = await mod.handleApi(route, req.method ?? 'GET', raw, req.headers);
        res.statusCode = out.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(out.body));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      localApi(env),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: 'LeadPath – Resúmenes de libros',
          short_name: 'LeadPath',
          description: 'Ideas clave de libros de liderazgo, productividad, persuasión y seguridad.',
          lang: 'es',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#0f172a',
          theme_color: '#0f766e',
          icons: [
            { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
  };
});
