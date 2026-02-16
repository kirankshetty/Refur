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
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const total = await db.collection("users").countDocuments(filter);
  const users = await db
    .collection("users")
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .project({
      name: 1,
      email: 1,
      phone: 1,
      role: 1,
      applicableRoles: 1,
      linkedinProfile: 1,
      status: 1,
      allowNotifications: 1,
      createdAt: 1,
    })
    .toArray();

  return NextResponse.json({
    users: users.map((u) => ({ ...u, _id: u._id.toString() })),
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
    name,
    email,
    phone,
    role,
    linkedinProfile,
    allowNotifications,
    status,
  } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  if (!email?.trim()) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  if (!phone?.trim()) {
    return NextResponse.json({ error: "Mobile number is required" }, { status: 400 });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  const phoneClean = phone.trim().replace(/\s+/g, "");
  if (!/^\+?\d{7,15}$/.test(phoneClean)) {
    return NextResponse.json({ error: "Invalid mobile number" }, { status: 400 });
  }

  if (!role || !["referrer", "sponsor"].includes(role)) {
    return NextResponse.json({ error: "User type must be either Referrer or Sponsor" }, { status: 400 });
  }

  const { db } = await connectToDatabase();

  const existing = await db.collection("users").findOne({
    $or: [{ email: email.trim().toLowerCase() }, { phone: phoneClean }],
  });

  if (existing) {
    return NextResponse.json({ error: "A user with this email or mobile number already exists" }, { status: 409 });
  }

  const applicableRoles = [role.toUpperCase()];

  const newUser: Record<string, unknown> = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phoneClean,
    role,
    applicableRoles,
    selectedCategories: [],
    allowNotifications: allowNotifications !== false,
    status: status || "active",
    isLocked: false,
    wrongAttempts: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    __v: 0,
  };

  if (linkedinProfile?.trim()) {
    newUser.linkedinProfile = linkedinProfile.trim();
  }

  const result = await db.collection("users").insertOne(newUser);

  return NextResponse.json({
    success: true,
    user: {
      _id: result.insertedId.toString(),
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      applicableRoles: newUser.applicableRoles,
      linkedinProfile: newUser.linkedinProfile || "",
      status: newUser.status,
      allowNotifications: newUser.allowNotifications,
    },
  });
}
