"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, BRAND } from "@/lib/constants";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.6 },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Home() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [trendingProducts, setTrendingProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [featuredRes, trendingRes, categoriesRes] = await Promise.all([
          fetch("/api/products?featured=true&limit=4"),
          fetch("/api/products?trending=true&limit=4"),
          fetch("/api/categories")
        ]);
        const [featuredData, trendingData, catData] = await Promise.all([
          featuredRes.json(),
          trendingRes.json(),
          categoriesRes.json()
        ]);
        setFeaturedProducts(featuredData.products || []);
        setTrendingProducts(trendingData.products || []);
        setCategories(catData.categories || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <>
      {/* === HERO === */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-surface">
        {/* Background Grid */}
        <div className="absolute inset-0 hero-grid opacity-[0.03]" />
        
        {/* Culture Background Accent */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block bg-accent text-black text-[10px] font-black uppercase tracking-[0.4em] mb-4 px-4 py-1.5 rounded-full">
              New Season Drop
            </span>
            <h1 className="text-6xl sm:text-8xl font-black leading-[0.8] tracking-tight font-heading mb-6 text-text-primary">
              WEAR
              <br />
              THE <span className="text-accent">CULTURE</span>
            </h1>
            <p className="text-lg text-text-secondary font-medium max-w-lg mx-auto mb-10 leading-relaxed">
              Premium streetwear for those who refuse to blend in. Crafted for comfort, designed for the bold.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/shop"
                className="group relative inline-flex items-center gap-2 bg-text-primary text-surface px-10 py-4 font-bold text-sm rounded-xl hover:scale-105 active:scale-95 transition-all shadow-xl"
              >
                SHOP NOW
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/shop?trending=true"
                className="inline-flex items-center gap-2 bg-surface border border-border text-text-primary px-10 py-4 font-bold text-sm rounded-xl hover:bg-surface-light transition-all shadow-sm"
              >
                TRENDING 🔥
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-8 mt-16 pb-20">
              {[
                { icon: "🚚", text: "Free Shipping 999+" },
                { icon: "💳", text: "COD Available" },
                { icon: "↩️", text: "7-Day Returns" },
                { icon: "🔒", text: "Secure Checkout" },
              ].map((badge) => (
                <div key={badge.text} className="flex items-center gap-2.5 text-[11px] font-bold text-text-secondary uppercase tracking-widest">
                  <span className="text-lg bg-surface-light p-1.5 rounded-lg border border-border">{badge.icon}</span>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* === CATEGORIES === */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div {...fadeUp} className="text-center mb-12">
            <span className="text-accent text-xs font-bold uppercase tracking-[0.3em]">
              Explore
            </span>
            <h2 className="text-3xl sm:text-4xl font-black font-heading mt-2">
              Shop by Category
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="group block relative aspect-[4/5] rounded-2xl overflow-hidden bg-surface-lighter"
                >
                  <Image
                    src={`https://images.unsplash.com/photo-${
                      [
                        "1521572163474-6864f9cf17ab",
                        "1576566588028-4147f3842f27",
                        "1583743814966-8936f5b7be1a",
                        "1503342217505-b0a15ec3261c",
                        "1562157873-818bc0726f68",
                      ][i % 5] // wrap around just in case > 5 categories
                    }?w=400&q=75`}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, 20vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">{cat.name}</h3>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* === FEATURED PRODUCTS === */}
      <section className="py-20 bg-surface-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div {...fadeUp} className="flex items-end justify-between mb-12">
            <div>
              <span className="text-accent text-xs font-bold uppercase tracking-[0.3em]">
                Curated
              </span>
              <h2 className="text-3xl sm:text-4xl font-black font-heading mt-2">
                Featured Picks
              </h2>
            </div>
            <Link
              href="/shop?featured=true"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-accent transition-colors"
            >
              View All
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-xl bg-surface-lighter skeleton" />
                  <div className="mt-3 space-y-2">
                    <div className="h-4 bg-surface-lighter rounded w-3/4 skeleton" />
                    <div className="h-4 bg-surface-lighter rounded w-1/3 skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* === OFFER BANNER === */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            {...fadeUp}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent to-accent-dark" />
            <div className="relative px-8 sm:px-16 py-16 text-center">
              <h2 className="text-3xl sm:text-5xl font-black font-heading text-black mb-4">
                FLAT 15% OFF
              </h2>
              <p className="text-black/70 text-lg mb-2">
                On your first order
              </p>
              <p className="text-black font-mono text-2xl font-bold mb-6 tracking-widest">
                WELCOME15
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-text-primary text-surface px-8 py-4 font-bold text-sm rounded-xl hover:bg-black/80 transition-colors"
              >
                CLAIM OFFER
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* === TRENDING === */}
      {trendingProducts.length > 0 && (
        <section className="py-20 bg-surface-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div {...fadeUp} className="flex items-end justify-between mb-12">
              <div>
                <span className="text-accent text-xs font-bold uppercase tracking-[0.3em]">
                  Hot Right Now
                </span>
                <h2 className="text-3xl sm:text-4xl font-black font-heading mt-2">
                  Trending 🔥
                </h2>
              </div>
              <Link
                href="/shop?trending=true"
                className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-accent transition-colors"
              >
                View All
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {trendingProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === TESTIMONIALS === */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div {...fadeUp} className="text-center mb-12">
            <span className="text-accent text-xs font-bold uppercase tracking-[0.3em]">
              Reviews
            </span>
            <h2 className="text-3xl sm:text-4xl font-black font-heading mt-2">
              What They Say
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Arjun K.",
                text: "Best quality tees I've ever owned. The oversized fit is perfect, and the fabric quality is insane for the price.",
                rating: 5,
                product: "Midnight Phantom",
              },
              {
                name: "Sneha M.",
                text: "Ordered 3 tees and each one exceeded expectations. The packaging felt super premium too!",
                rating: 5,
                product: "Silent Line",
              },
              {
                name: "Rahul P.",
                text: "The gym tees are a game-changer. Moisture-wicking actually works and they look sick. Already ordered my 2nd batch.",
                rating: 5,
                product: "Neon Surge",
              },
            ].map((review, i) => (
              <motion.div
                key={review.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 bg-surface-light rounded-2xl border border-border"
              >
                <div className="flex gap-0.5 mb-4">
                  {[...Array(review.rating)].map((_, j) => (
                    <svg
                      key={j}
                      className="w-4 h-4 text-accent"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-text-secondary leading-relaxed mb-4">
                  &quot;{review.text}&quot;
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{review.name}</span>
                  <span className="text-[10px] text-text-muted">
                    on {review.product}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* === NEWSLETTER === */}
      <section className="py-20 bg-surface-light">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <motion.div {...fadeUp}>
            <h2 className="text-3xl sm:text-4xl font-black font-heading mb-4">
              JOIN THE {BRAND.name} CLUB
            </h2>
            <p className="text-text-secondary mb-8">
              Get early access to drops, exclusive discounts, and style tips.
            </p>
            <div className="flex gap-2 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
              />
              <button className="bg-accent text-black px-6 py-3 font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors whitespace-nowrap">
                SUBSCRIBE
              </button>
            </div>
            <p className="text-[10px] text-text-muted mt-3">
              No spam. Unsubscribe anytime.
            </p>
          </motion.div>
        </div>
      </section>
    </>
  );
}
