import { existsSync, readdirSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  define: {
    __LOCAL_MEDIA__: JSON.stringify(
      ['videos', 'cases'].flatMap((dir) =>
        existsSync('public/' + dir)
          ? readdirSync('public/' + dir).map((file) => '/' + dir + '/' + file)
          : [],
      ),
    ),
  },
  plugins: [
    react(),
    {
      name: 'zenda-leads-dev',
      configureServer(server) {
        server.middlewares.use('/api/leads', async (req, res, next) => {
          try {
            const handler = await server.ssrLoadModule('/api/leads.ts');
            await handler.default(req, res);
          } catch (error) {
            next(error);
          }
        });
      },
    },
  ],
  build: {
    // El SDK de Firestore (~600 kB) se carga bajo demanda al enviar el formulario,
    // por lo que no afecta al bundle inicial.
    chunkSizeWarningLimit: 700,
  },
});
