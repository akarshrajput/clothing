"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";

export default function AccountPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders || []);
        }
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [user, router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    logout();
    router.push("/");
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-black font-heading mb-2">My Account</h1>
          <p className="text-text-secondary">
            Welcome back, <span className="text-text-primary font-medium">{user.name}</span>
          </p>
        </div>
        <div className="flex gap-4">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="px-6 py-3 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors"
            >
              ADMIN PANEL
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="px-6 py-3 border border-border text-sm font-bold rounded-xl hover:bg-surface-lighter transition-colors flex items-center gap-2"
          >
            <span>Log out</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold font-heading">Order History</h2>
          
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-40 bg-surface-lighter rounded-2xl skeleton" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-surface-light border border-border rounded-2xl p-12 text-center">
               <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <h3 className="text-lg font-bold mb-2">No orders yet</h3>
              <p className="text-text-secondary mb-6">When you place orders, they will appear here.</p>
              <Link
                href="/shop"
                className="inline-block px-8 py-3 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors"
              >
                START SHOPPING
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order, i) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-surface-light border border-border rounded-2xl p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-border">
                    <div>
                      <p className="text-xs text-text-muted mb-1">Order Number</p>
                      <p className="font-mono font-medium">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-text-muted mb-1">Date</p>
                      <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-text-muted mb-1">Total</p>
                      <p className="font-bold">₹{order.total.toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        order.orderStatus === 'delivered' ? 'bg-success/20 text-success' :
                        order.orderStatus === 'cancelled' ? 'bg-danger/20 text-danger' :
                        'bg-accent/20 text-accent'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {order.items.map((item: any) => (
                      <div key={`${item.product}-${item.size}`} className="flex items-center gap-4">
                        <div className="w-16 h-20 bg-surface-lighter rounded-lg overflow-hidden relative shrink-0">
                          {item.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.image} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link href={`/product/${item.product}`} className="text-sm font-medium hover:text-accent transition-colors line-clamp-1">
                            {item.name}
                          </Link>
                          <p className="text-xs text-text-muted mt-1">
                            Size: {item.size} &middot; Color: {item.color} &middot; Qty: {item.quantity}
                          </p>
                        </div>
                        <div className="text-sm font-medium">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="sticky top-24">
            <h2 className="text-xl font-bold font-heading mb-6">Account Details</h2>
            <div className="bg-surface-light border border-border rounded-2xl p-6 space-y-6">
              <div>
                <p className="text-xs text-text-muted mb-1">Name</p>
                <p className="font-medium">{user.name}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Password</p>
                <p className="font-medium">••••••••</p>
              </div>
              <button className="text-sm text-accent hover:underline">
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
