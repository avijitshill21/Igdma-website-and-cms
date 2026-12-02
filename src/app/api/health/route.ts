import { NextResponse } from "next/server";
import { checkDatabaseConnection } from "@/server/db";

/**
 * Runtime health endpoint checking database availability without exposing secrets.
 */
export async function GET() {
  const database = await checkDatabaseConnection();

  return NextResponse.json(
    {
      status: database.connected ? "ok" : "degraded",
      database,
    },
    { status: database.connected ? 200 : 503 }
  );
}
