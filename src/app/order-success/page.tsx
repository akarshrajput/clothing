"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <svg className="w-10 h-10 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>

        <h1 className="text-3xl font-black font-heading mb-3">Order Placed!</h1>
        <p className="text-text-secondary mb-2">
          Thank you for your order! We&apos;ll send you tracking details via email shortly.
        </p>
        <p className="text-sm text-text-muted mb-8">
          Expected delivery: 5-7 business days
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/shop"
            className="px-8 py-3 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors"
          >
            CONTINUE SHOPPING
          </Link>
          <Link
            href="/account"
            className="px-8 py-3 border border-border font-bold text-sm rounded-xl hover:bg-surface-lighter transition-colors"
          >
            VIEW ORDERS
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
