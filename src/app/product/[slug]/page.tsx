"use client";

import { useEffect, useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import ProductCard from "@/components/ProductCard";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [product, setProduct] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setCartOpen);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${slug}`);
        const data = await res.json();
        setProduct(data.product);
        setRelated(data.related || []);
        if (data.product?.sizes?.length) setSelectedSize(data.product.sizes[0]);
        if (data.product?.colors?.length) setSelectedColor(data.product.colors[0].name);
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <Link href="/shop" className="text-accent hover:underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  const handleAddToCart = () => {
    if (!selectedSize) return;
    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "",
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      size: selectedSize,
      color: selectedColor || "Default",
      quantity,
      stock: product.stock,
    });
    setCartOpen(true);
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-text-muted mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-text-primary transition-colors">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`} className="hover:text-text-primary transition-colors capitalize">
            {product.category.replace("-", " ")}
          </Link>
          <span>/</span>
          <span className="text-text-secondary">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-surface-lighter mb-4">
              {product.images[activeImage] ? (
                <Image
                  src={product.images[activeImage]}
                  alt={product.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-muted">
                  No image
                </div>
              )}

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {discount > 0 && (
                  <span className="bg-accent text-black text-xs font-bold px-3 py-1 rounded-lg">
                    −{discount}% OFF
                  </span>
                )}
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="bg-danger text-white text-xs font-bold px-3 py-1 rounded-lg">
                    Only {product.stock} left!
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 transition-colors ${
                      activeImage === i ? "border-accent" : "border-transparent hover:border-border"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:py-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-accent uppercase tracking-wider font-semibold">
                {product.category.replace("-", " ")}
              </span>
              {product.isTrending && (
                <span className="text-xs bg-surface-lighter/80 border border-border px-2 py-0.5 rounded">Trending 🔥</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black font-heading leading-tight mb-4">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating) ? "text-accent" : "text-border"
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm text-text-secondary">
                {product.rating} ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-8">
              <span className="text-3xl font-black">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.compareAtPrice && (
                <>
                  <span className="text-lg text-text-muted line-through">
                    ₹{product.compareAtPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm text-accent font-semibold">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-text-secondary leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Color */}
            {product.colors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
                  Color — <span className="text-text-primary">{selectedColor}</span>
                </h3>
                <div className="flex gap-2">
                  {product.colors.map((c: { name: string; hex: string }) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`w-10 h-10 rounded-full border-2 transition-colors ${
                        selectedColor === c.name
                          ? "border-accent"
                          : "border-border hover:border-text-primary/50"
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Size — <span className="text-text-primary">{selectedSize}</span>
                </h3>
                <button className="text-xs text-accent hover:underline">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size: string) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-5 py-3 rounded-xl text-sm font-medium border transition-all ${
                      selectedSize === size
                        ? "bg-text-primary text-surface border-text-primary"
                        : "border-border hover:border-text-primary text-text-secondary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
                Quantity
              </h3>
              <div className="inline-flex items-center border border-border rounded-xl">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-3 text-sm hover:bg-surface-lighter transition-colors"
                >
                  −
                </button>
                <span className="px-4 py-3 text-sm font-medium min-w-[40px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-4 py-3 text-sm hover:bg-surface-lighter transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to cart */}
            <div className="flex gap-3 mb-8">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 py-4 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {product.stock === 0 ? "OUT OF STOCK" : "ADD TO BAG"}
              </motion.button>
              <button className="px-4 py-4 border border-border rounded-xl hover:border-accent transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {[
                { icon: "🚚", text: "Free shipping on ₹999+" },
                { icon: "💳", text: "COD Available" },
                { icon: "↩️", text: "7-Day Easy Returns" },
                { icon: "✅", text: "100% Authentic" },
              ].map((b) => (
                <div
                  key={b.text}
                  className="flex items-center gap-2 px-3 py-2.5 bg-surface-light rounded-lg text-xs text-text-secondary"
                >
                  <span>{b.icon}</span>
                  <span>{b.text}</span>
                </div>
              ))}
            </div>

            {/* Product details accordion */}
            <div className="border-t border-border pt-6 space-y-4">
              <details className="group">
                <summary className="flex justify-between cursor-pointer text-sm font-medium py-2">
                  Product Details
                  <span className="text-text-muted group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <div className="text-sm text-text-secondary py-2 space-y-2">
                  <p>Material: {product.material}</p>
                  <p>Weight: {product.weight}g</p>
                  <p>SKU: {product.sku}</p>
                </div>
              </details>
              <details className="group">
                <summary className="flex justify-between cursor-pointer text-sm font-medium py-2">
                  Care Instructions
                  <span className="text-text-muted group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <p className="text-sm text-text-secondary py-2">
                  {product.careInstructions}
                </p>
              </details>
              <details className="group">
                <summary className="flex justify-between cursor-pointer text-sm font-medium py-2">
                  Shipping & Returns
                  <span className="text-text-muted group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <div className="text-sm text-text-secondary py-2 space-y-1">
                  <p>Standard delivery: 5-7 business days</p>
                  <p>Express delivery: 2-3 business days</p>
                  <p>Free returns within 7 days</p>
                </div>
              </details>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Sticky mobile add to cart */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden bg-surface-light/95 backdrop-blur-xl border-t border-border p-4 z-40">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-lg font-black">₹{product.price.toLocaleString("en-IN")}</p>
            {product.compareAtPrice && (
              <p className="text-xs text-text-muted line-through">
                ₹{product.compareAtPrice.toLocaleString("en-IN")}
              </p>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            disabled={product.stock === 0 || !selectedSize}
            className="flex-1 py-3.5 bg-accent text-black font-bold text-sm rounded-xl disabled:opacity-50"
          >
            {product.stock === 0
              ? "OUT OF STOCK"
              : !selectedSize
              ? "SELECT SIZE"
              : "ADD TO BAG"}
          </motion.button>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-16 bg-surface-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-xl font-bold font-heading mb-8">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom spacer for sticky mobile bar */}
      <div className="h-20 lg:hidden" />
    </>
  );
}
