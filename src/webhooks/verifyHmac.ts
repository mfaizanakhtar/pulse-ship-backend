import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export function verifyHmac(req: Request, res: Response, next: NextFunction) {
  const hmacHeader = req.header('X-Shopify-Hmac-Sha256') || '';
  const body: Buffer = (req as any).rawBody;
  if (!hmacHeader || !body) return res.sendStatus(401);

  const digestBase64 = crypto.createHmac('sha256', env.apiSecret).update(body).digest('base64');
  const valid = crypto.timingSafeEqual(Buffer.from(digestBase64, 'base64'), Buffer.from(hmacHeader, 'base64'));
  if (!valid) return res.sendStatus(401);

  (req as any).shopDomain = req.header('X-Shopify-Shop-Domain');
  (req as any).topic = req.header('X-Shopify-Topic');
  (req as any).eventId = req.header('X-Shopify-Event-Id');
  next();
}