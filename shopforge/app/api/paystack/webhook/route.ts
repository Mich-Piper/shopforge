// app/api/paystack/webhook/route.ts
import { createHmac } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';

export async function POST(req: NextRequest) {
  const signature = req.headers.get('x-paystack-signature');
  const body      = await req.text();

  // Verify HMAC-SHA512 signature
  const hash = createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest('hex');

  if (hash !== signature) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const event = JSON.parse(body);
  await connectDB();

  switch (event.event) {
    case 'charge.success': {
      const order = await Order.findOneAndUpdate(
        { reference: event.data.reference },
        {
          status:  'paid',
          paidAt:  new Date(),
          paystackData: {
            id:       event.data.id,
            channel:  event.data.channel,
            currency: event.data.currency,
          },
        },
        { new: true }
      );

      // Decrement stock for each item
      if (order) {
        await Promise.all(
          order.items.map((item: any) =>
            Product.findByIdAndUpdate(item.product, {
              $inc: { stock: -item.quantity },
            })
          )
        );
      }
      break;
    }

    case 'charge.dispute.create': {
      await Order.findOneAndUpdate(
        { 'paystackData.id': event.data.transaction },
        { status: 'disputed' }
      );
      break;
    }

    case 'refund.processed': {
      await Order.findOneAndUpdate(
        { reference: event.data.transaction_reference },
        { status: 'refunded' }
      );
      break;
    }
  }

  return new NextResponse('OK', { status: 200 });
}
