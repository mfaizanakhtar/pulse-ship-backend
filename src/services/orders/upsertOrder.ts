import { OrderModel } from '../../models/Order';
import { mapShopifyOrder } from './mapShopifyOrder';

export async function upsertOrder(shopDomain: string, payload: any) {
  const doc = mapShopifyOrder(shopDomain, payload);
  await OrderModel.updateOne(
    { shopDomain: doc.shopDomain, orderId: doc.orderId },
    { $set: doc },
    { upsert: true, setDefaultsOnInsert: true }
  );
}