import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();
  const user = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { role: 1, applicableRoles: 1 } }
  );

  if (!user?.applicableRoles?.includes("ADMIN") && user?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const totalUsers = await db.collection("users").countDocuments();
  const totalProducts = await db.collection("products").countDocuments();
  const totalReferrals = await db.collection("referrals").countDocuments();
  const totalOrganizations = await db.collection("organizations").countDocuments();

  const activeProducts = await db.collection("products").countDocuments({ isActive: true });

  const recentUsers = await db
    .collection("users")
    .find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .project({ name: 1, email: 1, phone: 1, role: 1, createdAt: 1 })
    .toArray();

  const recentReferrals = await db
    .collection("referrals")
    .find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();

  const recentReferralsWithDetails = await Promise.all(
    recentReferrals.map(async (ref) => {
      const referrer = await db.collection("users").findOne(
        { _id: ref.referredBy },
        { projection: { name: 1 } }
      );
      const product = await db.collection("products").findOne(
        { _id: ref.product },
        { projection: { title: 1 } }
      );
      return {
        _id: ref._id.toString(),
        referrerName: referrer?.name || "Unknown",
        candidateName: ref.referredTo?.name || "Unknown",
        jobTitle: product?.title || "Unknown",
        status: ref.status,
        createdAt: ref.createdAt,
      };
    })
  );

  return NextResponse.json({
    stats: {
      totalUsers,
      totalProducts,
      totalReferrals,
      totalOrganizations,
      activeProducts,
    },
    recentUsers: recentUsers.map((u) => ({
      ...u,
      _id: u._id.toString(),
    })),
    recentReferrals: recentReferralsWithDetails,
  });
}
