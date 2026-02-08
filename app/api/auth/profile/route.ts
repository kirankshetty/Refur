import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { validateSession } from "@/lib/session";

export async function PUT(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    const userId = await validateSession(sessionToken);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, phone } = body;

    const { linkedinProfile } = body;
    const updateFields: Record<string, any> = { updatedAt: new Date() };

    if (name && typeof name === "string" && name.trim().length > 0) {
      updateFields.name = name.trim();
    }
    if (email && typeof email === "string" && email.includes("@")) {
      updateFields.email = email.trim().toLowerCase();
    }
    if (phone && typeof phone === "string" && phone.trim().length >= 10) {
      updateFields.phone = phone.trim();
    }
    if (typeof linkedinProfile === "string") {
      updateFields.linkedinProfile = linkedinProfile.trim();
    }

    const { db } = await connectToDatabase();

    if (updateFields.email) {
      const existing = await db.collection("users").findOne({
        email: updateFields.email,
        _id: { $ne: new ObjectId(userId) },
      });
      if (existing) {
        return NextResponse.json(
          { error: "Email is already in use" },
          { status: 400 }
        );
      }
    }

    if (updateFields.phone) {
      const existing = await db.collection("users").findOne({
        phone: updateFields.phone,
        _id: { $ne: new ObjectId(userId) },
      });
      if (existing) {
        return NextResponse.json(
          { error: "Phone number is already in use" },
          { status: 400 }
        );
      }
    }

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: updateFields }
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
          resumeUrl: 1,
          linkedinProfile: 1,
        },
      }
    );

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
