import Link from "next/link";
import { BRAND } from "@/lib/constants";
import { getCategories } from "@/lib/getCategories";

export default async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="bg-surface-light border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-black tracking-tighter font-heading mb-4">
              {BRAND.name}
            </h3>
            <p className="text-text-secondary text-sm leading-relaxed mb-6">
              {BRAND.description}
            </p>
            <div className="flex gap-4">
              {["Instagram", "Twitter", "YouTube"].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-9 h-9 rounded-full bg-surface-lighter border border-border flex items-center justify-center text-text-secondary hover:text-accent hover:border-accent transition-all text-xs font-bold"
                >
                  {social[0]}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">
              Shop
            </h4>
            <ul className="space-y-3">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="text-sm text-text-secondary hover:text-accent transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">
              Help
            </h4>
            <ul className="space-y-3">
              {[
                "Track Order",
                "Shipping Policy",
                "Returns & Exchange",
                "Size Guide",
                "FAQs",
              ].map((item) => (
                <li key={item}>
                  <Link
                    href="#"
                    className="text-sm text-text-secondary hover:text-accent transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li>support@drape.in</li>
              <li>+91 98765 43210</li>
              <li>Mon - Sat, 10am - 7pm IST</li>
            </ul>
            <div className="mt-6 flex items-center gap-2 text-xs text-text-muted">
              <span className="inline-block w-2 h-2 bg-success rounded-full" />
              Secure Payments via Razorpay
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs text-text-muted">
            <Link href="#" className="hover:text-text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-text-primary transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-text-primary transition-colors">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
