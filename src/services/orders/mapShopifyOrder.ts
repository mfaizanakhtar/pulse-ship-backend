type Json = Record<string, any>;

const isGid = (v: unknown): v is string => typeof v === 'string' && v.startsWith('gid://');
const idFromGid = (gid?: string) => gid ? gid.split('/').pop() : undefined;

const money = (amount: unknown, currency?: unknown) =>
  amount==null && currency==null ? undefined : { amount: String(amount ?? ''), currencyCode: currency as string|undefined };

const mapAddress = (a?: Json) => a && ({
  name: a.name ?? [a.first_name, a.last_name].filter(Boolean).join(' '),
  firstName: a.firstName ?? a.first_name, lastName: a.lastName ?? a.last_name,
  company: a.company, phone: a.phone, address1: a.address1, address2: a.address2,
  city: a.city, province: a.province ?? a.provinceCode, country: a.country ?? a.countryName,
  countryCode: a.countryCode ?? a.country_code, zip: a.zip ?? a.zipCode
}) || undefined;

function mapLineItems(p: Json): any[] {
  if (Array.isArray(p.line_items)) {
    const c = p.currency;
    return p.line_items.map((li: Json) => ({
      lineId: String(li.id ?? ''), productId: li.product_id!=null?String(li.product_id):undefined,
      variantId: li.variant_id!=null?String(li.variant_id):undefined, sku: li.sku,
      title: li.title, variantTitle: li.variant_title, quantity: Number(li.quantity ?? 0),
      price: money(li.price, c), taxable: !!li.taxable,
      fulfillableQuantity: li.fulfillable_quantity!=null?Number(li.fulfillable_quantity):undefined,
      fulfillmentStatus: li.fulfillment_status ?? undefined, requiresShipping: li.requires_shipping,
      vendor: li.vendor
    }));
  }
  const nodes = p?.lineItems?.nodes;
  if (Array.isArray(nodes)) {
    return nodes.map((n: Json) => ({
      lineId: isGid(n.id) ? n.id : undefined,
      productId: isGid(n.product?.id) ? idFromGid(n.product.id) : undefined,
      variantId: isGid(n.variant?.id) ? idFromGid(n.variant.id) : undefined,
      sku: n.sku ?? n.variant?.sku, title: n.name ?? n.title,
      variantTitle: n.variantTitle ?? n.variant?.title,
      quantity: Number(n.quantity ?? n.currentQuantity ?? 0),
      price: money(n.originalUnitPriceSet?.shopMoney?.amount, n.originalUnitPriceSet?.shopMoney?.currencyCode),
      taxable: n.taxable ?? undefined, fulfillableQuantity: n.unfulfilledQuantity ?? undefined,
      fulfillmentStatus: n.fulfillmentStatus ?? undefined, requiresShipping: n.requiresShipping ?? undefined,
      vendor: n.vendor
    }));
  }
  return [];
}

export function mapShopifyOrder(shopDomain: string, payload: Json) {
  const isRest = !!payload.id && typeof payload.id !== 'string';
  const gid =
    (isGid(payload.id) && payload.id) ||
    (isGid(payload.admin_graphql_api_id) && payload.admin_graphql_api_id) || undefined;

  const orderId =
    (!isRest && idFromGid(gid)) || (payload.id!=null ? String(payload.id) : undefined);

  const currency =
    payload.currency ?? payload?.currentTotalPriceSet?.shopMoney?.currencyCode ?? payload?.presentmentCurrency;

  const mapped = {
    shopDomain,
    orderId: orderId!, orderGid: gid,
    orderName: payload.name ?? (payload.number!=null ? `#${payload.number}` : undefined),

    createdAt: new Date(payload.created_at ?? payload.createdAt ?? Date.now()),
    updatedAt: new Date(payload.updated_at ?? payload.updatedAt ?? Date.now()),
    closedAt: payload.closed_at ? new Date(payload.closed_at)
      : payload.closedAt ? new Date(payload.closedAt) : undefined,
    cancelledAt: payload.cancelled_at ? new Date(payload.cancelled_at)
      : payload.cancelledAt ? new Date(payload.cancelledAt) : undefined,
    cancelReason: payload.cancel_reason ?? payload.cancelReason,

    financialStatus: payload.financial_status ?? payload.financialStatus,
    fulfillmentStatus: payload.fulfillment_status ?? payload.fulfillmentStatus,
    currencyCode: currency,

    currentSubtotalPrice: money(payload.subtotal_price ?? payload?.currentSubtotalPriceSet?.shopMoney?.amount, currency),
    currentTotalPrice:    money(payload.total_price ?? payload?.currentTotalPriceSet?.shopMoney?.amount, currency),
    currentTotalTax:      money(payload.total_tax ?? payload?.currentTotalTaxSet?.shopMoney?.amount, currency),
    totalDiscounts:       money(payload.total_discounts ?? payload?.totalDiscountsSet?.shopMoney?.amount, currency),
    totalShippingPrice:   money(payload.total_shipping_price_set?.shop_money?.amount ?? payload?.totalShippingPriceSet?.shopMoney?.amount, currency),

    customerId:
      (isGid(payload.customer?.id)&&idFromGid(payload.customer.id)) ||
      (payload.customer?.id!=null?String(payload.customer.id):undefined),
    customerEmail: payload.contact_email ?? payload.email ?? payload.customer?.email ?? undefined,
    customerPhone: payload.customer?.phone ?? payload.phone ?? undefined,
    customerTags: Array.isArray(payload.customer?.tags) ? payload.customer.tags
      : typeof payload.customer?.tags==='string' ? payload.customer.tags.split(',').map((t:string)=>t.trim()).filter(Boolean)
      : undefined,

    billingAddress:  mapAddress(payload.billing_address ?? payload.billingAddress),
    shippingAddress: mapAddress(payload.shipping_address ?? payload.shippingAddress),

    lineItems: mapLineItems(payload),
    raw: payload
  };

  if (!mapped.orderId) throw new Error('Order payload missing id/gid');
  return mapped;
}