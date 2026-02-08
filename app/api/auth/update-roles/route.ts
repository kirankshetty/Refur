import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { validateSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, roles } = body;

    if (!userId || !roles || !Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { error: "User ID and at least one role are required" },
        { status: 400 }
      );
    }

    const sessionToken = request.cookies.get("session")?.value;
    const sessionUserId = await validateSession(sessionToken);

    const isNewRegistration = !sessionToken;

    if (!isNewRegistration && sessionUserId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    const validRoles = ["REFERRER", "SPONSOR"];
    const filteredRoles = roles.filter((r: string) =>
      validRoles.includes(r.toUpperCase())
    );

    if (filteredRoles.length === 0) {
      return NextResponse.json(
        { error: "Invalid roles specified" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const primaryRole = filteredRoles.includes("SPONSOR")
      ? "sponsor"
      : "referrer";

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          applicableRoles: filteredRoles.map((r: string) => r.toUpperCase()),
          role: primaryRole,
          updatedAt: new Date(),
        },
      }
    );

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(userId) },
      {
        projection: {
          name: 1,
          email: 1,
          phone: 1,
          role: 1,
          applicableRoles: 1,
        },
      }
    );

    return NextResponse.json({
      message: "Roles updated successfully",
      user,
    });
  } catch (error: any) {
    console.error("Error updating roles:", error);
    return NextResponse.json(
      { error: "Failed to update roles" },
      { status: 500 }
    );
  }
}
