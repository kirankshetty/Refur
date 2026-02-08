import { connectToDatabase } from "./mongodb";
import { ObjectId } from "mongodb";
import crypto from "crypto";

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  const { db } = await connectToDatabase();
  const token = crypto.randomBytes(32).toString("hex");
  const hashedToken = hashToken(token);

  await db.collection("sessions").insertOne({
    token: hashedToken,
    userId: new ObjectId(userId),
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return token;
}

export async function validateSession(
  token: string | undefined
): Promise<string | null> {
  if (!token) return null;

  const { db } = await connectToDatabase();
  const hashedToken = hashToken(token);

  const session = await db.collection("sessions").findOne({
    token: hashedToken,
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  return session.userId.toString();
}

export async function deleteSession(token: string | undefined): Promise<void> {
  if (!token) return;

  const { db } = await connectToDatabase();
  const hashedToken = hashToken(token);
  await db.collection("sessions").deleteOne({ token: hashedToken });
}
