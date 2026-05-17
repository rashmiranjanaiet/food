import { Ban, Building2, CreditCard, TrendingUp, type LucideIcon } from 'lucide-react';
import PageFrame from '@/components/PageFrame';

const adminStats: Array<{ label: string; value: string; icon: LucideIcon }> = [
  { label: 'Restaurants', value: '312', icon: Building2 },
  { label: 'Subscriptions', value: '86', icon: CreditCard },
  { label: 'Earnings', value: 'Rs. 4.8L', icon: TrendingUp },
  { label: 'Blocked', value: '3', icon: Ban },
];

export default function AdminPage() {
  return (
    <PageFrame
      eyebrow="Super admin"
      title="Manage the MenuQR platform"
      description="Monitor restaurants, subscriptions, earnings, blocked accounts, and platform-wide growth."
    >
      <section className="container grid gap-6 py-14 md:grid-cols-4">
        {adminStats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-lg border border-gray-200 bg-white p-5 shadow-soft">
            <Icon className="h-6 w-6 text-primary" />
            <div className="mt-4 text-3xl font-bold">{value}</div>
            <p className="mt-1 text-sm text-gray-600">{label}</p>
          </article>
        ))}
      </section>
    </PageFrame>
  );
}
