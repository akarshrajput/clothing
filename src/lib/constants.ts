export const BRAND = {
  name: "DRAPE",
  tagline: "Wear the Culture",
  description:
    "Premium streetwear brand delivering modern, high-quality T-shirts for those who dare to stand out.",
};

export const CATEGORIES = [
  { slug: "oversized", label: "Oversized T-Shirts", icon: "🔥" },
  { slug: "gym-wear", label: "Gym Wear", icon: "💪" },
  { slug: "minimal", label: "Minimal Wear", icon: "✨" },
  { slug: "anime-graphic", label: "Anime / Graphic Tees", icon: "🎨" },
  { slug: "streetwear", label: "Streetwear", icon: "🛹" },
] as const;

export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export const COLORS = [
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Red", hex: "#DC2626" },
  { name: "Beige", hex: "#D4A574" },
  { name: "Navy", hex: "#1E3A5F" },
  { name: "Olive", hex: "#556B2F" },
  { name: "Grey", hex: "#6B7280" },
  { name: "Charcoal", hex: "#36454F" },
] as const;

export const PRICE_PRESETS = [
  { label: "Under ₹499", min: 0, max: 499 },
  { label: "₹499 – ₹999", min: 499, max: 999 },
  { label: "₹999+", min: 999, max: 5000 },
] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Best Rated" },
] as const;

export const AVAILABILITY_FILTERS = [
  { value: "in-stock", label: "In Stock" },
  { value: "limited", label: "Limited Stock" },
] as const;

export const POPULARITY_FILTERS = [
  { value: "best-selling", label: "Best Selling" },
  { value: "trending", label: "Trending" },
  { value: "new-arrivals", label: "New Arrivals" },
] as const;
