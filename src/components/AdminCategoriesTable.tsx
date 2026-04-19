"use client";

import { useEffect, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function AdminCategoriesTable() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories?all=true");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (slug: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      const res = await fetch(`/api/categories/${slug}`, { method: "DELETE" });
      if (res.ok) {
        setCategories(categories.filter((c) => c.slug !== slug));
      } else {
        alert("Failed to delete category");
      }
    } catch (error) {
      alert("Something went wrong");
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    
    const categoryData = {
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ''),
      isActive: formData.get("isActive") === "on",
    };

    try {
      const method = editingCategory ? "PUT" : "POST";
      const url = editingCategory ? `/api/categories/${editingCategory.slug}` : "/api/categories";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingCategory(null);
        fetchCategories();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to save category");
      }
    } catch (error) {
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (category: any) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingCategory(null);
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
          + ADD NEW CATEGORY
        </button>
      </div>

      <div className="bg-surface-light border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-text-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Slug</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((category) => (
                <tr key={category._id} className="hover:bg-surface-lighter transition-colors">

                  <td className="px-6 py-4 font-bold">{category.name}</td>
                  <td className="px-6 py-4 text-text-muted font-mono">{category.slug}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      category.isActive ? 'bg-success/20 text-success' : 'bg-surface-lighter text-text-muted'
                    }`}>
                      {category.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(category)}
                      className="text-accent hover:underline mr-4 text-xs font-bold"
                    >
                      EDIT
                    </button>
                    <button
                      onClick={() => handleDelete(category.slug)}
                      className="text-danger hover:underline text-xs font-bold"
                    >
                      DELETE
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-text-muted">
                    No categories found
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
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-md p-6 lg:p-8">
            <h2 className="text-2xl font-black font-heading mb-6">
              {editingCategory ? "Edit Category" : "Add New Category"}
            </h2>
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Category Name</label>
                <input required defaultValue={editingCategory?.name} name="name" className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" placeholder="e.g. Oversized T-Shirts" />
              </div>
              


              <div className="flex items-center gap-2 pt-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="isActive" defaultChecked={editingCategory ? editingCategory.isActive : true} className="accent-accent w-4 h-4" />
                  Active (Show in navigation)
                </label>
              </div>

              <div className="flex gap-4 pt-6 mt-4 border-t border-border">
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
                  {saving ? "SAVING..." : "SAVE"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
