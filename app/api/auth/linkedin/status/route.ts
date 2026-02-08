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
    {
      projection: {
        linkedinConnected: 1,
        linkedinName: 1,
        linkedinEmail: 1,
        linkedinPicture: 1,
        linkedinConnectedAt: 1,
        linkedinTokenExpiresAt: 1,
        linkedinClientId: 1,
        linkedinClientSecretEnc: 1,
      },
    }
  );

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const isExpired =
    user.linkedinTokenExpiresAt &&
    new Date(user.linkedinTokenExpiresAt) < new Date();

  return NextResponse.json({
    connected: !!user.linkedinConnected && !isExpired,
    expired: isExpired,
    name: user.linkedinName || null,
    email: user.linkedinEmail || null,
    picture: user.linkedinPicture || null,
    connectedAt: user.linkedinConnectedAt || null,
    hasCredentials: !!(user.linkedinClientId && user.linkedinClientSecretEnc),
    clientId: user.linkedinClientId || null,
  });
}
