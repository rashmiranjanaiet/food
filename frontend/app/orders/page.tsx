import { Clock, PackageCheck, ReceiptText, type LucideIcon } from 'lucide-react';
import PageFrame from '@/components/PageFrame';

const orderRows: Array<{
  id: string;
  status: string;
  items: string;
  icon: LucideIcon;
}> = [
  { id: 'MQ-1042', status: 'Preparing', items: 'Paneer Roll, Masala Tea', icon: Clock },
  { id: 'MQ-1039', status: 'Ready', items: 'Veg Burger, Fries', icon: PackageCheck },
  { id: 'MQ-1032', status: 'Delivered', items: 'Cold Coffee, Brownie', icon: ReceiptText },
];

export default function OrdersPage() {
  return (
    <PageFrame
      eyebrow="Orders"
      title="Track customer orders"
      description="Customers can review active and completed orders from the QR ordering flow."
    >
      <section className="container space-y-4 py-14">
        {orderRows.map(({ id, status, items, icon: Icon }) => (
          <article key={id} className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <Icon className="h-6 w-6 text-primary" />
              <div>
                <h2 className="text-lg font-bold">{id}</h2>
                <p className="text-sm text-gray-600">{items}</p>
              </div>
            </div>
            <span className="badge-primary w-fit">{status}</span>
          </article>
        ))}
      </section>
    </PageFrame>
  );
}
