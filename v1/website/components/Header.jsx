'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';

import { getCartItems } from './cart/cartStore';
import { isProductStockOut } from '@/lib/productStatus';
import LoginModal from './auth/LoginModal';

export default function Header() {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCatalog, setSearchCatalog] = useState([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const searchInputRef = useRef(null);
  const router = useRouter();

  const [loginModalStep, setLoginModalStep] = useState('mobile');

  // Listen for global open-login-modal events
  useEffect(() => {
    const handleOpenLogin = (e) => {
      setLoginModalStep(e?.detail?.step || 'mobile');
      setIsLoginOpen(true);
    };
    window.addEventListener('open-login-modal', handleOpenLogin);
    return () => window.removeEventListener('open-login-modal', handleOpenLogin);
  }, []);

  // Lazy-load product catalog when Search drawer opens
  useEffect(() => {
    if (!searchOpen || searchCatalog.length > 0 || isSearchLoading) return;
    let active = true;
    setIsSearchLoading(true);
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.products)) {
          setSearchCatalog(data.products);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsSearchLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchOpen, searchCatalog.length, isSearchLoading]);

  // Sync cart count reactively
  useEffect(() => {
    const updateCount = () => {
      const items = getCartItems();
      const count = items.reduce((acc, it) => acc + (it.quantity || 1), 0);
      setCartCount(count);
    };
    updateCount();
    window.addEventListener('cart-updated', updateCount);
    window.addEventListener('storage', updateCount);
    return () => {
      window.removeEventListener('cart-updated', updateCount);
      window.removeEventListener('storage', updateCount);
    };
  }, []);

  // Escape key handler
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        if (menuOpen) setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, menuOpen]);

  // Lock body scroll and focus input only after search overlay opens
  useEffect(() => {
    if (searchOpen) {
      document.body.style.overflow = 'hidden';
      const timer = setTimeout(() => {
        searchInputRef.current?.focus({ preventScroll: true });
      }, 50);
      return () => clearTimeout(timer);
    } else if (!menuOpen) {
      document.body.style.overflow = '';
      searchInputRef.current?.blur();
    }
  }, [searchOpen, menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else if (!searchOpen) {
      document.body.style.overflow = '';
    }
  }, [menuOpen, searchOpen]);

  if (pathname?.startsWith('/bill')) return null;

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/#shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  }

  const primaryMenuItems = [
    { label: 'Shop', href: '/', hasArrow: true },
    { label: 'Stores', href: '/stores', hasArrow: true },
    { label: 'Orders', href: '/orders', hasArrow: true },
    { label: 'Favourites', href: '/favourites', hasArrow: true },
    { label: 'Bag', href: '/cart', hasArrow: false },
  ];

  const desktopNavLinks = [
    { label: 'Shop', href: '/', active: pathname === '/' || pathname?.startsWith('/product/') },
    { label: 'Stores', href: '/stores', active: pathname === '/stores' },
    { label: 'Orders', href: '/orders', active: pathname === '/orders' || pathname?.startsWith('/order') },
    { label: 'Favourites', href: '/favourites', active: pathname === '/favourites' || pathname === '/favorites' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-zinc-100 transition-all duration-200">
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-6">
          {/* Left section: Logo */}
          <div className="flex items-center shrink-0">
            <Link href="/" className="inline-flex items-center transition-opacity hover:opacity-85" aria-label="Home">
              <img
                src="/logo_t.svg"
                alt="Aesthetx Ways Logo"
                className="h-6 sm:h-7 w-auto object-contain"
                loading="eager"
                fetchPriority="high"
              />
            </Link>
          </div>

          {/* Center section: Desktop Navigation (PC only) */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
            {desktopNavLinks.map((nav) => (
              <Link
                key={nav.href}
                href={nav.href}
                className={`relative py-1 text-[13px] tracking-[0.06em] uppercase font-medium transition-colors ${
                  nav.active ? 'text-[#111111]' : 'text-[#707072] hover:text-[#111111]'
                }`}
              >
                {nav.label}
                {nav.active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#111111] rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right section: Search, Bag, Hamburger */}
          <div className="flex items-center gap-4 sm:gap-4.5">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="transition-colors flex items-center justify-center text-[#111111]"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                <path stroke="#111111" strokeWidth="1.5" d="M13.962 16.296a6.716 6.716 0 01-3.462.954 6.728 6.728 0 01-4.773-1.977A6.728 6.728 0 013.75 10.5c0-1.864.755-3.551 1.977-4.773A6.728 6.728 0 0110.5 3.75c1.864 0 3.551.755 4.773 1.977A6.728 6.728 0 0117.25 10.5a6.726 6.726 0 01-.921 3.407c-.517.882-.434 1.988.289 2.711l3.853 3.853" />
              </svg>
            </button>

            {/* Bag Button */}
            <Link
              href="/cart"
              className="relative transition-colors flex items-center justify-center text-[#111111] w-6 h-6"
              aria-label={`Open Bag (${cartCount})`}
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                <path stroke="#111111" strokeWidth="1.5" d="M8.25 8.25V6a2.25 2.25 0 012.25-2.25h3a2.25 2.25 0 110 4.5H3.75v8.25a3.75 3.75 0 003.75 3.75h9a3.75 3.75 0 003.75-3.75V8.25H17.5" />
                {cartCount > 0 && (
                  <text
                    x="12"
                    y="14.8"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#111111"
                    fontSize="9"
                    fontWeight="700"
                    style={{ fontFamily: "'Helvetica Now Text Medium', 'Helvetica Now Text', sans-serif" }}
                  >
                    {cartCount}
                  </text>
                )}
              </svg>
            </Link>

            {/* Hamburger Button */}
            {/* <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className=" transition-colors flex items-center justify-center text-[#111111]"
              aria-label="Open Navigation Menu"
              aria-expanded={menuOpen}
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                <path stroke="#111111" strokeWidth="1.5" d="M21 5.25H3M21 12H3m18 6.75H3" />
              </svg>
            </button> */}
          </div>
        </div>
      </header>

      {/* Slide-over Drawer Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Slide-over Drawer Panel */}
      <aside
        className={`fixed top-0 right-0 bottom-0 w-[320px] sm:w-[360px] bg-white z-50 shadow-2xl flex flex-col justify-between overflow-y-auto transform transition-all duration-300 ease-out font-['Helvetica_Now_Text_Medium',sans-serif] ${
          menuOpen ? 'translate-x-0 visible pointer-events-auto' : 'translate-x-full invisible pointer-events-none'
        }`}
        style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
        role="dialog"
        aria-modal="true"
        aria-hidden={!menuOpen}
        aria-label="Navigation Menu"
      >
        <div className="p-6 sm:p-8 flex flex-col">
          {/* Close / Cross Icon Button */}
          <div className="flex justify-end pb-4">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="p-2 rounded-full hover:bg-neutral-100 text-[#111111] transition-colors"
              aria-label="Close Navigation Menu"
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                <path stroke="#111111" strokeWidth="1.5" d="M18.973 5.027L5.028 18.972m0-13.945l13.944 13.945" />
              </svg>
            </button>
          </div>

          {/* Primary Nav Links */}
          <nav className="flex flex-col gap-1 pt-2">
            {primaryMenuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between py-2.5 text-[22px] sm:text-[24px] font-bold text-[#111111] hover:text-[#707072] transition-colors"
              >
                <span>{item.label}</span>
                {item.hasArrow && (
                  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                    <path stroke="#111111" strokeWidth="1.5" d="M8.474 18.966L15.44 12 8.474 5.033" />
                  </svg>
                )}
              </Link>
            ))}
          </nav>

          {/* Personalised Picks Prompt */}
          <div className="mt-8 mb-6">
            <p className="text-[17px] text-[#707072] font-medium leading-snug max-w-[240px]">
              Get personalised picks & faster checkout
            </p>
            <div className="flex items-center gap-3 mt-4">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setIsLoginOpen(true);
                }}
                className="bg-[#111111] text-white text-[15px] font-semibold px-5 py-2.5 rounded-full hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setIsLoginOpen(true);
                }}
                className="bg-white text-[#111111] border border-[#e5e5e5] text-[15px] font-semibold px-5 py-2.5 rounded-full hover:border-[#111111] transition-colors cursor-pointer"
              >
                Login
              </button>
            </div>
          </div>

          {/* Secondary List with exact icons provided */}
          <div className="flex flex-col gap-3 pt-4 border-t border-neutral-100">
            {/* Help */}
            <Link
              href="/checkout"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3.5 py-1.5 text-[15px] font-medium text-[#111111] hover:text-[#707072] transition-colors"
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                <path stroke="#111111" strokeMiterlimit="10" strokeWidth="1.5" d="M11.99 18v-1.5M9 9.75a3 3 0 114.29 2.71c-.78.37-1.29 1.16-1.29 2.03V15m9.75-3c0 5.385-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12 6.615 2.25 12 2.25s9.75 4.365 9.75 9.75z" />
              </svg>
              <p>Help</p>
            </Link>

            {/* Bag */}
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3.5 py-1.5 text-[15px] font-medium text-[#111111] hover:text-[#707072] transition-colors text-left"
              aria-label="Bag Items"
            >
              <div className="relative w-6 h-6 flex items-center justify-center">
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                  <path stroke="#111111" strokeWidth="1.5" d="M8.25 8.25V6a2.25 2.25 0 012.25-2.25h3a2.25 2.25 0 110 4.5H3.75v8.25a3.75 3.75 0 003.75 3.75h9a3.75 3.75 0 003.75-3.75V8.25H17.5" />
                  {cartCount > 0 && (
                    <text
                      x="12"
                      y="14.8"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#111111"
                      fontSize="9"
                      fontWeight="700"
                      style={{ fontFamily: "'Helvetica Now Text Medium', 'Helvetica Now Text', sans-serif" }}
                    >
                      {cartCount}
                    </text>
                  )}
                </svg>
              </div>
              <p>Bag</p>
            </Link>

            {/* Favourites */}
            <Link
              href="/favourites"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3.5 py-1.5 text-[15px] font-medium text-[#111111] hover:text-[#707072] transition-colors"
              aria-label="Wishlist"
            >
              <svg viewBox="0 0 24 24" width="24px" height="24px">
                <path d="M17.3062 5.00888C18.1009 5.00888 18.7963 5.31065 19.3923 5.71302C20.8824 6.92012 21.0811 9.13314 19.7897 10.5414C19.6904 10.642 19.6904 10.7426 19.591 10.7426L12.0412 18.4882L4.49139 10.8432C3.19998 9.5355 3.19998 7.32249 4.49139 5.9142C4.59073 5.81361 4.59073 5.81361 4.69007 5.71302C5.28611 5.31065 6.08083 5.00888 6.77621 5.00888C7.7696 5.00888 8.763 5.41124 9.45837 6.11538L10.9485 7.62426L12.0412 8.73077L13.1339 7.62426L14.624 6.11538C15.3194 5.41124 16.3128 5.00888 17.3062 5.00888ZM17.3062 3.5C15.9154 3.5 14.5247 4.10355 13.5313 5.10947L12.0412 6.61834L10.5511 5.10947C9.55771 4.10355 8.16696 3.5 6.77621 3.5C5.68347 3.5 4.59073 3.90237 3.69668 4.60651C1.70989 6.31657 1.41187 9.43491 3.10064 11.5473C3.19998 11.6479 3.29932 11.7485 3.39866 11.8491L12.0412 20.5L20.5844 11.8491C22.4719 9.93787 22.4719 6.81953 20.5844 4.80769C20.4851 4.7071 20.3857 4.60651 20.2864 4.50592C19.4917 3.90237 18.3989 3.5 17.3062 3.5Z" fill="#111111" />
              </svg>
              <p>Favourites</p>
            </Link>

            {/* Orders */}
            <Link
              href="/orders"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3.5 py-1.5 text-[15px] font-medium text-[#111111] hover:text-[#707072] transition-colors"
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" role="img" width="24px" height="24px" fill="none">
                <path stroke="#111111" strokeMiterlimit="10" strokeWidth="1.5" d="M12 13.5v-7c0-1.74 1.01-2.75 2.25-2.75h4.39l1.61 6m0 0H3.75m16.5 0v10.5H3.75V9.75m0 0l1.61-6h5.14" />
              </svg>
              <p>Orders</p>
            </Link>

            {/* Saved Payments */}
            <div className="flex items-center gap-3.5 py-1.5 text-[15px] font-medium text-[#111111] cursor-pointer hover:text-[#707072] transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="none" viewBox="0 0 24 24">
                <path fill="#111111" d="M18 16.25h-3a.75.75 0 1 1 0-1.5h3a.75.75 0 1 1 0 1.5Z" />
                <path fill="#111111" d="M21 5H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Zm-.5 12.5h-17v-6.1h17v6.1Zm-17-7.6V6.5h17v3.4h-17Z" />
              </svg>
              <p>Saved Payments</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Full-screen Search Window sliding in from the right with opacity transition */}
      <div
        className={`fixed inset-0 z-50 bg-white flex flex-col transition-all duration-300 ease-out font-['Helvetica_Now_Text_Medium',sans-serif] ${
          searchOpen ? 'translate-x-0 opacity-100 visible pointer-events-auto' : 'translate-x-full opacity-0 invisible pointer-events-none'
        }`}
        style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
        role="dialog"
        aria-modal="true"
        aria-hidden={!searchOpen}
        aria-label="Search products"
      >
        {/* Top Search Bar */}
        <div className="w-full max-w-[960px] mx-auto px-4 pt-3 pb-3 sm:px-8 sm:pt-6 flex items-center gap-3">
          {/* Pill Input */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 flex items-center bg-[#f5f5f5] rounded-full px-4 py-2 sm:py-2.5 gap-2.5"
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              role="img"
              width="18px"
              height="18px"
              fill="none"
              className="shrink-0 text-[#111111]"
            >
              <path
                stroke="currentColor"
                strokeWidth="1.75"
                d="M13.962 16.296a6.716 6.716 0 01-3.462.954 6.728 6.728 0 01-4.773-1.977A6.728 6.728 0 013.75 10.5c0-1.864.755-3.551 1.977-4.773A6.728 6.728 0 0110.5 3.75c1.864 0 3.551.755 4.773 1.977A6.728 6.728 0 0117.25 10.5a6.726 6.726 0 01-.921 3.407c-.517.882-.434 1.988.289 2.711l3.853 3.853"
              />
            </svg>
            <input
              ref={searchInputRef}
              type="search"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-[16px] text-[#111111] placeholder-[#757575] outline-none font-normal"
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="text-[#707072] hover:text-[#111111] p-0.5 text-xs shrink-0"
                aria-label="Clear search input"
              >
                ✕
              </button>
            )}
          </form>

          {/* Cancel Button */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            className="text-[15px] sm:text-[16px] font-medium text-[#111111] hover:text-[#707072] transition-colors whitespace-nowrap pl-1 pr-1"
          >
            Cancel
          </button>
        </div>

        {/* Search Results Canvas */}
        <div className="flex-1 w-full overflow-y-auto">
          {(() => {
            const q = searchQuery.trim().toLowerCase();
            if (!q) return null;
            if (isSearchLoading && searchCatalog.length === 0) {
              return (
                <div className="w-full max-w-[960px] mx-auto px-4 sm:px-8 py-12 flex justify-center">
                  <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
                </div>
              );
            }
            const matches = searchCatalog
              .filter(
                (p) =>
                  (p.name || '').toLowerCase().includes(q) ||
                  (p.category || '').toLowerCase().includes(q) ||
                  (p.color || '').toLowerCase().includes(q) ||
                  (p.itemId || '').toLowerCase().includes(q)
              )
              .slice(0, 12);

            if (matches.length === 0) {
              return (
                <div className="w-full max-w-[960px] mx-auto px-4 sm:px-8 py-14 text-center">
                  <p className="text-[15px] text-[#707072]">No products found for &ldquo;{searchQuery.trim()}&rdquo;.</p>
                </div>
              );
            }

            return (
              <div className="w-full max-w-[960px] mx-auto px-4 sm:px-8 py-5 pb-16">
                <p className="text-[12px] uppercase tracking-wider text-[#707072] font-semibold mb-4">
                  Results ({matches.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5">
                  {matches.map((p) => {
                    const soldOut = isProductStockOut(p);
                    const href = `/product/${p.itemId || p.slug || p._id}`;
                    return (
                      <Link
                        key={p._id || p.itemId}
                        href={href}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="group flex flex-col text-left"
                      >
                        <div className="relative w-full aspect-[4/5] bg-zinc-50 overflow-hidden rounded-[4px]">
                          <img
                            src={p.mainImage || '/logo.png'}
                            alt={p.name}
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                              soldOut ? 'opacity-70 grayscale-[30%]' : ''
                            }`}
                          />
                          {soldOut && (
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/40 backdrop-blur-[1px] select-none px-2">
                              <span className="font-lovelo-black text-white text-sm sm:text-base font-extrabold tracking-[0.14em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] text-center">
                                Sold OUT
                              </span>
                              {product.preOrderEnabled ? (
                                <span className="px-3 py-1 rounded-full bg-white text-[#111111] text-[9px] font-bold uppercase tracking-[0.12em] shadow-sm">
                                  Pre Order
                                </span>
                              ) : (
                                <span className="text-white/95 text-[9px] font-bold uppercase tracking-[0.16em] drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] text-center">
                                  Soon On
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <span className="mt-2 text-[12px] sm:text-[13px] font-medium text-[#111111] leading-snug line-clamp-2 group-hover:underline">
                          {p.name}
                        </span>
                        <span className="text-[10px] text-zinc-400 uppercase tracking-wider mt-0.5">
                          {p.category || 'Apparel'}
                        </span>
                        <span className="mt-1 text-[12px] sm:text-[13px] font-semibold text-[#111111]">
                          ₹{Number(p.price || 0).toLocaleString('en-IN')}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Global Login Modal */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} initialStep={loginModalStep} />
    </>
  );
}
