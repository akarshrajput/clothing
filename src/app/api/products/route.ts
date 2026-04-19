import { type NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Product from "@/lib/models/Product";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sizes = searchParams.get("sizes");
    const colors = searchParams.get("colors");
    const sort = searchParams.get("sort") || "newest";
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const featured = searchParams.get("featured");
    const trending = searchParams.get("trending");
    const newArrivals = searchParams.get("newArrivals");
    const bestSelling = searchParams.get("bestSelling");
    const availability = searchParams.get("availability");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }

    if (sizes) {
      filter.sizes = { $in: sizes.split(",") };
    }

    if (colors) {
      filter["colors.name"] = { $in: colors.split(",") };
    }

    if (featured === "true") filter.isFeatured = true;
    if (trending === "true") filter.isTrending = true;
    if (newArrivals === "true") filter.isNewArrival = true;
    if (bestSelling === "true") filter.isBestSelling = true;

    if (availability === "in-stock") {
      filter.stock = { $gt: 5 };
    } else if (availability === "limited") {
      filter.stock = { $gt: 0, $lte: 5 };
    }

    if (search) {
      filter.$text = { $search: search };
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "price-asc":
        sortOption = { price: 1 };
        break;
      case "price-desc":
        sortOption = { price: -1 };
        break;
      case "popularity":
        sortOption = { reviewCount: -1 };
        break;
      case "rating":
        sortOption = { rating: -1 };
        break;
      case "newest":
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    return Response.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Products API error:", error);
    return Response.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const product = await Product.create(body);
    return Response.json(product, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return Response.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
