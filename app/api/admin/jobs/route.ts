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
    filter.title = { $regex: search, $options: "i" };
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
      return {
        _id: p._id.toString(),
        title: p.title,
        orgName,
        referralAmount: p.referralAmount || 0,
        isActive: p.isActive !== false,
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
  const { title, description, referralAmount, organizationId, skills, location, workType, minExperience, maxExperience, qualification } = body;

  if (!title?.trim()) {
    return NextResponse.json({ error: "Job title is required" }, { status: 400 });
  }

  const { db } = await connectToDatabase();

  const additionalInfo: Record<string, unknown> = {};
  if (description) additionalInfo.jobDescription = description;
  if (skills) additionalInfo.skills = Array.isArray(skills) ? skills : skills.split(",").map((s: string) => s.trim()).filter(Boolean);
  if (location) additionalInfo.location = location;
  if (workType) additionalInfo.workType = workType;
  if (minExperience !== undefined) additionalInfo.minExperience = Number(minExperience);
  if (maxExperience !== undefined) additionalInfo.maxExperience = Number(maxExperience);
  if (qualification) additionalInfo.qualification = qualification;

  const product: Record<string, unknown> = {
    title: title.trim(),
    description: description || "",
    referralAmount: Number(referralAmount) || 0,
    additionalInfo: JSON.stringify(additionalInfo),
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
