'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export const HOME_SCROLL_Y_KEY = 'aw_home_scroll_y';
export const HOME_SCROLL_PENDING_KEY = 'aw_home_scroll_restore';

/**
 * Smoothly fades out on internal navigation, fades in the incoming route,
 * and tracks Home scroll position before leaving `/` so HomeClient restores it on return.
 */
export default function PageTransition({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [exitingPath, setExitingPath] = useState(null);
  const navTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const lastHomeScrollYRef = useRef(0);
  const prevPathnameRef = useRef(pathname);

  const isExiting = Boolean(exitingPath && exitingPath !== pathname);

  useEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (prevPath === '/' && pathname !== '/') {
      try {
        if (lastHomeScrollYRef.current > 0) {
          sessionStorage.setItem(HOME_SCROLL_Y_KEY, String(lastHomeScrollYRef.current));
          sessionStorage.setItem(HOME_SCROLL_PENDING_KEY, '1');
        }
      } catch {}
      return;
    }

    if (pathname !== '/') return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const recordScroll = () => {
      // Do not overwrite saved scroll with 0 while a restore on Home is still pending
      try {
        if (sessionStorage.getItem(HOME_SCROLL_PENDING_KEY) === '1' && window.scrollY === 0) {
          return;
        }
      } catch {}
      const y = Math.round(window.scrollY);
      lastHomeScrollYRef.current = y;
      try {
        sessionStorage.setItem(HOME_SCROLL_Y_KEY, String(y));
      } catch {}
    };

    window.addEventListener('scroll', recordScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', recordScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!exitingPath) return;
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = setTimeout(() => {
      setExitingPath(null);
    }, 1500);

    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, [exitingPath, pathname]);

  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;

      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let destUrl;
      try {
        destUrl = new URL(rawHref, window.location.origin);
      } catch {
        return;
      }

      if (destUrl.origin !== window.location.origin) return;

      const currentFull = `${window.location.pathname}${window.location.search}`;
      const destFull = `${destUrl.pathname}${destUrl.search}`;

      // Skip fade when clicking link to the exact active route
      if (destFull === currentFull) {
        return;
      }

      // Leaving Home -> snapshot exact vertical scroll immediately before fade/push
      if (window.location.pathname === '/' && destUrl.pathname !== '/') {
        const y = Math.round(window.scrollY);
        lastHomeScrollYRef.current = y;
        try {
          sessionStorage.setItem(HOME_SCROLL_Y_KEY, String(y));
          if (y > 0) sessionStorage.setItem(HOME_SCROLL_PENDING_KEY, '1');
        } catch {}
      }

      const returningToSavedHome =
        destUrl.pathname === '/' &&
        window.location.pathname !== '/' &&
        (() => {
          try {
            return sessionStorage.getItem(HOME_SCROLL_PENDING_KEY) === '1';
          } catch {
            return false;
          }
        })();

      e.preventDefault();
      if (navTimerRef.current) clearTimeout(navTimerRef.current);

      const destHref = `${destFull}${destUrl.hash || ''}`;
      try {
        router.prefetch(destHref);
      } catch {}

      setExitingPath(destUrl.pathname);
      navTimerRef.current = setTimeout(() => {
        router.push(destHref, returningToSavedHome ? { scroll: false } : undefined);
      }, 170);
    };

    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, [router]);

  return (
    <div
      key={pathname}
      className={`flex-1 flex flex-col w-full ${
        isExiting
          ? 'opacity-0 translate-y-1 transition-all duration-180 ease-out pointer-events-none'
          : 'animate-page-enter'
      }`}
    >
      {children}
    </div>
  );
}
