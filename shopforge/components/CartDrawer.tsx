// components/CartDrawer.tsx
'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/hooks/useCart';

export default function CartDrawer() {
  const [open, setOpen] = useCart(s => [s.drawerOpen, s.setDrawerOpen]);
  const items           = useCart(s => s.items);
  const removeItem      = useCart(s => s.removeItem);
  const updateQty       = useCart(s => s.updateQuantity);

  const total = items.reduce((acc, i) => acc + (i.price / 100) * i.quantity, 0);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div className="cart-backdrop" onClick={() => setOpen(false)} />
      )}

      <div className={`cart-drawer ${open ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Your Cart ({items.length})</h2>
          <button className="cart-close" onClick={() => setOpen(false)}>✕</button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <Link href="/products" className="btn-primary" onClick={() => setOpen(false)}>
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-items">
              {items.map(item => (
                <li key={item.productId} className="cart-item">
                  <div className="cart-item-image">
                    {item.imageUrl && (
                      <Image src={item.imageUrl} alt={item.name} width={64} height={64} />
                    )}
                  </div>
                  <div className="cart-item-info">
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-price">
                      ₦{(item.price / 100).toLocaleString('en-NG')}
                    </span>
                    <div className="cart-item-qty">
                      <button onClick={() => updateQty(item.productId, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <button className="cart-remove" onClick={() => removeItem(item.productId)}>✕</button>
                </li>
              ))}
            </ul>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <span>₦{total.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
              </div>
              <Link href="/checkout" className="btn-primary full-width" onClick={() => setOpen(false)}>
                Proceed to Checkout →
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
