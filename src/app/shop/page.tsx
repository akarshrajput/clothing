"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";
import FilterSidebar from "@/components/FilterSidebar";
import { SORT_OPTIONS } from "@/lib/constants";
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

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const categories = useCategoryStore((s) => s.categories);
  const fetchCategories = useCategoryStore((s) => s.fetchCategories);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sort, setSort] = useState("newest");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sizes: searchParams.get("sizes")?.split(",").filter(Boolean) || [],
    colors: searchParams.get("colors")?.split(",").filter(Boolean) || [],
    popularity: "",
    availability: "",
  });

  const search = searchParams.get("search") || "";
  const featured = searchParams.get("featured") || "";
  const trending = searchParams.get("trending") || "";

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "12");
      params.set("sort", sort);

      if (filters.category) params.set("category", filters.category);
      if (filters.minPrice) params.set("minPrice", filters.minPrice);
      if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
      if (filters.sizes.length) params.set("sizes", filters.sizes.join(","));
      if (filters.colors.length) params.set("colors", filters.colors.join(","));
      if (filters.availability) params.set("availability", filters.availability);
      if (search) params.set("search", search);
      if (featured) params.set("featured", featured);
      if (trending) params.set("trending", trending);

      if (filters.popularity === "best-selling") params.set("bestSelling", "true");
      if (filters.popularity === "trending") params.set("trending", "true");
      if (filters.popularity === "new-arrivals") params.set("newArrivals", "true");

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();

      setProducts(data.products || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.pages || 1);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  }, [page, sort, filters, search, featured, trending]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [filters, sort]);

  // Sync URL
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && cat !== filters.category) {
      setFilters((f) => ({ ...f, category: cat }));
    }
  }, [searchParams]);

  const activeFilterTags: { label: string; onRemove: () => void }[] = [];
  if (filters.category) {
    const cat = categories.find((c) => c.slug === filters.category);
    activeFilterTags.push({
      label: cat?.name || filters.category,
      onRemove: () => setFilters({ ...filters, category: "" }),
    });
  }
  if (filters.minPrice || filters.maxPrice) {
    activeFilterTags.push({
      label: `₹${filters.minPrice || "0"} – ₹${filters.maxPrice || "∞"}`,
      onRemove: () => setFilters({ ...filters, minPrice: "", maxPrice: "" }),
    });
  }
  filters.sizes.forEach((s) => {
    activeFilterTags.push({
      label: `Size: ${s}`,
      onRemove: () =>
        setFilters({ ...filters, sizes: filters.sizes.filter((v) => v !== s) }),
    });
  });
  filters.colors.forEach((c) => {
    activeFilterTags.push({
      label: c,
      onRemove: () =>
        setFilters({ ...filters, colors: filters.colors.filter((v) => v !== c) }),
    });
  });

  const pageTitle = search
    ? `Search: "${search}"`
    : filters.category
    ? categories.find((c) => c.slug === filters.category)?.name || "Shop"
    : trending
    ? "Trending Now 🔥"
    : featured
    ? "Featured Picks"
    : "All Products";

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="bg-surface-light border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-2xl sm:text-3xl font-black font-heading">
              {pageTitle}
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              {total} product{total !== 1 ? "s" : ""} found
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Mobile filter/sort bar */}
        <div className="flex items-center gap-3 mb-6 lg:hidden">
          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-surface-light border border-border rounded-xl text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
            {activeFilterTags.length > 0 && (
              <span className="w-5 h-5 bg-accent text-black rounded-full text-[10px] font-bold flex items-center justify-center">
                {activeFilterTags.length}
              </span>
            )}
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="flex-1 py-2.5 bg-surface-light border border-border rounded-xl text-sm px-3 focus:outline-none focus:border-accent"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-8">
          {/* Filter sidebar */}
          <FilterSidebar
            filters={filters}
            onFilterChange={setFilters}
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            totalResults={total}
          />

          {/* Products */}
          <div className="flex-1">
            {/* Desktop sort + active filters */}
            <div className="hidden lg:flex items-center justify-between mb-6">
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {activeFilterTags.map((tag) => (
                    <motion.button
                      key={tag.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      onClick={tag.onRemove}
                      className="flex items-center gap-1.5 bg-surface-light border border-border px-3 py-1.5 rounded-full text-xs group hover:border-accent transition-colors"
                    >
                      {tag.label}
                      <svg className="w-3 h-3 text-text-muted group-hover:text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-surface-light border border-border rounded-xl text-sm px-4 py-2 focus:outline-none focus:border-accent"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Product grid */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[...Array(6)].map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-text-secondary text-sm mb-4">
                  Try adjusting your filters or search query
                </p>
                <button
                  onClick={() =>
                    setFilters({
                      category: "",
                      minPrice: "",
                      maxPrice: "",
                      sizes: [],
                      colors: [],
                      popularity: "",
                      availability: "",
                    })
                  }
                  className="text-accent text-sm font-medium hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-border rounded-lg text-sm disabled:opacity-30 hover:border-accent transition-colors"
                >
                  Previous
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                      page === i + 1
                        ? "bg-accent text-black"
                        : "hover:bg-surface-lighter"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-border rounded-lg text-sm disabled:opacity-30 hover:border-accent transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
