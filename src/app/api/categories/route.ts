import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Category from "@/lib/models/Category";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const searchParams = request.nextUrl.searchParams;
    const all = searchParams.get("all") === "true"; // if true, fetch inactive as well
    
    const filter = all ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ name: 1 }).lean();

    return Response.json({ categories });
  } catch (error) {
    console.error("Categories API GET error:", error);
    return Response.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();

    const category = await Category.create(body);
    return Response.json(category, { status: 201 });
  } catch (error) {
    console.error("Categories API POST error:", error);
    return Response.json({ error: "Failed to create category" }, { status: 500 });
  }
}
