import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST() {
  try {
    const { db } = await connectToDatabase();

    const existing = await db.collection("users").findOne({
      $or: [{ email: "admin@refur.app" }, { phone: "9840256845" }],
    });

    if (existing) {
      await db.collection("users").updateOne(
        { _id: existing._id },
        {
          $addToSet: { applicableRoles: "ADMIN" },
          $set: {
            role: "admin",
            email: "admin@refur.app",
            phone: "9840256845",
            name: existing.name || "Admin",
          },
        }
      );
      return NextResponse.json({ message: "Admin user updated", userId: existing._id.toString() });
    }

    const result = await db.collection("users").insertOne({
      name: "Admin",
      email: "admin@refur.app",
      phone: "9840256845",
      role: "admin",
      applicableRoles: ["ADMIN", "REFERRER", "SPONSOR"],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ message: "Admin user created", userId: result.insertedId.toString() });
  } catch (error: any) {
    console.error("Admin seed error:", error);
    return NextResponse.json({ error: "Failed to seed admin" }, { status: 500 });
  }
}
