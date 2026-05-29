// app/(store)/products/page.tsx
import { Suspense } from 'react';
import ProductGrid from '@/components/ProductGrid';
import ProductFilters from '@/components/ProductFilters';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';

interface SearchParams {
  category?: string;
  sort?: string;
  page?: string;
}

export const revalidate = 60; // ISR: revalidate every 60 seconds

async function getProducts(params: SearchParams) {
  await connectDB();

  const page     = parseInt(params.page || '1');
  const limit    = 12;
  const filter: Record<string, unknown> = { isActive: true };
  if (params.category) filter.category = params.category;

  const sortMap: Record<string, Record<string, number>> = {
    newest:     { createdAt: -1 },
    'price-asc':  { price: 1 },
    'price-desc': { price: -1 },
  };
  const sort = sortMap[params.sort || 'newest'] || { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return { products, total, pages: Math.ceil(total / limit), page };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { products, total, pages, page } = await getProducts(searchParams);

  return (
    <main className="products-page">
      <div className="products-header">
        <h1>All Products</h1>
        <span>{total} items</span>
      </div>

      <div className="products-layout">
        <aside>
          <ProductFilters activeCategory={searchParams.category} />
        </aside>

        <section>
          <Suspense fallback={<div>Loading…</div>}>
            <ProductGrid products={products} />
          </Suspense>

          {pages > 1 && (
            <div className="pagination">
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <a
                  key={p}
                  href={`/products?page=${p}&category=${searchParams.category || ''}&sort=${searchParams.sort || ''}`}
                  className={p === page ? 'active' : ''}
                >
                  {p}
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
