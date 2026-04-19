"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useState } from "react";

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    images: string[];
    sizes: string[];
    colors: { name: string; hex: string }[];
    stock: number;
    isTrending?: boolean;
    isNewArrival?: boolean;
    rating: number;
    reviewCount: number;
    category: string;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setCartOpen);

  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) *
          100
      )
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedSize) {
      setShowQuickAdd(true);
      return;
    }

    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "",
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      size: selectedSize,
      color: product.colors[0]?.name || "Default",
      quantity: 1,
      stock: product.stock,
    });

    setSelectedSize("");
    setShowQuickAdd(false);
    setCartOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowQuickAdd(false);
        setSelectedSize("");
      }}
    >
      <Link href={`/product/${product.slug}`}>
        {/* Image */}
        <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-surface-lighter">
          <motion.div
            animate={{ scale: isHovered ? 1.03 : 1 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            {product.images[0] ? (
              <Image
                src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
                alt={product.name}
                fill
                className="object-cover transition-opacity duration-500"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-text-muted">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </motion.div>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="bg-accent text-black text-[10px] font-bold px-2 py-0.5 rounded-md">
                −{discount}%
              </span>
            )}
            {product.isTrending && (
              <span className="bg-surface-lighter/80 backdrop-blur-sm text-text-primary text-[10px] font-medium px-2 py-0.5 rounded-md border border-border">
                TRENDING
              </span>
            )}
            {product.isNewArrival && (
              <span className="bg-text-primary text-surface text-[10px] font-medium px-2 py-0.5 rounded-md">
                NEW
              </span>
            )}
            {product.stock <= 5 && product.stock > 0 && (
              <span className="bg-danger text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                ONLY {product.stock} LEFT
              </span>
            )}
          </div>

          {/* Quick add button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            className="absolute bottom-3 left-3 right-3"
          >
            {!showQuickAdd ? (
              <button
                onClick={handleQuickAdd}
                className="w-full py-2.5 bg-text-primary text-surface h-10 flex items-center justify-center text-xs font-bold rounded-lg hover:bg-accent transition-colors"
              >
                QUICK ADD +
              </button>
            ) : (
              <div className="bg-surface-light/95 backdrop-blur-sm p-3 rounded-lg border border-border">
                <p className="text-[10px] text-text-secondary mb-2 text-center">
                  Select Size
                </p>
                <div className="flex gap-1 flex-wrap justify-center">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedSize(size);
                      }}
                      className={`px-2.5 py-1.5 text-[10px] font-medium rounded-md border transition-colors ${
                        selectedSize === size
                          ? "bg-text-primary text-surface border-text-primary"
                          : "border-border hover:border-text-primary"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {selectedSize && (
                  <button
                    onClick={handleQuickAdd}
                    className="w-full mt-2 py-2 bg-accent text-black text-[10px] font-bold rounded-md"
                  >
                    ADD TO BAG — {selectedSize}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </Link>

      {/* Info */}
      <div className="mt-3 px-0.5">
        <Link href={`/product/${product.slug}`}>
          <h3 className="text-sm font-medium line-clamp-1 group-hover:text-accent transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-sm font-bold">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs text-text-muted line-through">
              ₹{product.compareAtPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
        {/* Color dots */}
        {product.colors.length > 1 && (
          <div className="flex gap-1 mt-2">
            {product.colors.map((c) => (
              <span
                key={c.name}
                className="w-3.5 h-3.5 rounded-full border border-border"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        )}

        {/* COD Badge */}
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-[10px] text-text-muted bg-surface-lighter px-1.5 py-0.5 rounded">
            COD
          </span>
          <span className="text-[10px] text-text-muted bg-surface-lighter px-1.5 py-0.5 rounded">
            Free Delivery
          </span>
        </div>
      </div>
    </motion.div>
  );
}
