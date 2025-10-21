import mongoose, { Schema, InferSchemaType } from 'mongoose';

const Money = new Schema({ amount: String, currencyCode: String }, { _id: false });
const Address = new Schema({
  name: String, firstName: String, lastName: String, company: String, phone: String,
  address1: String, address2: String, city: String, province: String,
  country: String, countryCode: String, zip: String
},{ _id:false });

const LineItem = new Schema({
  lineId: String, productId: String, variantId: String, sku: String,
  title: String, variantTitle: String, quantity: Number, price: Money,
  taxable: Boolean, fulfillableQuantity: Number, fulfillmentStatus: String,
  requiresShipping: Boolean, vendor: String
},{ _id:false });

const OrderSchema = new Schema({
  shopDomain: { type: String, required: true },
  orderId:    { type: String, required: true },
  orderGid:   String, orderName: String,
  createdAt: Date, updatedAt: Date, closedAt: Date,
  cancelledAt: Date, cancelReason: String,
  financialStatus: String, fulfillmentStatus: String, currencyCode: String,
  currentSubtotalPrice: Money, currentTotalPrice: Money,
  currentTotalTax: Money, totalDiscounts: Money, totalShippingPrice: Money,
  customerId: String, customerEmail: String, customerPhone: String, customerTags: [String],
  billingAddress: Address, shippingAddress: Address,
  lineItems: [LineItem],
  raw: Schema.Types.Mixed
},{ timestamps:true, versionKey:false, minimize:true });

OrderSchema.index({ shopDomain:1, orderId:1 }, { unique:true });
OrderSchema.index({ createdAt:-1 });
OrderSchema.index({ 'lineItems.sku':1 });
OrderSchema.index({ customerEmail:1 });

export type OrderDoc = InferSchemaType<typeof OrderSchema>;
export const OrderModel = mongoose.model<OrderDoc>('Order', OrderSchema);