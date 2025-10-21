// src/config/env.ts
import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT ?? 3000),

  // use .env if present, otherwise a safe default
  mongoUrl: process.env.MONGO_URL || 'mongodb://localhost:27017/pulse_ship',

  // REQUIRED for verifying webhook HMAC
  apiSecret: process.env.SHOPIFY_API_SECRET || 'shpss_localdev_example',

  // OPTIONAL for local sandbox (kept, but not required)
  apiKey: process.env.SHOPIFY_API_KEY || 'local_dev_key',
  appUrl: process.env.SHOPIFY_APP_URL || 'http://localhost:3000',
  apiVersion: (process.env.SHOPIFY_API_VERSION || '2025-10') as any,
};

// Only fail if the truly-required ones are missing
if (!env.mongoUrl) throw new Error('Missing env: MONGO_URL');
if (!env.apiSecret) throw new Error('Missing env: SHOPIFY_API_SECRET');