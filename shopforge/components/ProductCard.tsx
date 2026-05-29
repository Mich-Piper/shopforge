// components/ProductCard.tsx
import Link from 'next/link';
import Image from 'next/image';

interface Product {
  _id: string;
  slug: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  category: string;
  stock: number;
}

export default function ProductCard({ product }: { product: Product }) {
  const priceNaira        = product.price / 100;
  const comparePriceNaira = product.comparePrice ? product.comparePrice / 100 : null;
  const discount = comparePriceNaira
    ? Math.round((1 - priceNaira / comparePriceNaira) * 100)
    : null;

  return (
    <Link href={`/products/${product.slug}`} className="product-card">
      <div className="product-image-wrap">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="product-image"
          />
        ) : (
          <div className="product-image-placeholder" />
        )}
        {discount && (
          <span className="product-badge">-{discount}%</span>
        )}
        {product.stock === 0 && (
          <span className="product-badge out-of-stock">Out of stock</span>
        )}
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-price">
          <span className="price-current">
            ₦{priceNaira.toLocaleString('en-NG')}
          </span>
          {comparePriceNaira && (
            <span className="price-compare">
              ₦{comparePriceNaira.toLocaleString('en-NG')}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
