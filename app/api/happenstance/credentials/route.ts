import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const ENC_KEY_SOURCE = "refur-happenstance-creds-encryption-key-v1";

function encryptValue(value: string): string {
  const key = crypto.createHash("sha256").update(ENC_KEY_SOURCE).digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(value, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

export function decryptValue(encrypted: string): string {
  const key = crypto.createHash("sha256").update(ENC_KEY_SOURCE).digest();
  const [ivHex, encData] = encrypted.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export async function POST(req: NextRequest) {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get("session")?.value;
  const userId = await validateSession(sessionToken);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { apiKey } = body;

  if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
    return NextResponse.json(
      { error: "HappenStance API key is required" },
      { status: 400 }
    );
  }

  const { db } = await connectToDatabase();

  await db.collection("users").updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        happenstanceApiKeyEnc: encryptValue(apiKey.trim()),
        updatedAt: new Date(),
      },
    }
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get("session")?.value;
  const userId = await validateSession(sessionToken);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();

  await db.collection("users").updateOne(
    { _id: new ObjectId(userId) },
    {
      $unset: {
        happenstanceApiKeyEnc: "",
      },
      $set: { updatedAt: new Date() },
    }
  );

  return NextResponse.json({ success: true });
}
