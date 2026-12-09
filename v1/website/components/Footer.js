import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-zinc-100 px-5 sm:px-8 pb-24 md:pb-10 pt-8 mt-8 font-['Helvetica_Now_Text',sans-serif]">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6 text-[12px] sm:text-[13px] text-[#707072] leading-tight">
        <div className="flex flex-col gap-1.5">
          <p className="text-[#111111] font-medium">© 2026 Aesthetx Ways. All rights reserved</p>
          <p>Powered by Flowify Agency</p>
        </div>

        <div className="flex flex-col md:flex-row md:flex-wrap md:items-center gap-2.5 md:gap-6">
          <Link
            href="/stores"
            className="hover:text-[#111111] transition-colors"
          >
            Stores
          </Link>
          <Link
            href="/orders"
            className="hover:text-[#111111] transition-colors"
          >
            Orders & Tracking
          </Link>
          <Link
            href="/favourites"
            className="hover:text-[#111111] transition-colors"
          >
            Favourites
          </Link>
          <Link
            href="/help-center"
            className="hover:text-[#111111] transition-colors"
          >
            Help Center & FAQs
          </Link>
          <Link
            href="/terms"
            className="hover:text-[#111111] transition-colors"
          >
            Terms of Use
          </Link>
          <Link
            href="/privacy"
            className="hover:text-[#111111] transition-colors"
          >
            Aesthetx Ways Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
