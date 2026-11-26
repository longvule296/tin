import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { getDb } from './server/db.ts';
import { seedDatabaseIfEmpty } from './server/seed.ts';
import { registerApiRoutes } from './server/routes.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function createApp() {
  const app = express();

  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));
  app.use(express.urlencoded({ extended: true, limit: '6mb' }));

  // Ensure DB schema and initial THCS historical curriculum seed data exist
  const db = await getDb();
  await seedDatabaseIfEmpty(db, false);

  // Register API routes
  registerApiRoutes(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  return app;
}

const appPromise = createApp();

// Start server when running directly (Node / AI Studio / local dev)
if (!process.env.VERCEL) {
  appPromise
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

// Export handler for Vercel Serverless compatibility
export default async function handler(req: express.Request, res: express.Response) {
  const app = await appPromise;
  return app(req, res);
}
