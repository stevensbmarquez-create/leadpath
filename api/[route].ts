// Función serverless de Vercel: atiende /api/status, /api/chat y /api/summary.
import { handleApi } from '../server/handler.js';

export const config = { maxDuration: 120 };

export default async function handler(req: any, res: any) {
  const route = String(req.query?.route ?? '');
  const raw = typeof req.body === 'string' ? req.body : req.body ? JSON.stringify(req.body) : '';
  const out = await handleApi(route, req.method ?? 'GET', raw, req.headers ?? {});
  res.status(out.status).setHeader('Cache-Control', 'no-store').json(out.body);
}
