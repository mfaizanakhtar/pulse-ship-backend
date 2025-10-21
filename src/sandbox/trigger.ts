// add this at the very top
import 'dotenv/config';

import crypto from 'crypto';
import http from 'http';

const secret = process.env.SHOPIFY_API_SECRET || 'shpss_localdev_example'; // matches server


const bodyObj = {
  id: 1234567890,
  name: '#1001',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  currency: 'USD',
  subtotal_price: '19.99',
  total_price: '24.98',
  total_tax: '0.00',
  total_discounts: '0.00',
  line_items: [
    { id: 111, product_id: 555, variant_id: 777, sku: 'SKU-1', title: 'Tee', variant_title: 'Blue / M', quantity: 1, price: '19.99', taxable: true, requires_shipping: true, vendor: 'Acme' }
  ],
  customer: { id: 222, email: 'buyer@example.com', phone: '+123456789', tags: 'vip,newsletter' },
  shipping_address: { first_name: 'Jane', last_name: 'Doe', address1: '1 Main', city: 'City', province: 'CA', country: 'US', zip: '94000' },
  billing_address:  { first_name: 'Jane', last_name: 'Doe', address1: '1 Main', city: 'City', province: 'CA', country: 'US', zip: '94000' }
};

const raw = Buffer.from(JSON.stringify(bodyObj));
const hmac = crypto.createHmac('sha256', secret).update(raw).digest('base64');

const req = http.request(
  'http://localhost:3000/webhooks',
  { method: 'POST', headers: {
    'Content-Type': 'application/json',
    'Content-Length': raw.length,
    'X-Shopify-Topic': 'orders/create',
    'X-Shopify-Shop-Domain': 'sandbox.myshopify.com',
    'X-Shopify-Event-Id': crypto.randomUUID(),
    'X-Shopify-Hmac-Sha256': hmac
  }},
  (res) => {
    console.log('Webhook status:', res.statusCode);
    res.on('data', d => process.stdout.write(d));
  }
);
req.on('error', (e) => console.error(e));
req.write(raw);
req.end();