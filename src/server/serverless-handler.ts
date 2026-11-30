import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from './app.ts';

let cachedApp: ReturnType<typeof createApiApp> | null = null;

export default function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    if (!cachedApp) {
      cachedApp = createApiApp();
    }
    return cachedApp(req as never, res as never);
  } catch (error) {
    console.error('Vercel handler bootstrap error:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Falha ao inicializar API administrativa.' }));
    }
  }
}
