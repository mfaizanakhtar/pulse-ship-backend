import type { Request } from 'express';
import { upsertOrder } from '../../services/orders/upsertOrder';

export default async function ordersUpdated(req: Request, payload: any) {
  const shop = (req as any).shopDomain as string;
  await upsertOrder(shop || 'sandbox.myshopify.com', payload);
  console.log('orders/updated upserted', payload?.id ?? payload?.admin_graphql_api_id, 'shop', shop);
}