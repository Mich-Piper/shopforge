// app/(store)/checkout/page.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  sku: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [step, setStep] = useState<'address' | 'review' | 'paying'>('address');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', line1: '', line2: '', city: '', state: '', phone: '',
  });

  async function handlePlaceOrder() {
    setLoading(true);
    try {
      // 1. Create order + get Paystack auth URL
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingAddress: form }),
      });
      const { authorizationUrl } = await res.json();

      // 2. Redirect to Paystack hosted checkout
      window.location.href = authorizationUrl;
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  return (
    <main className="checkout-page">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        <div className="checkout-form">
          {step === 'address' && (
            <section>
              <h2>Delivery Address</h2>
              {(['name','line1','line2','city','state','phone'] as const).map(field => (
                <div key={field} className="form-field">
                  <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                  <input
                    value={form[field]}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    placeholder={field === 'line2' ? 'Apartment, suite… (optional)' : ''}
                  />
                </div>
              ))}
              <button
                className="btn-primary"
                onClick={() => setStep('review')}
                disabled={!form.name || !form.line1 || !form.city || !form.phone}
              >
                Continue to Review
              </button>
            </section>
          )}

          {step === 'review' && (
            <section>
              <h2>Review Order</h2>
              <div className="address-summary">
                <strong>{form.name}</strong>
                <p>{form.line1}{form.line2 && `, ${form.line2}`}</p>
                <p>{form.city}, {form.state}</p>
                <p>{form.phone}</p>
                <button className="link" onClick={() => setStep('address')}>Edit</button>
              </div>
              <button
                className="btn-primary"
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? 'Processing…' : 'Pay with Paystack →'}
              </button>
            </section>
          )}
        </div>

        <aside className="order-summary">
          <h2>Order Summary</h2>
          <p className="summary-note">Cart items loaded from session</p>
        </aside>
      </div>
    </main>
  );
}
