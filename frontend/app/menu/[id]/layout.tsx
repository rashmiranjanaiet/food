import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Digital Menu',
  description: 'Restaurant digital food menu',
  authors: [],
  openGraph: {
    title: 'Digital Menu',
    description: 'Restaurant digital food menu',
  },
  twitter: {
    title: 'Digital Menu',
    description: 'Restaurant digital food menu',
  },
};

export default function PublicMenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
