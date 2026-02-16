import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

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

  const smtpConfig = {
    host: process.env.SMTP_HOST || "",
    port: process.env.SMTP_PORT || "",
    user: process.env.SMTP_USER || "",
    hasPassword: !!process.env.SMTP_PASSWORD,
  };

  const { db } = await connectToDatabase();
  const admin = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { name: 1, email: 1, phone: 1, role: 1, hasPassword: 1 } }
  );

  return NextResponse.json({
    smtp: smtpConfig,
    admin: {
      name: admin?.name || "",
      email: admin?.email || "",
      phone: admin?.phone || "",
      role: admin?.role || "",
      hasPassword: !!admin?.hasPassword,
    },
  });
}

export async function PUT(request: NextRequest) {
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
  const { action } = body;

  const { db } = await connectToDatabase();

  if (action === "update_password") {
    const { currentPassword, newPassword } = body;

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const admin = await db.collection("users").findOne(
      { _id: new ObjectId(userId) },
      { projection: { passwordHash: 1, hasPassword: 1 } }
    );

    if (admin?.hasPassword && admin?.passwordHash) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Current password is required" }, { status: 400 });
      }
      const match = await bcrypt.compare(currentPassword, admin.passwordHash);
      if (!match) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
    }

    const newHash = await bcrypt.hash(newPassword, 12);

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          passwordHash: newHash,
          hasPassword: true,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({ success: true, message: "Password updated successfully" });
  }

  if (action === "update_profile") {
    const { name, email, phone } = body;
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (name?.trim()) updates.name = name.trim();
    if (email?.trim()) updates.email = email.trim().toLowerCase();
    if (phone?.trim()) updates.phone = phone.trim();

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: updates }
    );

    return NextResponse.json({ success: true, message: "Profile updated successfully" });
  }

  if (action === "test_smtp") {
    const nodemailer = require("nodemailer");
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || "587");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;

    if (!host || !user || !pass) {
      return NextResponse.json({ error: "SMTP is not fully configured. Missing host, user, or password." }, { status: 400 });
    }

    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: false,
        auth: { user, pass },
      });

      await transporter.verify();

      await transporter.sendMail({
        from: `"Refur" <${user}>`,
        to: user,
        subject: "Refur SMTP Test - Configuration Verified",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #4666FF;">SMTP Configuration Test</h2>
            <p>This is a test email from the Refur Admin Panel.</p>
            <p style="color: #10b981; font-weight: bold;">Your SMTP configuration is working correctly!</p>
            <p style="color: #666; font-size: 14px;">Host: ${host}<br/>Port: ${port}<br/>User: ${user}</p>
            <p style="color: #999; font-size: 12px;">Sent at: ${new Date().toLocaleString("en-IN")}</p>
          </div>
        `,
      });

      return NextResponse.json({ success: true, message: "Test email sent successfully to " + user });
    } catch (err: any) {
      return NextResponse.json({
        error: "SMTP connection failed: " + (err.message || "Unknown error"),
      }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
