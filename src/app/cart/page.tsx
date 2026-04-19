"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    getSubtotal,
    getTotal,
    couponCode,
    couponDiscount,
    setCoupon,
    removeCoupon,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const subtotal = getSubtotal();
  const total = getTotal();
  const shipping = subtotal >= 999 ? 0 : 79;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    setCouponSuccess("");

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal }),
      });
      const data = await res.json();

      if (res.ok) {
        setCoupon(data.code, data.discount);
        setCouponSuccess(data.message);
        setCouponInput("");
      } else {
        setCouponError(data.error);
      }
    } catch {
      setCouponError("Failed to validate coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <svg className="w-20 h-20 text-text-muted mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <h1 className="text-2xl font-bold font-heading mb-2">Your bag is empty</h1>
        <p className="text-text-secondary mb-6">Looks like you haven&apos;t added anything yet.</p>
        <Link
          href="/shop"
          className="bg-accent text-black px-8 py-3 font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors"
        >
          START SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl sm:text-3xl font-black font-heading mb-8">
        Your Bag ({items.length})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, i) => (
            <motion.div
              key={`${item.productId}-${item.size}-${item.color}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-4 sm:gap-6 p-4 sm:p-6 bg-surface-light rounded-2xl border border-border"
            >
              <div className="relative w-24 h-32 sm:w-32 sm:h-40 rounded-xl overflow-hidden bg-surface-lighter shrink-0">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="128px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">
                    No img
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/product/${item.slug}`} className="font-medium hover:text-accent transition-colors line-clamp-1">
                  {item.name}
                </Link>
                <p className="text-sm text-text-muted mt-1">
                  Size: {item.size} &middot; Color: {item.color}
                </p>

                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-bold">₹{item.price.toLocaleString("en-IN")}</span>
                  {item.compareAtPrice && (
                    <span className="text-xs text-text-muted line-through">
                      ₹{item.compareAtPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-border rounded-xl">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.size, item.color, item.quantity - 1)
                      }
                      className="px-3 py-2 text-sm hover:bg-surface-lighter transition-colors"
                    >
                      −
                    </button>
                    <span className="px-3 py-2 text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.size,
                          item.color,
                          Math.min(item.quantity + 1, item.stock)
                        )
                      }
                      className="px-3 py-2 text-sm hover:bg-surface-lighter transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId, item.size, item.color)}
                    className="text-sm text-text-muted hover:text-danger transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Order summary */}
        <div>
          <div className="sticky top-24 bg-surface-light rounded-2xl border border-border p-6">
            <h2 className="text-lg font-bold font-heading mb-6">Order Summary</h2>

            {/* Coupon */}
            <div className="mb-6">
              {!couponCode ? (
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 bg-surface border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent uppercase"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                      className="px-4 py-2.5 bg-white text-black text-sm font-bold rounded-xl hover:bg-accent transition-colors disabled:opacity-50"
                    >
                      {couponLoading ? "..." : "Apply"}
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-danger mt-2">{couponError}</p>
                  )}
                  {couponSuccess && (
                    <p className="text-xs text-success mt-2">{couponSuccess}</p>
                  )}
                  <p className="text-[10px] text-text-muted mt-2">
                    Try WELCOME15 or FLAT200
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-accent/10 px-4 py-3 rounded-xl">
                  <div>
                    <span className="text-sm font-semibold text-accent">{couponCode}</span>
                    <p className="text-xs text-text-secondary">Saving ₹{couponDiscount}</p>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-text-muted hover:text-danger"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Shipping</span>
                <span className={shipping === 0 ? "text-success" : ""}>
                  {shipping === 0 ? "FREE" : `₹${shipping}`}
                </span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-accent">
                  <span>Coupon Discount</span>
                  <span>−₹{couponDiscount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-3 border-t border-border">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="block w-full py-4 bg-accent text-black text-center font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors"
            >
              PROCEED TO CHECKOUT
            </Link>

            <div className="mt-4 flex items-center justify-center gap-4 text-[10px] text-text-muted">
              <span>🔒 Secure Checkout</span>
              <span>💳 COD Available</span>
            </div>

            {subtotal < 999 && (
              <p className="text-center text-xs text-text-secondary mt-4">
                Add ₹{999 - subtotal} more for{" "}
                <span className="text-accent font-semibold">free shipping!</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
