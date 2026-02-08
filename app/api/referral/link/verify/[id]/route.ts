import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { otp } = body;

    if (!otp) {
      return NextResponse.json(
        { error: "OTP is required" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const referral = await db
      .collection("referrals")
      .findOne({ _id: new ObjectId(id) });

    if (!referral) {
      return NextResponse.json(
        { error: "Referral not found" },
        { status: 404 }
      );
    }

    if (referral.otp !== otp) {
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    await db.collection("referrals").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: "verified",
          updatedAt: new Date(),
        },
        $unset: { otp: "" },
      }
    );

    return NextResponse.json({
      message: "Referral verified successfully",
      data: { _id: id, status: "verified" },
    });
  } catch (error: any) {
    console.error("Error verifying referral:", error);
    return NextResponse.json(
      { error: "Failed to verify referral" },
      { status: 500 }
    );
  }
}
