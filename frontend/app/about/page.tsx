import { BarChart3, QrCode, ShieldCheck, Video } from 'lucide-react';
import PageFrame from '@/components/PageFrame';

const values = [
  { icon: QrCode, title: 'Fast table ordering', text: 'Every restaurant gets a unique QR menu that customers can open instantly.' },
  { icon: Video, title: 'Food-first experience', text: 'Video dishes help guests choose with confidence before ordering.' },
  { icon: BarChart3, title: 'Clear operations', text: 'Owners can track dishes, orders, revenue, and recent customers.' },
  { icon: ShieldCheck, title: 'Secure foundation', text: 'JWT auth, rate limiting, validation, Helmet, and upload controls are built in.' },
];

export default function AboutPage() {
  return (
    <PageFrame
      eyebrow="About MenuQR"
      title="A modern operating layer for restaurants"
      description="MenuQR helps hotels, restaurants, cafes, and bakeries turn a printed menu into a live digital ordering experience."
    >
      <section className="container grid gap-6 py-14 md:grid-cols-4">
        {values.map(({ icon: Icon, title, text }) => (
          <article key={title} className="rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
            <Icon className="h-8 w-8 text-primary" />
            <h2 className="mt-4 text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm text-gray-600">{text}</p>
          </article>
        ))}
      </section>
      <section className="border-y bg-gray-50">
        <div className="container grid gap-8 py-14 md:grid-cols-3">
          {[
            ['Unlimited', 'restaurants supported'],
            ['3', 'payment modes planned'],
            ['24/7', 'QR menu availability'],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="text-4xl font-bold text-primary">{value}</div>
              <p className="mt-2 text-gray-600">{label}</p>
            </div>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}
