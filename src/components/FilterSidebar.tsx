"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  SIZES,
  COLORS,
  PRICE_PRESETS,
  POPULARITY_FILTERS,
  AVAILABILITY_FILTERS,
} from "@/lib/constants";
import { useCategoryStore } from "@/store/categoryStore";

interface Filters {
  category: string;
  minPrice: string;
  maxPrice: string;
  sizes: string[];
  colors: string[];
  popularity: string;
  availability: string;
}

interface FilterSidebarProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  isOpen: boolean;
  onClose: () => void;
  totalResults: number;
}

export default function FilterSidebar({
  filters,
  onFilterChange,
  isOpen,
  onClose,
  totalResults,
}: FilterSidebarProps) {
  const categories = useCategoryStore((s) => s.categories);
  const fetchCategories = useCategoryStore((s) => s.fetchCategories);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const updateFilter = (key: keyof Filters, value: string | string[]) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const toggleArrayFilter = (key: "sizes" | "colors", value: string) => {
    const current = filters[key];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateFilter(key, updated);
  };

  const clearAllFilters = () => {
    onFilterChange({
      category: "",
      minPrice: "",
      maxPrice: "",
      sizes: [],
      colors: [],
      popularity: "",
      availability: "",
    });
  };

  const hasActiveFilters =
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.sizes.length > 0 ||
    filters.colors.length > 0 ||
    filters.popularity ||
    filters.availability;

  const filterContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider">
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-accent hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <p className="text-xs text-text-muted">{totalResults} products</p>

      {/* Category */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          Category
        </h4>
        <div className="space-y-1.5">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() =>
                updateFilter(
                  "category",
                  filters.category === cat.slug ? "" : cat.slug
                )
              }
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                filters.category === cat.slug
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "hover:bg-surface-lighter text-text-secondary"
              }`}
            >

              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          Price Range
        </h4>
        <div className="space-y-2">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                if (
                  filters.minPrice === String(preset.min) &&
                  filters.maxPrice === String(preset.max)
                ) {
                  updateFilter("minPrice", "");
                  onFilterChange({ ...filters, minPrice: "", maxPrice: "" });
                } else {
                  onFilterChange({
                    ...filters,
                    minPrice: String(preset.min),
                    maxPrice: String(preset.max),
                  });
                }
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                filters.minPrice === String(preset.min) &&
                filters.maxPrice === String(preset.max)
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "hover:bg-surface-lighter text-text-secondary"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => updateFilter("minPrice", e.target.value)}
            className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-accent"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => updateFilter("maxPrice", e.target.value)}
            className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Size */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          Size
        </h4>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => toggleArrayFilter("sizes", size)}
              className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                filters.sizes.includes(size)
                  ? "bg-white text-black border-white"
                  : "border-border hover:border-white text-text-secondary"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          Color
        </h4>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => (
            <button
              key={color.name}
              onClick={() => toggleArrayFilter("colors", color.name)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                filters.colors.includes(color.name)
                  ? "border-accent bg-accent/10"
                  : "border-border hover:border-white/30"
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/20"
                style={{ backgroundColor: color.hex }}
              />
              <span className="text-text-secondary">{color.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Popularity */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          Collection
        </h4>
        <div className="space-y-1.5">
          {POPULARITY_FILTERS.map((p) => (
            <button
              key={p.value}
              onClick={() =>
                updateFilter(
                  "popularity",
                  filters.popularity === p.value ? "" : p.value
                )
              }
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                filters.popularity === p.value
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "hover:bg-surface-lighter text-text-secondary"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
          Availability
        </h4>
        <div className="space-y-1.5">
          {AVAILABILITY_FILTERS.map((a) => (
            <button
              key={a.value}
              onClick={() =>
                updateFilter(
                  "availability",
                  filters.availability === a.value ? "" : a.value
                )
              }
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                filters.availability === a.value
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "hover:bg-surface-lighter text-text-secondary"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto no-scrollbar pr-4">
          {filterContent}
        </div>
      </aside>

      {/* Mobile bottom sheet */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60"
              onClick={onClose}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="absolute bottom-0 left-0 right-0 bg-surface-light rounded-t-2xl max-h-[85vh] overflow-y-auto p-6"
            >
              <div className="w-10 h-1 bg-border rounded-full mx-auto mb-6" />
              {filterContent}
              <div className="sticky bottom-0 bg-surface-light pt-4 mt-4 border-t border-border">
                <button
                  onClick={onClose}
                  className="w-full py-3 bg-accent text-black font-bold text-sm rounded-xl"
                >
                  SHOW {totalResults} PRODUCTS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
