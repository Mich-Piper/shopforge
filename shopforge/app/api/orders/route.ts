// app/api/orders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { initializeTransaction } from '@/lib/paystack';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();

  const { shippingAddress, cartItems } = await req.json();

  // Validate and price items from DB (never trust client prices)
  const productIds = cartItems.map((i: any) => i.productId);
  const products   = await Product.find({ _id: { $in: productIds }, isActive: true }).lean();

  if (products.length !== cartItems.length) {
    return NextResponse.json({ error: 'One or more products are unavailable' }, { status: 400 });
  }

  const items = cartItems.map((ci: any) => {
    const product = products.find(p => String(p._id) === ci.productId)!;
    return {
      product:  product._id,
      name:     product.name,
      sku:      product.sku,
      price:    product.price,       // kobo from DB
      quantity: ci.quantity,
      imageUrl: product.images[0] || '',
    };
  });

  const subtotal = items.reduce((acc: number, i: any) => acc + i.price * i.quantity, 0);
  const shipping  = subtotal >= 5_000_00 ? 0 : 2_000_00; // free shipping over ₦5,000
  const total     = subtotal + shipping;
  const reference = `SF-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  const order = await Order.create({
    customer: session.user.id,
    items,
    subtotal,
    shipping,
    total,
    reference,
    shippingAddress,
    status: 'pending',
  });

  const paystackResult = await initializeTransaction({
    email:       session.user.email!,
    amount:      total,
    reference,
    callback_url: `${process.env.NEXTAUTH_URL}/checkout/confirm?ref=${reference}`,
    metadata:    { orderId: String(order._id) },
  });

  return NextResponse.json({
    orderId:          String(order._id),
    authorizationUrl: paystackResult.authorization_url,
  });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const orders = await Order.find({ customer: session.user.id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return NextResponse.json(orders);
}
