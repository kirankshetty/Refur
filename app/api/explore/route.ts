import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q")?.trim() || "";
  const productId = searchParams.get("id")?.trim() || "";

  if (productId) {
    try {
      const product = await db
        .collection("products")
        .findOne({ _id: new ObjectId(productId), status: "active" });

      if (!product) {
        return NextResponse.json(
          { error: "Job not found" },
          { status: 404 }
        );
      }

      let org = null;
      if (product.organization) {
        org = await db
          .collection("organizations")
          .findOne({ _id: new ObjectId(product.organization.toString()) });
      }

      let additionalInfo: Record<string, unknown> = {};
      try {
        additionalInfo = JSON.parse(product.additionalInfo || "{}");
      } catch {}

      const referralCount = await db
        .collection("referrals")
        .countDocuments({ product: product._id });

      return NextResponse.json({
        job: {
          _id: product._id.toString(),
          title: product.title,
          description: product.description || "",
          referralAmount: product.referralAmount || 0,
          bonusAmount: product.bonusAmount || 0,
          tags: product.tags || [],
          validTill: product.validTill || null,
          specialPromotion: product.specialPromotion || "",
          currency: product.currency || "INR",
          orgName: org?.name || "",
          orgLogo: org?.logo || "",
          orgLocation: org?.location || "",
          location: additionalInfo.location || "",
          positions: additionalInfo.positions || "",
          minExperience: additionalInfo.minExperience ?? null,
          maxExperience: additionalInfo.maxExperience ?? null,
          skills: additionalInfo.skills || [],
          workType: additionalInfo.workType || "",
          jobType: additionalInfo.jobType || "",
          jobDescription: additionalInfo.jobDescription || "",
          qualification: additionalInfo.qualification || "",
          referralCount,
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Invalid job ID" },
        { status: 400 }
      );
    }
  }

  const filter: Record<string, unknown> = { status: "active" };

  if (query.length >= 3) {
    const escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = { $regex: escapedQ, $options: "i" };
    filter.$or = [
      { title: regex },
      { description: regex },
      { tags: regex },
      { additionalInfo: regex },
    ];
  }

  const products = await db
    .collection("products")
    .find(filter)
    .sort({ createdAt: -1 })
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

  let jobs = products.map((p) => {
    const org = p.organization
      ? orgMap.get(p.organization.toString())
      : null;

    let additionalInfo: Record<string, unknown> = {};
    try {
      additionalInfo = JSON.parse(p.additionalInfo || "{}");
    } catch {}

    return {
      _id: p._id.toString(),
      title: p.title,
      description: p.description || "",
      referralAmount: p.referralAmount || 0,
      bonusAmount: p.bonusAmount || 0,
      tags: Array.isArray(p.tags) ? p.tags : [],
      currency: p.currency || "INR",
      orgName: org?.name || "",
      orgLogo: org?.logo || "",
      orgLocation: org?.location || "",
      location: (additionalInfo.location as string) || "",
      workType: (additionalInfo.workType as string) || "",
      jobType: (additionalInfo.jobType as string) || "",
      minExperience: (additionalInfo.minExperience as number) ?? null,
      maxExperience: (additionalInfo.maxExperience as number) ?? null,
      skills: Array.isArray(additionalInfo.skills) ? (additionalInfo.skills as string[]) : [],
    };
  });

  if (query.length >= 3) {
    const q = query.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.orgName.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q)) ||
        j.tags.some((t: string) => t.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({ jobs });
}
