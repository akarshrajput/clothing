"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function AdminProductsTable() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products?limit=100"),
        fetch("/api/categories?all=true")
      ]);
      
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      }
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.categories || []);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (slug: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${slug}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter((p) => p.slug !== slug));
      } else {
        alert("Failed to delete product");
      }
    } catch (error) {
      alert("Something went wrong");
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const productData = {
      name: formData.get("name"),
      slug: (formData.get("name") as string).toLowerCase().replace(/ /g, "-"),
      price: Number(formData.get("price")),
      compareAtPrice: formData.get("compareAtPrice") ? Number(formData.get("compareAtPrice")) : undefined,
      description: formData.get("description"),
      shortDescription: formData.get("shortDescription") || "",
      tags: (formData.get("tags") as string)?.split(",").map(s => s.trim()).filter(Boolean) || [],
      category: formData.get("category"),
      stock: Number(formData.get("stock")),
      sku: formData.get("sku"),
      material: formData.get("material"),
      careInstructions: formData.get("careInstructions"),
      weight: Number(formData.get("weight")),
      isActive: formData.get("isActive") === "on",
      isTrending: formData.get("isTrending") === "on",
      isFeatured: formData.get("isFeatured") === "on",
      isNewArrival: formData.get("isNewArrival") === "on",
      images: (formData.get("images") as string).split(",").map(s => s.trim()).filter(Boolean),
      sizes: (formData.get("sizes") as string).split(",").map(s => s.trim()).filter(Boolean),
      colors: (formData.get("colors") as string).split(",").map(c => {
        const parts = c.split("|").map(p => p.trim());
        return { name: parts[0] || "Default", hex: parts[1] || "#000000" };
      }).filter(c => c.name),
    };

    try {
      const method = editingProduct ? "PUT" : "POST";
      const url = editingProduct ? `/api/products/${editingProduct.slug}` : "/api/products";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingProduct(null);
        fetchData();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to save product");
      }
    } catch (error) {
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (product: any) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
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
          + ADD NEW PRODUCT
        </button>
      </div>

      <div className="bg-surface-light border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-text-secondary">
              <tr>
                <th className="px-6 py-4 font-medium w-16">Image</th>
                <th className="px-6 py-4 font-medium">Product</th>
                <th className="px-6 py-4 font-medium">Price</th>
                <th className="px-6 py-4 font-medium">Stock</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-surface-lighter transition-colors">
                  <td className="px-6 py-4">
                    <div className="w-10 h-12 bg-surface-lighter rounded relative overflow-hidden">
                      {product.images[0] && (
                        <Image src={product.images[0]} alt="" fill className="object-cover" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold line-clamp-1">{product.name}</p>
                    <p className="text-xs text-text-muted mt-0.5">{product.category}</p>
                  </td>
                  <td className="px-6 py-4 font-medium">
                    ₹{product.price}
                    {product.compareAtPrice && <span className="text-xs text-text-muted line-through ml-2">₹{product.compareAtPrice}</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={product.stock <= 5 ? "text-danger font-bold" : ""}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      product.isActive ? 'bg-success/20 text-success' : 'bg-surface-lighter text-text-muted'
                    }`}>
                      {product.isActive ? 'Active' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(product)}
                      className="text-accent hover:underline mr-4 text-xs font-bold"
                    >
                      EDIT
                    </button>
                    <button
                      onClick={() => handleDelete(product.slug)}
                      className="text-danger hover:underline text-xs font-bold"
                    >
                      DELETE
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    No products found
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
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 lg:p-8">
            <h2 className="text-2xl font-black font-heading mb-6">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Name</label>
                  <input required defaultValue={editingProduct?.name} name="name" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">SKU</label>
                  <input required defaultValue={editingProduct?.sku} name="sku" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Category</label>
                  <select required defaultValue={editingProduct?.category} name="category" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none">
                    {categories.map(c => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Price (₹)</label>
                  <input required type="number" defaultValue={editingProduct?.price} name="price" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Compare Price</label>
                  <input type="number" defaultValue={editingProduct?.compareAtPrice} name="compareAtPrice" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Image URLs (comma separated)</label>
                <input required defaultValue={editingProduct?.images?.join(", ")} name="images" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" placeholder="https://image1.jpg, https://image2.jpg" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Sizes (comma separated)</label>
                  <input required defaultValue={editingProduct?.sizes?.join(", ")} name="sizes" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" placeholder="S, M, L, XL" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Colors (Format: Name|Hex, comma separated)</label>
                  <input required defaultValue={editingProduct?.colors?.map((c: any) => `${c.name}|${c.hex}`).join(", ")} name="colors" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" placeholder="Black|#000000, White|#FFFFFF" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Description</label>
                <textarea required defaultValue={editingProduct?.description} name="description" rows={3} className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Short Description</label>
                <textarea defaultValue={editingProduct?.shortDescription} name="shortDescription" rows={2} className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Tags (comma separated)</label>
                <input defaultValue={editingProduct?.tags?.join(", ")} name="tags" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" placeholder="bestseller, cotton, premium" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Stock</label>
                  <input required type="number" defaultValue={editingProduct?.stock} name="stock" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Material</label>
                  <input required defaultValue={editingProduct?.material} name="material" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Weight (g)</label>
                  <input required type="number" defaultValue={editingProduct?.weight} name="weight" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Care Instructions</label>
                <input required defaultValue={editingProduct?.careInstructions} name="careInstructions" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" />
              </div>

              <div className="flex flex-wrap gap-6 pt-4 border-t border-border">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="isActive" defaultChecked={editingProduct ? editingProduct.isActive : true} className="accent-accent w-4 h-4" />
                  Active
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="isTrending" defaultChecked={editingProduct?.isTrending} className="accent-accent w-4 h-4" />
                  Trending
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="isFeatured" defaultChecked={editingProduct?.isFeatured} className="accent-accent w-4 h-4" />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="isNewArrival" defaultChecked={editingProduct?.isNewArrival} className="accent-accent w-4 h-4" />
                  New Arrival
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
                  {saving ? "SAVING..." : "SAVE PRODUCT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
