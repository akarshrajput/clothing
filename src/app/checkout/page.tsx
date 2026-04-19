"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getTotal, couponCode, couponDiscount, clearCart } = useCartStore();
  const user = useAuthStore((s) => s.user);

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    name: user?.name || "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const subtotal = getSubtotal();
  const total = getTotal();
  const shipping = subtotal >= 999 ? 0 : 79;

  if (items.length === 0) {
    router.push("/cart");
    return null;
  }

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);

    try {
      const orderData = {
        items: items.map((item) => ({
          product: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
        subtotal,
        discount: couponDiscount,
        shipping,
        tax: 0,
        total,
        coupon: couponCode || undefined,
        shippingAddress: address,
        paymentMethod,
        paymentStatus: "pending",
      };

      if (paymentMethod === "razorpay") {
        // Create Order at Razorpay
        const rzCreateRes = await fetch("/api/razorpay/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: total }),
        });
        const rzCreateData = await rzCreateRes.json();

        if (!rzCreateRes.ok) throw new Error(rzCreateData.error || "Failed to create Razorpay order");

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_invalid",
          amount: rzCreateData.amount,
          currency: rzCreateData.currency,
          name: "DRAPE streetwear",
          description: "Order Payment",
          order_id: rzCreateData.orderId,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          handler: async function (response: any) {
            try {
              const verifyRes = await fetch("/api/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
              
              if (!verifyRes.ok) throw new Error("Payment verification failed");

              // Now save order in our DB as paid
              const finalOrderData = {
                ...orderData,
                paymentStatus: "paid",
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
              };

              const createOrderRes = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(finalOrderData),
              });

              if (createOrderRes.ok) {
                clearCart();
                router.push("/order-success");
              } else {
                 alert("Payment received, but order saving failed. Contact support.");
              }
            } catch (err) {
              alert(err instanceof Error ? err.message : "Payment failed");
            } finally {
              setLoading(false);
            }
          },
          prefill: {
            name: address.name,
            email: user?.email || "",
            contact: address.phone || "",
          },
          theme: {
            color: "#c8f547",
          },
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function () {
           alert("Payment failed");
           setLoading(false);
        });
        rzp.open();

      } else {
        // COD logic
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...orderData, paymentStatus: "pending" }),
        });

        if (res.ok) {
          clearCart();
          router.push("/order-success");
        } else {
          alert("Failed to place order. Please try again.");
          setLoading(false);
        }
      }

    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
      <h1 className="text-2xl sm:text-3xl font-black font-heading mb-8">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-10">
        {[
          { num: 1, label: "Shipping" },
          { num: 2, label: "Payment" },
        ].map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step >= s.num ? "bg-accent text-black" : "bg-surface-lighter text-text-muted"
              }`}
            >
              {step > s.num ? "✓" : s.num}
            </div>
            <span className={`text-sm ${step >= s.num ? "text-text-primary" : "text-text-muted"}`}>
              {s.label}
            </span>
            {s.num < 2 && <div className="w-12 h-px bg-border" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Main content */}
        <div className="lg:col-span-3">
          {step === 1 && (
            <motion.form
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleAddressSubmit}
              className="space-y-4"
            >
              <h2 className="text-lg font-bold mb-4">Shipping Address</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Full Name</label>
                  <input
                    required
                    value={address.name}
                    onChange={(e) => setAddress({ ...address, name: e.target.value })}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Phone</label>
                  <input
                    required
                    type="tel"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Address Line 1</label>
                <input
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  placeholder="House No., Street, Area"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Address Line 2 (Optional)</label>
                <input
                  value={address.line2}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  placeholder="Landmark"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">City</label>
                  <input
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">State</label>
                  <input
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Pincode</label>
                  <input
                    required
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                    maxLength={6}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors mt-6"
              >
                CONTINUE TO PAYMENT
              </button>
            </motion.form>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h2 className="text-lg font-bold">Payment Method</h2>

              <div className="space-y-3">
                <button
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                    paymentMethod === "razorpay" ? "border-accent bg-accent/5" : "border-border hover:border-text-primary/30"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === "razorpay" ? "border-accent" : "border-border"
                  }`}>
                    {paymentMethod === "razorpay" && <div className="w-2.5 h-2.5 bg-accent rounded-full" />}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium">Pay Online (Razorpay)</p>
                    <p className="text-xs text-text-muted">UPI, Cards, Net Banking, Wallets</p>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod("cod")}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                    paymentMethod === "cod" ? "border-accent bg-accent/5" : "border-border hover:border-text-primary/30"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === "cod" ? "border-accent" : "border-border"
                  }`}>
                    {paymentMethod === "cod" && <div className="w-2.5 h-2.5 bg-accent rounded-full" />}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium">Cash on Delivery</p>
                    <p className="text-xs text-text-muted">Pay when you receive</p>
                  </div>
                </button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-4 border border-border rounded-xl text-sm font-medium hover:bg-surface-lighter transition-colors"
                >
                  Back
                </button>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="flex-1 py-4 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-50"
                >
                  {loading ? "PLACING ORDER..." : `PLACE ORDER — ₹${total.toLocaleString("en-IN")}`}
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Summary sidebar */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 bg-surface-light rounded-2xl border border-border p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">
              Order Summary
            </h3>
            <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-3">
                  <div className="w-12 h-14 rounded-lg bg-surface-lighter shrink-0 overflow-hidden relative">
                    {item.image && (
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    )}
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-black text-[8px] font-bold rounded-full flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{item.name}</p>
                    <p className="text-[10px] text-text-muted">{item.size} / {item.color}</p>
                  </div>
                  <span className="text-xs font-semibold">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm border-t border-border pt-4">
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
                  <span>{couponCode}</span>
                  <span>−₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
