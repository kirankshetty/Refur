import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session_token")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();
  const userOid = new ObjectId(userId);
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q")?.trim() || "";

  const referrals = await db
    .collection("referrals")
    .find({ $or: [{ referredBy: userOid }, { referredBy: userId }] })
    .sort({ createdAt: -1 })
    .toArray();

  const productIds = Array.from(new Set(referrals.map((r) => r.product.toString())));
  const productOids = productIds.map((id) => new ObjectId(id));

  const products = await db
    .collection("products")
    .find({ _id: { $in: productOids } })
    .toArray();

  const orgIds = Array.from(
    new Set(
      products
        .filter((p) => p.organization)
        .map((p) => p.organization.toString())
    )
  );
  const orgOids = orgIds.map((id) => new ObjectId(id));

  const organizations = await db
    .collection("organizations")
    .find({ _id: { $in: orgOids } })
    .toArray();

  const orgMap = new Map(organizations.map((o) => [o._id.toString(), o]));
  const productMap = new Map(
    products.map((p) => {
      const org = p.organization ? orgMap.get(p.organization.toString()) : null;
      return [
        p._id.toString(),
        {
          _id: p._id.toString(),
          title: p.title,
          description: p.description || "",
          referralAmount: p.referralAmount || 0,
          bonusAmount: p.bonusAmount || 0,
          tags: p.tags || [],
          orgName: org?.name || "",
          orgLogo: org?.logo || "",
        },
      ];
    })
  );

  const grouped = new Map<string, {
    product: any;
    referrals: { _id: string; referredTo: string; status: string; claimStatus: string; createdAt: Date }[];
    totalReferrals: number;
  }>();

  for (const ref of referrals) {
    const pid = ref.product.toString();
    const product = productMap.get(pid);
    if (!product) continue;

    if (!grouped.has(pid)) {
      grouped.set(pid, {
        product,
        referrals: [],
        totalReferrals: 0,
      });
    }

    const group = grouped.get(pid)!;
    group.referrals.push({
      _id: ref._id.toString(),
      referredTo: ref.referredTo?.name || "Unknown",
      status: ref.status || "active",
      claimStatus: ref.claimStatus || "",
      createdAt: ref.createdAt,
    });
    group.totalReferrals++;
  }

  let results = Array.from(grouped.values());

  if (query.length >= 3) {
    const q = query.toLowerCase();
    results = results.filter(
      (item) =>
        item.product.title.toLowerCase().includes(q) ||
        item.product.orgName.toLowerCase().includes(q) ||
        item.product.description.toLowerCase().includes(q) ||
        item.referrals.some((r) => r.referredTo.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({ jobs: results });
}
