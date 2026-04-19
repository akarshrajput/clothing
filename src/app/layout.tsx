import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export const metadata: Metadata = {
  title: {
    default: "DRAPE — Premium Streetwear T-Shirts | Wear the Culture",
    template: "%s | DRAPE",
  },
  description:
    "Shop premium streetwear T-shirts. Oversized tees, gym wear, anime graphics & more. Free shipping on ₹999+. COD available.",
  keywords: [
    "streetwear",
    "t-shirts",
    "oversized tees",
    "premium tshirts",
    "indian streetwear",
    "graphic tees",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "DRAPE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Header />
        <CartDrawer />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
