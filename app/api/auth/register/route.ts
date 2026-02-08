import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, mobile } = body;

    if (!name || !email || !mobile) {
      return NextResponse.json(
        { error: "Name, email, and mobile number are required" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const existingUser = await db.collection("users").findOne({
      $or: [{ email: email.toLowerCase() }, { phone: mobile }],
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email or mobile number already exists" },
        { status: 409 }
      );
    }

    const newUser = {
      name,
      email: email.toLowerCase(),
      phone: mobile,
      role: "referrer",
      applicableRoles: [] as string[],
      selectedCategories: [],
      allowNotifications: true,
      status: "active",
      isLocked: false,
      wrongAttempts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      __v: 0,
    };

    const result = await db.collection("users").insertOne(newUser);

    return NextResponse.json({
      message: "Registration successful",
      user: {
        _id: result.insertedId,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        applicableRoles: newUser.applicableRoles,
      },
    });
  } catch (error: any) {
    console.error("Error registering user:", error);
    return NextResponse.json(
      { error: "Failed to register user" },
      { status: 500 }
    );
  }
}
