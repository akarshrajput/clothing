import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import GlobalHeader from "@/lib/models/GlobalHeader";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();
    const headers = await GlobalHeader.find({}).sort({ createdAt: -1 }).lean();
    return Response.json({ headers });
  } catch (error) {
    console.error("GlobalHeader GET error:", error);
    return Response.json({ error: "Failed to fetch headers" }, { status: 500 });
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
    
    // Automatically set all others to inactive if this one is active
    if (body.isActive) {
      await GlobalHeader.updateMany({}, { isActive: false });
    }

    const header = await GlobalHeader.create({ text: body.text, isActive: body.isActive || false });
    return Response.json(header, { status: 201 });
  } catch (error) {
    console.error("GlobalHeader POST error:", error);
    return Response.json({ error: "Failed to create header" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();

    if (body.isActive) {
      await GlobalHeader.updateMany({}, { isActive: false });
    }

    await GlobalHeader.findByIdAndUpdate(body.id, { isActive: body.isActive });
    return Response.json({ success: true });
  } catch (error) {
    console.error("GlobalHeader PUT error:", error);
    return Response.json({ error: "Failed to update header" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return Response.json({ error: "Missing ID parameter" }, { status: 400 });

    await GlobalHeader.findByIdAndDelete(id);
    return Response.json({ success: true });
  } catch (error) {
    console.error("GlobalHeader DELETE error:", error);
    return Response.json({ error: "Failed to delete header" }, { status: 500 });
  }
}
