import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Reports whether the application can reach the database. */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed", error);
    return Response.json({ status: "error", database: "unavailable" }, { status: 503 });
  }
}
