import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return Response.json({ user: null }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(authUser.userId).lean();
    if (!user) {
      return Response.json({ user: null }, { status: 401 });
    }

    return Response.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch {
    return Response.json({ user: null }, { status: 401 });
  }
}
