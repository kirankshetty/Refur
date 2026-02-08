import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session_token")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const userOid = new ObjectId(userId);

    const user = await db.collection("users").findOne(
      { _id: userOid },
      {
        projection: {
          name: 1,
          email: 1,
          phone: 1,
          linkedinProfile: 1,
          resumeUrl: 1,
        },
      }
    );

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const product = await db
      .collection("products")
      .findOne({ _id: new ObjectId(productId) });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const existing = await db.collection("referrals").findOne({
      referredBy: userOid,
      product: new ObjectId(productId),
      "referredTo.mobile": user.phone,
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already expressed interest in this opportunity" },
        { status: 409 }
      );
    }

    const referral = {
      referredBy: userOid,
      referredTo: {
        name: user.name,
        mobile: user.phone,
        email: user.email,
        linkedin: user.linkedinProfile || "",
        about: "Self-referral: I'm interested in this opportunity",
        resume: user.resumeUrl || "",
      },
      product: new ObjectId(productId),
      status: "active",
      claimStatus: "IN_PROGRESS",
      isSelfReferral: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      __v: 0,
    };

    const result = await db.collection("referrals").insertOne(referral);

    return NextResponse.json({
      message: "Your interest has been recorded successfully",
      data: { _id: result.insertedId.toString() },
    });
  } catch (error: any) {
    console.error("Error recording interest:", error);
    return NextResponse.json(
      { error: "Failed to record interest" },
      { status: 500 }
    );
  }
}
