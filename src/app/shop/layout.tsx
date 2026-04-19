import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop All T-Shirts",
  description:
    "Browse our collection of premium streetwear T-shirts. Oversized, gym wear, minimal, anime graphics & streetwear. Filter by size, color, price.",
};

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
