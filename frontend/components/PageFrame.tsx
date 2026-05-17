'use client';

import React from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

interface PageFrameProps {
  eyebrow?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export default function PageFrame({
  eyebrow,
  title,
  description,
  children,
}: PageFrameProps) {
  return (
    <div className="min-h-screen bg-white text-gray-950">
      <Navigation />
      <main className="pt-28">
        <section className="border-b bg-gradient-to-b from-orange-50 via-white to-white">
          <div className="container py-14 md:py-20">
            {eyebrow && (
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
              {title}
            </h1>
            <p className="mt-5 max-w-3xl text-lg text-gray-600 md:text-xl">
              {description}
            </p>
          </div>
        </section>
        {children}
      </main>
      <Footer />
    </div>
  );
}
