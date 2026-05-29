// app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';

export async function GET(req: NextRequest) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const page     = parseInt(searchParams.get('page')  || '1');
  const limit    = parseInt(searchParams.get('limit') || '12');
  const category = searchParams.get('category');
  const search   = searchParams.get('q');
  const sort     = searchParams.get('sort') || 'newest';

  const filter: Record<string, unknown> = { isActive: true };
  if (category) filter.category = category;
  if (search)   filter.$text = { $search: search };

  const sortMap: Record<string, Record<string, number>> = {
    newest:       { createdAt: -1 },
    'price-asc':  { price: 1 },
    'price-desc': { price: -1 },
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-__v')
      .lean(),
    Product.countDocuments(filter),
  ]);

  return NextResponse.json({
    products,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  const slug = body.name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');

  const product = await Product.create({ ...body, slug });
  return NextResponse.json(product, { status: 201 });
}
