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
  const userOid = new ObjectId(userId);

  const user = await db.collection("users").findOne(
    { _id: userOid },
    { projection: { name: 1, email: 1, phone: 1, role: 1, applicableRoles: 1, linkedinProfile: 1, resumeUrl: 1, createdAt: 1 } }
  );

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const referrals = await db
    .collection("referrals")
    .find({ referredBy: userOid })
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray();

  const referralCount = await db
    .collection("referrals")
    .countDocuments({ referredBy: userOid });

  const successfulReferrals = await db
    .collection("referrals")
    .countDocuments({ referredBy: userOid, status: "verified" });

  const wallet = await db.collection("wallets").findOne({ userId: userOid });

  const coinsEarned = wallet?.totalEarned || 0;
  const coinsRedeemed = wallet?.totalRedeemed || 0;
  const balance = wallet?.balance || 0;

  const leaderboardPipeline = [
    {
      $lookup: {
        from: "products",
        localField: "product",
        foreignField: "_id",
        as: "productData",
      },
    },
    {
      $group: {
        _id: "$referredBy",
        referralsMade: { $sum: 1 },
        totalReferralAmount: {
          $sum: { $ifNull: [{ $arrayElemAt: ["$productData.referralAmount", 0] }, 0] },
        },
      },
    },
    { $sort: { totalReferralAmount: -1 as const, referralsMade: -1 as const } },
    { $limit: 10 },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 1,
        referralsMade: 1,
        totalReferralAmount: 1,
        name: "$user.name",
      },
    },
  ];

  const leaderboard = await db
    .collection("referrals")
    .aggregate(leaderboardPipeline)
    .toArray();

  const maxReferralAmount = leaderboard.length > 0 ? Math.max(...leaderboard.map((e: any) => e.totalReferralAmount || 0), 1) : 1;
  const maxReferralsMade = leaderboard.length > 0 ? Math.max(...leaderboard.map((e: any) => e.referralsMade || 0), 1) : 1;

  const trendingPipeline = [
    { $group: { _id: "$product", count: { $sum: 1 } } },
    { $sort: { count: -1 as const } },
    { $limit: 6 },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    {
      $lookup: {
        from: "organizations",
        localField: "product.organization",
        foreignField: "_id",
        as: "org",
      },
    },
    {
      $project: {
        count: 1,
        title: "$product.title",
        referralAmount: "$product.referralAmount",
        orgName: { $arrayElemAt: ["$org.name", 0] },
        orgLogo: { $arrayElemAt: ["$org.logo", 0] },
      },
    },
  ];

  const trending = await db
    .collection("referrals")
    .aggregate(trendingPipeline)
    .toArray();

  const recentReferralsWithProducts = await Promise.all(
    referrals.slice(0, 5).map(async (ref) => {
      const product = await db
        .collection("products")
        .findOne({ _id: ref.product }, { projection: { title: 1, referralAmount: 1, organization: 1 } });
      let orgName = "";
      if (product?.organization) {
        const org = await db
          .collection("organizations")
          .findOne({ _id: product.organization }, { projection: { name: 1 } });
        orgName = org?.name || "";
      }
      return {
        _id: ref._id.toString(),
        referredTo: ref.referredTo?.name || "Unknown",
        status: ref.status,
        claimStatus: ref.claimStatus,
        productTitle: product?.title || "Unknown",
        orgName,
        referralAmount: product?.referralAmount || 0,
        createdAt: ref.createdAt,
      };
    })
  );

  return NextResponse.json({
    account: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      applicableRoles: user.applicableRoles,
      linkedinProfile: user.linkedinProfile || "",
      resumeUploaded: !!user.resumeUrl,
      memberSince: user.createdAt,
    },
    stats: {
      totalReferrals: referralCount,
      successfulReferrals,
      referralEarned: successfulReferrals,
      coinsEarned,
      coinsRedeemed,
      balance,
    },
    leaderboard: leaderboard.map((entry: any, index: number) => ({
      rank: index + 1,
      name: entry.name,
      referralsMade: entry.referralsMade,
      totalReferralAmount: entry.totalReferralAmount,
      referralAmountPercent: Math.round((entry.totalReferralAmount / maxReferralAmount) * 100),
      referralsMadePercent: Math.round((entry.referralsMade / maxReferralsMade) * 100),
      score: Math.round(
        ((entry.totalReferralAmount / maxReferralAmount) * 60 +
          (entry.referralsMade / maxReferralsMade) * 40)
      ),
      isCurrentUser: entry._id?.toString() === userId,
    })),
    recentReferrals: recentReferralsWithProducts,
    trending: trending.map((t) => ({
      id: t._id?.toString(),
      title: t.title,
      orgName: t.orgName || "",
      orgLogo: t.orgLogo || "",
      referralAmount: t.referralAmount || 0,
      applicationCount: t.count,
    })),
  });
}
