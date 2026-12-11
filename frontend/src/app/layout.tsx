import type { Metadata } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { SITE } from "../lib/config";
import "./globals.css";
import "./landing.css";
import "./skeleton.css";
import { CartProvider } from "../lib/cart";
import { NotificationProvider } from "../components/NotificationProvider";
import { PublicContentProvider } from "../lib/public-content";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
});

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.tagline}`,
  description: SITE.tagline,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="id" className={`${dmSans.variable} ${jakartaSans.variable}`}>
      <body>
        <NotificationProvider>
          <PublicContentProvider>
            <CartProvider>
              <Header />
              <main>{children}</main>
              <Footer />
            </CartProvider>
          </PublicContentProvider>
        </NotificationProvider>
      </body>
    </html>
  );
}
