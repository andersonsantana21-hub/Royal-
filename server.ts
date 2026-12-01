import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { processRoyalChat } from './api/chat.ts';
import { getPublicRuntimeConfig } from './api/public-config.ts';
import { validateServerLeadPayload } from './api/leads.ts';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'royal-car-manaus' });
  });

  app.get('/api/public-config', (_req, res) => {
    res.json(getPublicRuntimeConfig());
  });

  app.post('/api/leads/validate', (req, res) => {
    const result = validateServerLeadPayload(req.body ?? {});
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(200).json(result.sanitized);
  });

  app.post('/api/chat', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip =
      typeof forwarded === 'string'
        ? forwarded.split(',')[0].trim()
        : req.socket.remoteAddress || 'local';
    const result = await processRoyalChat(req.body ?? {}, ip);
    res.status(result.status).json(result.payload);
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Royal Car Manaus server running at http://localhost:${port}`);
  });
}

startServer();
