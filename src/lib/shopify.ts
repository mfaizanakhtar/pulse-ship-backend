import { shopifyApi } from '@shopify/shopify-api';
import { env } from '../config/env';
export const shopify = shopifyApi({
  apiKey: env.apiKey,
  apiSecretKey: env.apiSecret,
  hostName: env.appUrl.replace(/^https?:\/\//,''),
  apiVersion: env.apiVersion,
  isEmbeddedApp: false
});