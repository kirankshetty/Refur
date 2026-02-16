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

export async function GET() {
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

  const notifications = await db
    .collection("notifications")
    .find({})
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  return NextResponse.json({
    notifications: notifications.map((n) => ({
      _id: n._id.toString(),
      title: n.title || "",
      message: n.message || n.body || "",
      type: n.type || "info",
      userId: n.userId?.toString() || "",
      read: n.read || false,
      createdAt: n.createdAt,
    })),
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
  const { title, message, targetUserId } = body;

  if (!title?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "Title and message are required" }, { status: 400 });
  }

  const { db } = await connectToDatabase();

  const notification: Record<string, unknown> = {
    title: title.trim(),
    message: message.trim(),
    type: "admin",
    read: false,
    createdAt: new Date(),
    createdBy: new ObjectId(userId),
  };

  if (targetUserId && /^[a-f0-9]{24}$/.test(targetUserId)) {
    notification.userId = new ObjectId(targetUserId);
  }

  await db.collection("notifications").insertOne(notification);

  return NextResponse.json({ success: true });
}
