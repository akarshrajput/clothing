"use client";

import { useEffect, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function AdminCouponsTable() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingCoupon, setEditingCoupon] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/coupons");
      if (res.ok) {
        const data = await res.json();
        setCoupons(data.coupons || []);
      }
    } catch (error) {
      console.error("Failed to fetch coupons:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    try {
      const res = await fetch(`/api/coupons/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCoupons(coupons.filter((c) => c._id !== id));
      } else {
        alert("Failed to delete coupon");
      }
    } catch (error) {
      alert("Something went wrong");
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    
    const couponData = {
      code: (formData.get("code") as string).toUpperCase(),
      discountType: formData.get("discountType"),
      discountValue: Number(formData.get("discountValue")),
      minOrderValue: Number(formData.get("minOrderValue")),
      maxDiscount: formData.get("maxDiscount") ? Number(formData.get("maxDiscount")) : undefined,
      usageLimit: Number(formData.get("usageLimit")),
      isActive: formData.get("isActive") === "on",
      expiresAt: formData.get("expiresAt") ? new Date(formData.get("expiresAt") as string).toISOString() : new Date().toISOString()
    };

    try {
      const method = editingCoupon ? "PUT" : "POST";
      const url = editingCoupon ? `/api/coupons/${editingCoupon._id}` : "/api/coupons";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(couponData),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingCoupon(null);
        fetchCoupons();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to save coupon");
      }
    } catch (error) {
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (coupon: any) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button
          onClick={openCreateModal}
          className="px-6 py-3 bg-accent text-black font-bold text-sm rounded-xl hover:bg-accent-dark transition-colors"
        >
          + ADD NEW COUPON
        </button>
      </div>

      <div className="bg-surface-light border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-text-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">Code</th>
                <th className="px-6 py-4 font-medium">Discount</th>
                <th className="px-6 py-4 font-medium">Min Order</th>
                <th className="px-6 py-4 font-medium">Usage</th>
                <th className="px-6 py-4 font-medium">Status / Expiry</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {coupons.map((coupon) => (
                <tr key={coupon._id} className="hover:bg-surface-lighter transition-colors">
                  <td className="px-6 py-4 font-bold tracking-wider">{coupon.code}</td>
                  <td className="px-6 py-4 font-medium">
                    {coupon.discountType === "percentage" ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                    {coupon.maxDiscount && coupon.discountType === "percentage" && (
                       <span className="block text-[10px] text-text-muted mt-0.5">Up to ₹{coupon.maxDiscount}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-text-muted">₹{coupon.minOrderValue}</td>
                  <td className="px-6 py-4 text-text-muted">
                    {coupon.usedCount} / {coupon.usageLimit}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase mb-1 inline-block ${
                      coupon.isActive ? 'bg-success/20 text-success' : 'bg-surface-lighter text-text-muted'
                    }`}>
                      {coupon.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="block text-[10px] text-text-muted">
                      Ends {new Date(coupon.expiresAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(coupon)}
                      className="text-accent hover:underline mr-4 text-xs font-bold"
                    >
                      EDIT
                    </button>
                    <button
                      onClick={() => handleDelete(coupon._id)}
                      className="text-danger hover:underline text-xs font-bold"
                    >
                      DELETE
                    </button>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    No coupons found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 lg:p-8">
            <h2 className="text-2xl font-black font-heading mb-6">
              {editingCoupon ? "Edit Coupon" : "Add New Coupon"}
            </h2>
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Coupon Code</label>
                <input required defaultValue={editingCoupon?.code} name="code" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none uppercase" placeholder="e.g. SUMMER50" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Discount Type</label>
                  <select required defaultValue={editingCoupon?.discountType || "percentage"} name="discountType" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Discount Value</label>
                  <input required type="number" defaultValue={editingCoupon?.discountValue} name="discountValue" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" min={0} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Min Order Value (₹)</label>
                  <input type="number" defaultValue={editingCoupon?.minOrderValue || 0} name="minOrderValue" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" min={0} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Max Discount (₹) [Optional]</label>
                  <input type="number" defaultValue={editingCoupon?.maxDiscount} name="maxDiscount" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" min={0} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Total Usage Limit</label>
                  <input required type="number" defaultValue={editingCoupon?.usageLimit || 100} name="usageLimit" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" min={1} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Expiry Date</label>
                  <input 
                    required 
                    type="datetime-local" 
                    defaultValue={editingCoupon?.expiresAt ? new Date(editingCoupon.expiresAt).toISOString().slice(0, 16) : ""} 
                    name="expiresAt" 
                    className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" 
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="isActive" defaultChecked={editingCoupon ? editingCoupon.isActive : true} className="accent-accent w-4 h-4" />
                  Coupon is Active
                </label>
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 border border-border rounded-xl text-sm font-bold hover:bg-surface-light transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-4 bg-accent text-black rounded-xl text-sm font-bold hover:bg-accent-dark transition-colors disabled:opacity-50"
                >
                  {saving ? "SAVING..." : "SAVE COUPON"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
