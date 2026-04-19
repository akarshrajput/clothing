import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Coupon from "@/lib/models/Coupon";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    return Response.json({ coupons });
  } catch (error) {
    console.error("Coupons API GET error:", error);
    return Response.json({ error: "Failed to fetch coupons" }, { status: 500 });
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

    const coupon = await Coupon.create(body);
    return Response.json(coupon, { status: 201 });
  } catch (error: any) {
    console.error("Coupons API POST error:", error);
    if (error.code === 11000) {
      return Response.json({ error: "Coupon code already exists" }, { status: 400 });
    }
    return Response.json({ error: "Failed to create coupon" }, { status: 500 });
  }
}
