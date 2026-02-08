import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { createSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, otp } = body;

    if (!userId || !otp) {
      return NextResponse.json(
        { error: "User ID and OTP are required" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const user = await db
      .collection("users")
      .findOne({ _id: new ObjectId(userId) });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (user.wrongAttempts >= 5) {
      return NextResponse.json(
        { error: "Too many wrong attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    if (!user.otp || !user.otpSentAt) {
      return NextResponse.json(
        { error: "No OTP was requested. Please request a new one." },
        { status: 400 }
      );
    }

    const otpAge = Date.now() - new Date(user.otpSentAt).getTime();
    if (isNaN(otpAge) || otpAge > 10 * 60 * 1000) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (user.otp !== otp) {
      await db.collection("users").updateOne(
        { _id: user._id },
        { $inc: { wrongAttempts: 1 } }
      );
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $unset: { otp: "" },
        $set: { wrongAttempts: 0, updatedAt: new Date() },
      }
    );

    const sessionToken = await createSession(user._id.toString());

    const response = NextResponse.json({
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        applicableRoles: user.applicableRoles || [],
        role: user.role,
      },
    });

    response.cookies.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Error verifying OTP:", error);
    return NextResponse.json(
      { error: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}
