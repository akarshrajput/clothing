"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { BRAND } from "@/lib/constants";
import AdminProductsTable from "@/components/AdminProductsTable";
import AdminCategoriesTable from "@/components/AdminCategoriesTable";
import AdminGlobalHeaderTable from "@/components/AdminGlobalHeaderTable";
import AdminCouponsTable from "@/components/AdminCouponsTable";

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "categories" | "global-header" | "coupons">("dashboard");

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/");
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

  if (!user || user.role !== "admin") return null;

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black font-heading">{BRAND.name} Admin</h1>
          <p className="text-text-secondary">Management Dashboard</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/"
            className="px-6 py-3 border border-border text-sm font-bold rounded-xl hover:bg-surface-lighter transition-colors"
          >
            Visit Site
          </Link>
          <Link
            href="/account"
            className="px-6 py-3 border border-border text-sm font-bold rounded-xl hover:bg-surface-lighter transition-colors"
          >
            My Account
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex border-b border-border mb-8 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${activeTab === "dashboard" ? "border-accent text-accent" : "border-transparent hover:text-text-primary"
                }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("products")}
              className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${activeTab === "products" ? "border-accent text-accent" : "border-transparent hover:text-text-primary"
                }`}
            >
              Products
            </button>
            <button
              onClick={() => setActiveTab("categories")}
              className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${activeTab === "categories" ? "border-accent text-accent" : "border-transparent hover:text-text-primary"
                }`}
            >
              Categories
            </button>
            <button
              onClick={() => setActiveTab("global-header")}
              className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${activeTab === "global-header" ? "border-accent text-accent" : "border-transparent hover:text-text-primary"
                }`}
            >
              Global Header
            </button>
            <button
              onClick={() => setActiveTab("coupons")}
              className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${activeTab === "coupons" ? "border-accent text-accent" : "border-transparent hover:text-text-primary"
                }`}
            >
              Coupons
            </button>
          </div>

          {activeTab === "dashboard" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-surface-light border border-border rounded-2xl p-6">
                  <p className="text-sm font-medium text-text-secondary mb-2">Total Revenue</p>
                  <p className="text-3xl font-black">₹{totalRevenue.toLocaleString("en-IN")}</p>
                </div>
                <div className="bg-surface-light border border-border rounded-2xl p-6">
                  <p className="text-sm font-medium text-text-secondary mb-2">Total Orders</p>
                  <p className="text-3xl font-black">{totalOrders}</p>
                </div>
                <div className="bg-surface-light border border-border rounded-2xl p-6">
                  <p className="text-sm font-medium text-text-secondary mb-2">Pending Orders</p>
                  <p className="text-3xl font-black text-warning">
                    {orders.filter(o => o.orderStatus === 'pending').length}
                  </p>
                </div>
              </div>

              <h2 className="text-xl font-bold font-heading mb-6">Recent Orders</h2>
              <div className="bg-surface-light border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface text-text-secondary">
                      <tr>
                        <th className="px-6 py-4 font-medium">Order ID</th>
                        <th className="px-6 py-4 font-medium">Date</th>
                        <th className="px-6 py-4 font-medium">Customer</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium">Total</th>
                        <th className="px-6 py-4 font-medium">Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.map((order) => (
                        <tr key={order._id} className="hover:bg-surface-lighter transition-colors">
                          <td className="px-6 py-4 font-mono">{order.orderNumber}</td>
                          <td className="px-6 py-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4">{order.shippingAddress.name}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${order.orderStatus === 'delivered' ? 'bg-success/20 text-success' :
                                order.orderStatus === 'cancelled' ? 'bg-danger/20 text-danger' :
                                  'bg-accent/20 text-accent'
                              }`}>
                              {order.orderStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold">₹{order.total.toLocaleString("en-IN")}</td>
                          <td className="px-6 py-4 uppercase text-xs">{order.paymentMethod}</td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                            No orders found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "products" && <AdminProductsTable />}
          {activeTab === "categories" && <AdminCategoriesTable />}
          {activeTab === "global-header" && <AdminGlobalHeaderTable />}
          {activeTab === "coupons" && <AdminCouponsTable />}
        </>
      )}
    </div>
  );
}
