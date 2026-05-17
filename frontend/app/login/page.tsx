'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, LockKeyhole } from 'lucide-react';
import PageFrame from '@/components/PageFrame';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const { login, error, isLoading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await login(email, password);
    const loggedInUser = useAuthStore.getState().user;

    if (loggedInUser) {
      router.push(loggedInUser.role === 'owner' || loggedInUser.role === 'admin' ? '/dashboard' : '/orders');
    }
  };

  return (
    <PageFrame
      eyebrow="Login"
      title="Welcome back"
      description="Sign in to manage restaurants, menus, QR codes, orders, and analytics."
    >
      <section className="container flex justify-center py-14">
        <form onSubmit={handleSubmit} className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
          <Button type="button" variant="outline" className="w-full">
            <KeyRound className="h-4 w-4" />
            Continue with Google
          </Button>
          <div className="my-5 h-px bg-gray-200" />
          <input
            className="input-base w-full"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <input
            className="input-base mt-4 w-full"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <div className="mt-4 flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-gray-600">
              <input type="checkbox" className="rounded border-gray-300 text-primary" />
              Remember me
            </label>
            <Link href="#" className="text-primary">Forgot password?</Link>
          </div>
          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          <Button type="submit" className="btn-primary mt-6 w-full" disabled={isLoading}>
            <LockKeyhole className="h-4 w-4" />
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
          <p className="mt-5 text-center text-sm text-gray-600">
            New here? <Link href="/signup" className="font-semibold text-primary">Create account</Link>
          </p>
        </form>
      </section>
    </PageFrame>
  );
}
