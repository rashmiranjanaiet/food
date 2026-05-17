import type { Metadata } from 'next';
import React from 'react';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'MenuQR - Digital Video Menu & QR Ordering Platform',
  description: 'Create beautiful digital video menus with QR code ordering for restaurants, hotels, cafes, and bakeries',
  keywords: 'menu, qr code, restaurant, ordering, digital menu, video menu',
  authors: [{ name: 'MenuQR Team' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://menuqr.com',
    title: 'MenuQR',
    description: 'Digital Video Menu & QR Ordering Platform',
    images: [
      {
        url: 'https://menuqr.com/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'MenuQR',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MenuQR',
    description: 'Digital Video Menu & QR Ordering Platform',
    images: ['https://menuqr.com/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="font-sans antialiased">
        <main>{children}</main>
      </body>
    </html>
  );
}
