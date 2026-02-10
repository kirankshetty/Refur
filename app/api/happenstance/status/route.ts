import { NextResponse } from "next/server";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET() {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get("session")?.value;
  const userId = await validateSession(sessionToken);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();
  const user = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { happenstanceApiKeyEnc: 1 } }
  );

  return NextResponse.json({
    configured: !!user?.happenstanceApiKeyEnc,
  });
}
