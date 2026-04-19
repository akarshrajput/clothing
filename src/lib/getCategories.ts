import dbConnect from "./dbConnect";
import Category from "./models/Category";

export const dynamic = "force-dynamic";

export async function getCategories() {
  try {
    await dbConnect();
    const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
    return categories.map((c: any) => ({
      _id: c._id.toString(),
      name: c.name,
      slug: c.slug,
      label: c.name,
      isActive: c.isActive,
    }));
  } catch (error) {
    console.error("Failed to fetch server categories:", error);
    return [];
  }
}
