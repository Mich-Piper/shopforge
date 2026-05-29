// lib/paystack.ts
import axios from 'axios';

const client = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
});

export interface InitializeResult {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializeTransaction(params: {
  email: string;
  amount: number;      // in kobo
  reference: string;
  callback_url?: string;
  metadata?: Record<string, unknown>;
}): Promise<InitializeResult> {
  const { data } = await client.post('/transaction/initialize', params);
  if (!data.status) throw new Error(data.message);
  return data.data;
}

export async function verifyTransaction(reference: string) {
  const { data } = await client.get(`/transaction/verify/${reference}`);
  if (!data.status) throw new Error(data.message);
  return data.data;
}

export async function refundTransaction(transaction: string, amount?: number) {
  const { data } = await client.post('/refund', { transaction, amount });
  if (!data.status) throw new Error(data.message);
  return data.data;
}
