'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassTabBar } from '@/components/liquid-glass/glass-tab-bar';
import { setGlassTempo } from '@/components/liquid-glass/engine';
import {
  ShoppingBag,
  Package,
  Receipt,
  ExternalLink,
  Menu,
  X,
  SlidersHorizontal,
  BarChart3,
} from 'lucide-react';

export default function AdminShell({ children, onNewProductClick }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dbHealthy, setDbHealthy] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [user, setUser] = useState('Admin');

  useEffect(() => {
    setGlassTempo('quick');
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('insys_auth');
      if (stored) {
        try {
          const authData = JSON.parse(stored);
          if (authData.adminId) setUser(authData.adminId);
        } catch {}
      }
    }
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('insys_auth');
      window.location.href = '/login';
    }
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    { label: 'Orders', href: '/website/orders', icon: ShoppingBag },
    { label: 'Products', href: '/website/products', icon: Package },
    { label: 'Billing', href: '/website/billing/insight', icon: Receipt },
    { label: 'Analytics', href: '/website/analytics', icon: BarChart3 },
    { label: 'Settings', href: '/website/settings', icon: SlidersHorizontal },
  ];

  const tabBarItems = useMemo(
    () => [
      {
        value: '/website/orders',
        label: 'Orders',
        icon: (
          <span className="flex items-center justify-center">
            <ShoppingBag className="w-[21px] h-[21px]" strokeWidth={1.85} />
          </span>
        ),
      },
      {
        value: '/website/products',
        label: 'Products',
        icon: (
          <span className="flex items-center justify-center">
            <Package className="w-[21px] h-[21px]" strokeWidth={1.85} />
          </span>
        ),
      },
      {
        value: '/website/billing/insight',
        label: 'Billing',
        icon: (
          <span className="flex items-center justify-center">
            <Receipt className="w-[21px] h-[21px]" strokeWidth={1.85} />
          </span>
        ),
      },
      {
        value: '/website/settings',
        label: 'Settings',
        icon: (
          <span className="flex items-center justify-center">
            <SlidersHorizontal className="w-[21px] h-[21px]" strokeWidth={1.85} />
          </span>
        ),
      },
    ],
    []
  );

  const activeTabValue = useMemo(() => {
    if (pathname.includes('/products')) return '/website/products';
    if (pathname.includes('/billing')) return '/website/billing/insight';
    if (pathname.includes('/settings')) return '/website/settings';
    return '/website/orders';
  }, [pathname]);

  const getPageTitle = () => {
    if (pathname.includes('/orders')) return 'Orders';
    if (pathname.includes('/products')) return 'Products';
    if (pathname.includes('/billing/desk')) return 'Billing Desk';
    if (pathname.includes('/billing')) return 'Billing Overview';
    if (pathname.includes('/analytics')) return 'Analytics';
    if (pathname.includes('/settings')) return 'Settings';
    return 'Aesthetx Ways Admin';
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans text-neutral-900">

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-5 h-16 bg-[#111111] text-white sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 -ml-1.5 text-white/80 hover:text-white"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-bold tracking-wider text-sm">Aesthetx Ways</span>
        </div>

        <a
          href="https://aesthetxways.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[12px] text-white/70 hover:text-white"
        >
          <span>Store</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </header>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#111111] border-b border-[#222222] px-4 py-3 space-y-1 z-40">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href === '/website/orders' && pathname.includes('/orders'));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-white text-[#111111]' : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 w-full pb-24 sm:pb-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="w-full flex-1 flex flex-col min-w-0"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Liquid Glass Tab Bar (desktop & mobile) */}
      <GlassTabBar
        aria-label="Admin Navigation"
        items={tabBarItems}
        value={activeTabValue}
        onValueChange={(nextHref) => {
          if (nextHref && nextHref !== activeTabValue) {
            router.push(nextHref);
          }
        }}
        className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-50"
      />
    </div>
  );
}
