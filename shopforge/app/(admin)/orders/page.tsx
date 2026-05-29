// app/(admin)/orders/page.tsx
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';

const STATUS_COLORS: Record<string, string> = {
  pending:    '#f59e0b',
  paid:       '#3b82f6',
  processing: '#8b5cf6',
  shipped:    '#06b6d4',
  delivered:  '#10b981',
  cancelled:  '#ef4444',
  refunded:   '#6b7280',
};

async function getOrders(status?: string) {
  await connectDB();
  const filter = status ? { status } : {};
  return Order.find(filter)
    .populate('customer', 'name email')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const orders = await getOrders(searchParams.status);

  return (
    <div className="admin-page">
      <h1>Orders</h1>

      <div className="filter-bar">
        {['', 'pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
          <a
            key={s}
            href={s ? `/admin/orders?status=${s}` : '/admin/orders'}
            className={`filter-pill ${searchParams.status === s || (!searchParams.status && s === '') ? 'active' : ''}`}
          >
            {s || 'All'}
          </a>
        ))}
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>Order Ref</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order: any) => (
              <tr key={order._id}>
                <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{order.reference}</td>
                <td>
                  <div>{order.customer?.name}</div>
                  <div style={{ color: '#8b949e', fontSize: 12 }}>{order.customer?.email}</div>
                </td>
                <td>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</td>
                <td style={{ fontWeight: 600 }}>
                  ₦{(order.total / 100).toLocaleString('en-NG')}
                </td>
                <td>
                  <span
                    className="badge"
                    style={{ background: STATUS_COLORS[order.status] + '22', color: STATUS_COLORS[order.status] }}
                  >
                    {order.status}
                  </span>
                </td>
                <td style={{ color: '#8b949e' }}>
                  {new Date(order.createdAt).toLocaleDateString('en-GB')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
