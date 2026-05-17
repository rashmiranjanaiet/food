import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import PageFrame from '@/components/PageFrame';
import { Button } from '@/components/ui/button';

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    description: 'Launch one QR menu and test digital ordering.',
    features: ['1 restaurant', '50 dishes', 'QR menu link', 'Basic order list'],
  },
  {
    name: 'Pro',
    price: 'Rs. 499/mo',
    description: 'For restaurants that want video menus and analytics.',
    features: ['5 restaurants', 'Unlimited dishes', 'Video uploads', 'Analytics dashboard'],
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'For hotel groups, food courts, and franchise teams.',
    features: ['Unlimited restaurants', 'Priority support', 'Custom domain', 'Admin reporting'],
  },
];

export default function PricingPage() {
  return (
    <PageFrame
      eyebrow="Pricing"
      title="Simple plans for every food business"
      description="Start with a QR menu, then add video dishes, payments, live order flow, and analytics when your team is ready."
    >
      <section className="container grid gap-6 py-14 md:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`rounded-lg border p-6 shadow-soft ${
              plan.featured ? 'border-primary bg-orange-50' : 'border-gray-200 bg-white'
            }`}
          >
            {plan.featured && (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4" />
                Popular
              </div>
            )}
            <h2 className="text-2xl font-bold">{plan.name}</h2>
            <p className="mt-2 text-sm text-gray-600">{plan.description}</p>
            <div className="mt-6 text-3xl font-bold">{plan.price}</div>
            <ul className="mt-6 space-y-3 text-sm text-gray-700">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link href="/signup" className="mt-8 block">
              <Button className="w-full btn-primary">Choose {plan.name}</Button>
            </Link>
          </article>
        ))}
      </section>
    </PageFrame>
  );
}
