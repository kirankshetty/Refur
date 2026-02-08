import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("session_token")?.value;
    const sessionUserId = await validateSession(token);

    const body = await request.json();
    const { product, brief, referredTo, referredBy } = body;

    if (!product || !referredTo) {
      return NextResponse.json(
        { error: "Product and referredTo are required" },
        { status: 400 }
      );
    }

    const userId = sessionUserId || (referredBy ? referredBy : null);

    const { db } = await connectToDatabase();

    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const referral = {
      referredBy: userId ? new ObjectId(userId) : null,
      referredTo: {
        name: referredTo.name,
        mobile: referredTo.mobile,
        email: referredTo.email || "",
        linkedin: referredTo.linkedin || "",
        about: referredTo.about || brief || "",
        resume: referredTo.resume || "",
      },
      product: new ObjectId(product),
      status: "active",
      claimStatus: "IN_PROGRESS",
      otp,
      createdAt: new Date(),
      updatedAt: new Date(),
      __v: 0,
    };

    const result = await db.collection("referrals").insertOne(referral);

    return NextResponse.json({
      data: {
        _id: result.insertedId,
        ...referral,
      },
    });
  } catch (error: any) {
    console.error("Error creating referral:", error);
    return NextResponse.json(
      { error: "Failed to create referral" },
      { status: 500 }
    );
  }
}
