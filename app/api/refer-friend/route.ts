import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, email, phone } = body;

  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Friend's name is required" }, { status: 400 });
  }
  if (!email || !email.trim()) {
    return NextResponse.json({ error: "Friend's email is required" }, { status: 400 });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  const { db } = await connectToDatabase();
  const userOid = new ObjectId(userId);

  await db.collection("friend_referrals").createIndex(
    { referredBy: 1, email: 1 },
    { unique: true }
  );

  const referral = {
    referredBy: userOid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone?.trim() || "",
    status: "pending",
    coinsAwarded: 10,
    createdAt: new Date(),
  };

  try {
    await db.collection("friend_referrals").insertOne(referral);
  } catch (err: unknown) {
    if (err && typeof err === "object" && "code" in err && (err as { code: number }).code === 11000) {
      return NextResponse.json({ error: "You have already referred this friend" }, { status: 409 });
    }
    throw err;
  }

  await db.collection("wallets").updateOne(
    { userId: userOid },
    {
      $inc: { totalEarned: 10, balance: 10 },
      $setOnInsert: { totalRedeemed: 0, createdAt: new Date() },
    },
    { upsert: true }
  );

  await db.collection("transactions").insertOne({
    userId: userOid,
    type: "credit",
    amount: 10,
    description: `Refer a Friend: ${name.trim()}`,
    createdAt: new Date(),
  });

  return NextResponse.json({ success: true, coinsAwarded: 10 });
}

export async function GET() {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();
  const userOid = new ObjectId(userId);

  const referrals = await db
    .collection("friend_referrals")
    .find({ referredBy: userOid })
    .sort({ createdAt: -1 })
    .toArray();

  const wallet = await db.collection("wallets").findOne({ userId: userOid });

  return NextResponse.json({
    referrals: referrals.map((r) => ({
      _id: r._id.toString(),
      name: r.name,
      email: r.email,
      phone: r.phone,
      status: r.status,
      coinsAwarded: r.coinsAwarded,
      createdAt: r.createdAt,
    })),
    totalCoinsFromReferrals: referrals.reduce((sum, r) => sum + (r.coinsAwarded || 0), 0),
    walletBalance: wallet?.balance || 0,
  });
}
