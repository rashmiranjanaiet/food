import { Mail, MapPin, Phone } from 'lucide-react';
import PageFrame from '@/components/PageFrame';
import { Button } from '@/components/ui/button';

export default function ContactPage() {
  return (
    <PageFrame
      eyebrow="Contact"
      title="Talk to MenuQR"
      description="Use this page for sales, onboarding, restaurant setup help, or deployment support."
    >
      <section className="container grid gap-8 py-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          {[
            { icon: Mail, label: 'support@menuqr.com' },
            { icon: Phone, label: '+91 7000 000 000' },
            { icon: MapPin, label: 'Mumbai, India' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-gray-700">{label}</span>
            </div>
          ))}
        </div>
        <form className="rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2">
            <input className="input-base" placeholder="Name" />
            <input className="input-base" placeholder="Phone" />
          </div>
          <input className="input-base mt-4 w-full" placeholder="Email" />
          <textarea className="input-base mt-4 min-h-32 w-full" placeholder="Message" />
          <Button type="button" className="btn-primary mt-5">Send message</Button>
        </form>
      </section>
    </PageFrame>
  );
}
