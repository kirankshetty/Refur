import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { validateSession, deleteSession } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    const userId = await validateSession(sessionToken);

    if (!userId) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const { db } = await connectToDatabase();

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(userId) },
      {
        projection: {
          name: 1,
          email: 1,
          phone: 1,
          role: 1,
          applicableRoles: 1,
          resumeUrl: 1,
          resumeName: 1,
          linkedinProfile: 1,
          linkedinConnected: 1,
        },
      }
    );

    if (!user) {
      const response = NextResponse.json({ user: null }, { status: 200 });
      response.cookies.delete("session");
      return response;
    }

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error("Error fetching user:", error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}

export async function DELETE(request: NextRequest) {
  const sessionToken = request.cookies.get("session")?.value;
  await deleteSession(sessionToken);

  const response = NextResponse.json({ message: "Logged out" });
  response.cookies.delete("session");
  return response;
}
