import { Geist } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import SplashWrapper from "@/components/SplashWrapper";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import SiteStatusGate from "@/components/SiteStatusGate";
import PageTransition from "@/components/PageTransition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const loveloBlack = localFont({
  src: "../public/home/Lovelo Black.otf",
  variable: "--font-lovelo-black",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://aesthetxways.com'),
  title: {
    default: "Aesthetx Ways | Streetwear Brand",
    template: "%s",
  },
  description: "Streetwear, oversized graphic tees, heavyweight hoodies, baggy jeans, and accessories designed with architectural refinement.",
  keywords: [
    "Aesthetx Ways",
    "streetwear india",
    "baggy jeans",
    "oversized tees",
    "minimalist fashion",
    "streetwear store patna",
    "streetwear store gaya"
  ],
  openGraph: {
    title: "Aesthetx Ways | Streetwear Brand",
    description: "Streetwear, oversized graphic tees, heavyweight hoodies, baggy jeans, and accessories designed with architectural refinement.",
    url: "https://aesthetxways.com",
    siteName: "Aesthetx Ways",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 800,
        alt: "Aesthetx Ways Brand Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aesthetx Ways | Streetwear Brand",
    description: "Streetwear, oversized graphic tees, heavyweight hoodies, baggy jeans, and accessories designed with architectural refinement.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/icon.svg",
    apple: "/logo.png",
  },
};

const menuItems = [
  { label: 'Home', ariaLabel: 'Go to home page', link: '/' },
  { label: 'Stores', ariaLabel: 'Go to store locations page', link: '/stores' },
  { label: 'Bag', ariaLabel: 'Go to cart page', link: '/cart' },
  { label: 'Orders', ariaLabel: 'Go to orders page', link: '/orders' }
];

const socialItems = [
  { label: 'Instagram', link: 'https://instagram.com' }
];

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${loveloBlack.variable} antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window !== 'undefined' && window.location.hostname.indexOf('trycloudflare.com') !== -1) {
                  var OrigWS = window.WebSocket;
                  window.WebSocket = function(url, protocols) {
                    if (typeof url === 'string' && url.indexOf('_next/webpack-hmr') !== -1) {
                      var dummy = new EventTarget();
                      dummy.readyState = 3;
                      dummy.close = function() {};
                      dummy.send = function() {};
                      setTimeout(function() {
                        if (dummy.onclose) dummy.onclose(new CloseEvent('close'));
                      }, 0);
                      return dummy;
                    }
                    return new OrigWS(url, protocols);
                  };
                }
              })();
            `,
          }}
        />
      </head>
      <body className="bg-white text-zinc-950 font-sans min-h-screen relative">
        {/* Responsive Storefront Shell (Full-viewport on PC & Mobile) */}
        <div
          id="phone-mock-shell"
          className="relative w-full min-h-screen bg-white flex flex-col overflow-x-clip z-10"
        >
          {/* Main App Container */}
          <div id="mobile-frame" className="w-full flex-1 flex flex-col relative bg-white pb-16 md:pb-0">
            <SiteStatusGate>
              <SplashWrapper>
                <Header />
                <PageTransition>
                  {children}
                </PageTransition>
                <BottomNav />
              </SplashWrapper>
            </SiteStatusGate>
          </div>
        </div>
      </body>
    </html>
  );
}
