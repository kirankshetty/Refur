import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import crypto from "crypto";

export const dynamic = "force-dynamic";

function getBaseUrl(req: NextRequest): string {
  const host = req.headers.get("host") || "";
  const protocol = host.includes("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

export async function GET(req: NextRequest) {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get("session")?.value;
  const userId = await validateSession(sessionToken);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDatabase();

  const user = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { linkedinClientId: 1 } }
  );

  const clientId = user?.linkedinClientId || process.env.LINKEDIN_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "Please enter your LinkedIn Client ID and Client Secret first" },
      { status: 400 }
    );
  }

  const state = crypto.randomBytes(32).toString("hex");

  await db.collection("linkedin_oauth_states").insertOne({
    state,
    userId,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const redirectUri = `${getBaseUrl(req)}/api/auth/linkedin/callback`;
  const scopes = ["openid", "profile", "email"];

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: scopes.join(" "),
  });

  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;

  return NextResponse.json({ authUrl });
}
