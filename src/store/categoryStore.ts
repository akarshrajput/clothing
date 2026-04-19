import { create } from "zustand";

export interface CategoryData {
  _id: string;
  name: string;
  slug: string;
  label: string; 
  icon: string;
  isActive: boolean;
}

interface CategoryState {
  categories: CategoryData[];
  loading: boolean;
  fetched: boolean;
  fetchCategories: () => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loading: false,
  fetched: false,
  fetchCategories: async () => {
    if (get().fetched || get().loading) return;
    set({ loading: true });
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        // map them to have a 'label' just like the constants had for ease, or use name
        const mapped = data.categories.map((c: any) => ({
          ...c,
          label: c.name
        }));
        set({ categories: mapped, fetched: true });
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      set({ loading: false });
    }
  },
}));
