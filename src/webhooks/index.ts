import express, { Request, Response } from 'express';
import { verifyHmac } from './verifyHmac';
import ordersCreate from './handlers/ordersCreate';
import ordersUpdated from './handlers/ordersUpdated'

const router = express.Router();
const seen = new Set<string>();
setInterval(() => seen.clear(), 10 * 60 * 1000).unref();

const handlers: Record<string, (req: Request, payload: any) => Promise<void>> = {
  'ORDERS_CREATE': ordersCreate,
  'ORDERS_UPDATED': ordersUpdated
};

router.post('/', verifyHmac, (req: Request, res: Response) => {
  res.status(200).end(); // ACK fast

  const id = (req as any).eventId as string | undefined;
  if (id) { if (seen.has(id)) return; seen.add(id); }

  let payload: any;
  try { payload = JSON.parse((req as any).rawBody.toString('utf8')); }
  catch (e) { console.error('Invalid JSON payload', e); return; }

  const topic = String((req as any).topic ?? '').toUpperCase();
  const handler = handlers[topic] ?? ordersCreate; // default for sandbox
  handler(req, payload).catch(e => console.error('handler error', e));
});

export default router;