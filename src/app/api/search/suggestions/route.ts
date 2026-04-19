import dbConnect from "@/lib/dbConnect";
import Product from "@/lib/models/Product";

export async function GET() {
  try {
    await dbConnect();

    const products = await Product.find({ isActive: true }).select("name slug tags category").lean();

    const suggestions: { type: string; text: string; slug?: string }[] = [];

    const categorySet = new Set<string>();
    const tagSet = new Set<string>();

    products.forEach((p) => {
      suggestions.push({ type: "product", text: p.name, slug: p.slug });
      categorySet.add(p.category);
      p.tags?.forEach((t: string) => tagSet.add(t));
    });

    categorySet.forEach((c) =>
      suggestions.push({ type: "category", text: c })
    );
    tagSet.forEach((t) =>
      suggestions.push({ type: "trending", text: t })
    );

    return Response.json({ suggestions });
  } catch (error) {
    console.error("Search suggestions error:", error);
    return Response.json({ suggestions: [] });
  }
}
