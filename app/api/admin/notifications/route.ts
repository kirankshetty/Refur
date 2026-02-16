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
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = 30;
  const skip = (page - 1) * limit;

  const adminFilter = { broadcastId: { $exists: false } };

  const total = await db.collection("notifications").countDocuments(adminFilter);

  const notifications = await db
    .collection("notifications")
    .find(adminFilter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  const enriched = await Promise.all(
    notifications.map(async (n) => {
      let recipientName = "";
      if (n.userId) {
        const u = await db.collection("users").findOne(
          { _id: n.userId },
          { projection: { name: 1, email: 1 } }
        );
        recipientName = u ? (u.name || u.email || "Unknown") : "Deleted User";
      }
      let senderName = "System";
      if (n.createdBy) {
        const s = await db.collection("users").findOne(
          { _id: n.createdBy },
          { projection: { name: 1 } }
        );
        senderName = s?.name || "Admin";
      }
      return {
        _id: n._id.toString(),
        title: n.title || "",
        message: n.message || n.body || "",
        type: n.type || "info",
        category: n.category || "general",
        audience: n.audience || (n.userId ? "individual" : "broadcast"),
        recipientCount: n.recipientCount || (n.userId ? 1 : 0),
        recipientName,
        senderName,
        read: n.read || false,
        createdAt: n.createdAt,
      };
    })
  );

  return NextResponse.json({
    notifications: enriched,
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
  const { title, message, category, audience, targetUserId } = body;

  if (!title?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "Title and message are required" }, { status: 400 });
  }

  const { db } = await connectToDatabase();
  const now = new Date();
  const adminOid = new ObjectId(userId);
  const cat = category || "general";
  const aud = audience || "all";

  if (aud === "individual") {
    if (!targetUserId || !/^[a-f0-9]{24}$/.test(targetUserId)) {
      return NextResponse.json({ error: "A valid user must be selected for individual notifications" }, { status: 400 });
    }
    const targetUser = await db.collection("users").findOne({ _id: new ObjectId(targetUserId) });
    if (!targetUser) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    await db.collection("notifications").insertOne({
      title: title.trim(),
      message: message.trim(),
      type: "admin",
      category: cat,
      audience: "individual",
      userId: new ObjectId(targetUserId),
      recipientCount: 1,
      read: false,
      createdAt: now,
      createdBy: adminOid,
    });

    return NextResponse.json({ success: true, sent: 1 });
  }

  let userFilter: Record<string, unknown> = {};
  if (aud === "referrers") {
    userFilter = { $or: [{ role: "referrer" }, { applicableRoles: "REFERRER" }] };
  } else if (aud === "sponsors") {
    userFilter = { $or: [{ role: "sponsor" }, { applicableRoles: "SPONSOR" }] };
  }

  const users = await db.collection("users")
    .find(userFilter)
    .project({ _id: 1 })
    .toArray();

  if (users.length === 0) {
    return NextResponse.json({ error: "No users match the selected audience" }, { status: 400 });
  }

  const broadcastId = new ObjectId();

  await db.collection("notifications").insertOne({
    _id: broadcastId,
    title: title.trim(),
    message: message.trim(),
    type: "admin",
    category: cat,
    audience: aud,
    isBroadcast: true,
    recipientCount: users.length,
    recipientIds: users.map((u) => u._id),
    read: false,
    createdAt: now,
    createdBy: adminOid,
  });

  const userDocs = users.map((u) => ({
    title: title.trim(),
    message: message.trim(),
    type: "admin",
    category: cat,
    audience: aud,
    broadcastId,
    userId: u._id,
    read: false,
    createdAt: now,
    createdBy: adminOid,
  }));

  await db.collection("notifications").insertMany(userDocs);

  return NextResponse.json({ success: true, sent: users.length });
}
