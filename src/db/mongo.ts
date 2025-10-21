import mongoose from 'mongoose';
import { env } from '../config/env';

let connected = false;
export async function connectMongo() {
  if (connected) return;
  await mongoose.connect(env.mongoUrl, { maxPoolSize: 10, autoIndex: true } as any);
  connected = true;
  console.log('Mongo connected:', env.mongoUrl);
}