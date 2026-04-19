import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Coupon from "@/lib/models/Coupon";
import { getAuthUser } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();

    const coupon = await Coupon.findByIdAndUpdate(id, body, { new: true });
    
    if (!coupon) {
      return Response.json({ error: "Coupon not found" }, { status: 404 });
    }

    return Response.json(coupon);
  } catch (error) {
    console.error("Coupon PUT error:", error);
    return Response.json({ error: "Failed to update coupon" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      return Response.json({ error: "Coupon not found" }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Coupon DELETE error:", error);
    return Response.json({ error: "Failed to delete coupon" }, { status: 500 });
  }
}
