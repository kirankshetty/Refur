import { NextResponse } from "next/server";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST() {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get("session")?.value;
  const userId = await validateSession(sessionToken);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();

  await db.collection("users").updateOne(
    { _id: new ObjectId(userId) },
    {
      $unset: {
        linkedinConnected: "",
        linkedinAccessToken: "",
        linkedinTokenExpiresAt: "",
        linkedinSub: "",
        linkedinName: "",
        linkedinEmail: "",
        linkedinPicture: "",
        linkedinConnectedAt: "",
        linkedinClientId: "",
        linkedinClientSecretEnc: "",
      },
      $set: { updatedAt: new Date() },
    }
  );

  return NextResponse.json({ success: true });
}
