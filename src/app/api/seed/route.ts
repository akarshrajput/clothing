import { seedDatabase } from "@/lib/seed";

export async function POST() {
  try {
    await seedDatabase();
    return Response.json({ message: "Database seeded successfully!" });
  } catch (error) {
    console.error("Seed error:", error);
    return Response.json({ error: "Failed to seed database" }, { status: 500 });
  }
}
