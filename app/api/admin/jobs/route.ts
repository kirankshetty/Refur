import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

async function checkAdmin(userId: string) {
  const { db } = await connectToDatabase();
  const user = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { role: 1, applicableRoles: 1 } }
  );
  return user?.applicableRoles?.includes("ADMIN") || user?.role === "admin";
}

export async function GET(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await checkAdmin(userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { db } = await connectToDatabase();

  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = 20;
  const skip = (page - 1) * limit;

  const filter: any = {};
  if (search.length >= 2) {
    const escapedQ = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = { $regex: escapedQ, $options: "i" };
    filter.$or = [
      { title: regex },
      { tags: regex },
      { additionalInfo: regex },
    ];
  }

  const total = await db.collection("products").countDocuments(filter);
  const products = await db
    .collection("products")
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  const productsWithOrgs = await Promise.all(
    products.map(async (p) => {
      let orgName = "";
      if (p.organization) {
        const org = await db.collection("organizations").findOne(
          { _id: p.organization },
          { projection: { name: 1 } }
        );
        orgName = org?.name || "";
      }

      let additionalInfo: Record<string, unknown> = {};
      try {
        additionalInfo = JSON.parse(p.additionalInfo || "{}");
      } catch {}

      return {
        _id: p._id.toString(),
        title: p.title,
        orgName,
        referralAmount: p.referralAmount || 0,
        bonusAmount: p.bonusAmount || 0,
        currency: p.currency || "INR",
        location: (additionalInfo.location as string) || "",
        workType: (additionalInfo.workType as string) || "",
        jobType: (additionalInfo.jobType as string) || "",
        positions: p.positions || "",
        status: p.status || (p.isActive !== false ? "active" : "inactive"),
        validTill: p.validTill || null,
        createdAt: p.createdAt,
      };
    })
  );

  return NextResponse.json({
    jobs: productsWithOrgs,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await checkAdmin(userId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const {
    title,
    description,
    tags,
    positions,
    minExperience,
    maxExperience,
    qualification,
    skills,
    annualCtc,
    location,
    validTill,
    workType,
    jobType,
    referralAmount,
    bonusAmount,
    bonusCriteria,
    currency,
    coolingPeriod,
    restrictDomains,
    socialPublish,
    category,
    organizationId,
  } = body;

  if (!title?.trim()) {
    return NextResponse.json({ error: "Job Title is required" }, { status: 400 });
  }

  const { db } = await connectToDatabase();

  const additionalInfo: Record<string, unknown> = {};
  if (description) additionalInfo.jobDescription = description;
  if (skills) {
    additionalInfo.skills = Array.isArray(skills)
      ? skills
      : skills.split(",").map((s: string) => s.trim()).filter(Boolean);
  }
  if (location) additionalInfo.location = location;
  if (workType) additionalInfo.workType = workType;
  if (jobType) additionalInfo.jobType = jobType;
  if (minExperience !== undefined && minExperience !== "") additionalInfo.minExperience = Number(minExperience);
  if (maxExperience !== undefined && maxExperience !== "") additionalInfo.maxExperience = Number(maxExperience);
  if (qualification) additionalInfo.qualification = qualification;
  if (annualCtc) additionalInfo.annualCtc = annualCtc;

  const tagsArr = tags
    ? (Array.isArray(tags) ? tags : tags.split(",").map((t: string) => t.trim()).filter(Boolean))
    : [];

  const product: Record<string, unknown> = {
    title: title.trim(),
    description: description || "",
    referralAmount: Number(referralAmount) || 0,
    bonusAmount: Number(bonusAmount) || 0,
    bonusCriteria: bonusCriteria || "",
    currency: currency || "INR",
    tags: tagsArr,
    positions: positions ? String(positions) : "",
    validTill: (() => { if (!validTill) return null; const d = new Date(validTill); return isNaN(d.getTime()) ? null : d; })(),
    coolingPeriod: coolingPeriod ? Number(coolingPeriod) : 0,
    restrictDomains: restrictDomains || "",
    socialPublish: socialPublish === true || socialPublish === "yes",
    category: category || "Job",
    additionalInfo: JSON.stringify(additionalInfo),
    status: "active",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: new ObjectId(userId),
  };

  if (organizationId && /^[a-f0-9]{24}$/.test(organizationId)) {
    product.organization = new ObjectId(organizationId);
  }

  const result = await db.collection("products").insertOne(product);

  return NextResponse.json({
    success: true,
    job: {
      _id: result.insertedId.toString(),
      title: title.trim(),
      referralAmount: Number(referralAmount) || 0,
    },
  });
}
