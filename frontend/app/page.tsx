'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, BarChart3, Users, QrCode, Video, TrendingUp } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';

export default function Home() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 },
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-blue-50 to-white">
      <Navigation />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 pt-32 text-center md:py-32">
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block rounded-full bg-blue-100 px-4 py-2">
            <span className="text-sm font-semibold text-blue-700">🚀 Launch Your Digital Menu Today</span>
          </div>

          <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-tight md:text-6xl">
            Digital Video Menu with{' '}
            <span className="gradient-text bg-gradient-to-r from-primary to-accent">QR Ordering</span>
          </h1>

          <p className="mx-auto max-w-2xl text-xl text-gray-600">
            Create beautiful digital menus with auto-playing videos. Get unlimited QR codes for seamless customer ordering. Perfect for restaurants, hotels, cafes, and bakeries.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button size="lg" className="btn-primary w-full sm:w-auto">
                Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#demo">
              <Button size="lg" variant="outline" className="btn-outline w-full sm:w-auto">
                Watch Demo
              </Button>
            </Link>
          </div>

          <div className="flex flex-col justify-center gap-4 pt-8 text-sm text-gray-600 sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="text-2xl">✅</span>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              <span>Setup in 5 minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎯</span>
              <span>Free forever plan</span>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="demo" className="border-y bg-white py-16">
        <div className="container grid items-center gap-8 md:grid-cols-[0.8fr_1.2fr]">
          <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-lg border-8 border-gray-950 bg-white shadow-elevated">
            <QrCode className="h-28 w-28 text-gray-950" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Scan, watch, order</h2>
            <p className="mt-4 text-gray-600">
              Guests scan a table QR, browse video dishes, add items to cart, enter table notes, and place an order without waiting for a printed menu.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <motion.div
          className="space-y-16"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <div className="text-center">
            <h2 className="text-4xl font-bold">Powerful Features</h2>
            <p className="mt-4 text-xl text-gray-600">Everything you need to run your digital menu</p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: <Video className="h-12 w-12" />,
                title: 'Video Menu System',
                description: 'Upload stunning dish videos with auto-play. Create engaging menu experiences with full video control.',
              },
              {
                icon: <QrCode className="h-12 w-12" />,
                title: 'QR Code Generation',
                description: 'Unique QR codes for each restaurant. Print, download as PNG/PDF, or display on screens.',
              },
              {
                icon: <BarChart3 className="h-12 w-12" />,
                title: 'Real-time Analytics',
                description: 'Track orders, revenue, and customer insights. Make data-driven decisions instantly.',
              },
              {
                icon: <Zap className="h-12 w-12" />,
                title: 'Instant Ordering',
                description: 'Customers add items to cart and checkout. Seamless one-click ordering process.',
              },
              {
                icon: <Users className="h-12 w-12" />,
                title: 'Multi-Restaurant',
                description: 'Manage unlimited restaurants. Each with separate menu, QR, and analytics.',
              },
              {
                icon: <TrendingUp className="h-12 w-12" />,
                title: 'Payment Integration',
                description: 'Razorpay, Stripe, and Cash on Delivery. Secure and seamless payments.',
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="card-hover"
                variants={fadeInUp}
              >
                <div className="mb-4 rounded-lg bg-gradient-primary p-4 text-white w-fit">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold">{feature.title}</h3>
                <p className="mt-2 text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold">Simple, Transparent Pricing</h2>
          <p className="mt-4 text-xl text-gray-600">Choose the perfect plan for your business</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              name: 'Free',
              price: '₹0',
              features: ['1 Restaurant', 'Up to 50 Dishes', 'Basic Analytics', 'QR Codes'],
              cta: 'Get Started',
              popular: false,
            },
            {
              name: 'Pro',
              price: '₹499',
              period: '/month',
              features: ['5 Restaurants', 'Unlimited Dishes', 'Advanced Analytics', 'Video Menu', 'Priority Support'],
              cta: 'Start Pro Trial',
              popular: true,
            },
            {
              name: 'Enterprise',
              price: 'Custom',
              features: ['Unlimited Everything', 'White Label', 'API Access', 'Dedicated Support', 'Custom Integration'],
              cta: 'Contact Sales',
              popular: false,
            },
          ].map((plan, index) => (
            <motion.div
              key={index}
              className={`rounded-xl border-2 p-8 ${
                plan.popular ? 'border-primary bg-gradient-to-b from-blue-50 to-white shadow-lg' : 'border-gray-200'
              }`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              {plan.popular && (
                <div className="mb-4 inline-block rounded-full bg-primary px-4 py-1 text-sm font-bold text-white">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold">{plan.name}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                {plan.period && <span className="text-gray-600">{plan.period}</span>}
              </div>
              <ul className="mt-8 space-y-4">
                {plan.features.map((feature, fIndex) => (
                  <li key={fIndex} className="flex items-center gap-2">
                    <span className="text-primary">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-8 block">
                <Button className={plan.popular ? 'btn-primary w-full' : 'btn-outline w-full'}>
                  {plan.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
