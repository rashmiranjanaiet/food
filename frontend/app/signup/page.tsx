'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store } from 'lucide-react';
import PageFrame from '@/components/PageFrame';
import { Button } from '@/components/ui/button';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { User } from '@/types';

interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export default function SignupPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [form, setForm] = useState({
    name: '',
    restaurantName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');

    const response = await authApi.signup<AuthResponse>({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role: 'owner',
    });

    if (!response.success || !response.data) {
      setStatus('error');
      setMessage(response.message || 'Account could not be created');
      return;
    }

    setUser(response.data.user);
    setToken(response.data.token);
    localStorage.setItem('pendingRestaurantName', form.restaurantName.trim());
    setStatus('success');
    setMessage('Account created. Opening your dashboard...');
    router.push('/dashboard');
  };

  return (
    <PageFrame
      eyebrow="Register"
      title="Create your restaurant workspace"
      description="Set up your account, add restaurant details, upload video dishes, and publish your QR menu."
    >
      <section className="container flex justify-center py-14">
        <form onSubmit={handleSubmit} className="w-full max-w-xl rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              className="input-base"
              placeholder="Owner name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              required
            />
            <input
              className="input-base"
              placeholder="Restaurant name"
              value={form.restaurantName}
              onChange={(event) => updateField('restaurantName', event.target.value)}
              required
            />
          </div>
          <input
            className="input-base mt-4 w-full"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            required
          />
          <input
            className="input-base mt-4 w-full"
            placeholder="Phone number"
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            required
          />
          <input
            className="input-base mt-4 w-full"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            minLength={6}
            required
          />
          {message && (
            <div
              className={`mt-4 rounded-lg px-4 py-3 text-sm ${
                status === 'error'
                  ? 'bg-red-50 text-red-700'
                  : 'bg-green-50 text-green-700'
              }`}
            >
              {message}
            </div>
          )}
          <Button type="submit" className="btn-primary mt-6 w-full" disabled={status === 'loading'}>
            <Store className="h-4 w-4" />
            {status === 'loading' ? 'Creating account...' : 'Create account'}
          </Button>
          <p className="mt-5 text-center text-sm text-gray-600">
            Already have an account? <Link href="/login" className="font-semibold text-primary">Login</Link>
          </p>
        </form>
      </section>
    </PageFrame>
  );
}
