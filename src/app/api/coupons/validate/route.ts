import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Coupon from "@/lib/models/Coupon";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { code, subtotal } = await request.json();

    if (!code) {
      return Response.json({ error: "Coupon code is required" }, { status: 400 });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      expiresAt: { $gt: new Date() },
    });

    if (!coupon) {
      return Response.json({ error: "Invalid or expired coupon" }, { status: 404 });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return Response.json({ error: "Coupon usage limit reached" }, { status: 400 });
    }

    if (subtotal < coupon.minOrderValue) {
      return Response.json(
        { error: `Minimum order value is ₹${coupon.minOrderValue}` },
        { status: 400 }
      );
    }

    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.discountValue;
    }

    return Response.json({
      valid: true,
      discount: Math.round(discount),
      code: coupon.code,
      message: `Coupon applied! You save ₹${Math.round(discount)}`,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return Response.json({ error: "Failed to validate coupon" }, { status: 500 });
  }
}
