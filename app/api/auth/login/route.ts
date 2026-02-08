import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { sendOtpEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { identifier } = body;

    if (!identifier) {
      return NextResponse.json(
        { error: "Email or mobile number is required" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);

    const user = await db.collection("users").findOne(
      isEmail
        ? { email: identifier.toLowerCase() }
        : { phone: identifier }
    );

    if (!user) {
      return NextResponse.json(
        { error: "No account found with this email or mobile number" },
        { status: 404 }
      );
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          otp,
          otpSentAt: new Date(),
          wrongAttempts: 0,
          updatedAt: new Date(),
        },
      }
    );

    const userEmail = user.email;
    if (userEmail) {
      await sendOtpEmail(userEmail, otp, user.name);
    }

    return NextResponse.json({
      message: "OTP sent successfully",
      userId: user._id,
      emailHint: userEmail
        ? userEmail.replace(/(.{2})(.*)(@.*)/, "$1***$3")
        : null,
    });
  } catch (error: any) {
    console.error("Error during login:", error);
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 }
    );
  }
}
