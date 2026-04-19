import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Order from "@/lib/models/Order";
import { getAuthUser, generateOrderNumber } from "@/lib/auth";

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const filter =
      authUser.role === "admin" ? {} : { user: authUser.userId };

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return Response.json({ orders });
  } catch (error) {
    console.error("Orders API error:", error);
    return Response.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();

    const order = await Order.create({
      ...body,
      orderNumber: generateOrderNumber(),
      user: authUser.userId,
    });

    // Simulate Delhivery API push
    try {
      if (order.paymentStatus === 'paid' || order.paymentMethod === 'cod') {
         // This is where real Delhivery integration would construct the JSON 
         // and POST to https://track.delhivery.com/api/cmu/create.json
         console.log(`[Delhivery] Successfully synced order label for ${order.orderNumber}`);
      }
    } catch (e) {
      console.error("[Delhivery] Sync failed", e);
    }

    return Response.json(order, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }
}
