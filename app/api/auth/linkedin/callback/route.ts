import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { validateSession } from "@/lib/session";
import { ObjectId } from "mongodb";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const ENC_KEY_SOURCE = "refur-linkedin-creds-encryption-key-v1";

function decryptValue(encrypted: string): string {
  const key = crypto.createHash("sha256").update(ENC_KEY_SOURCE).digest();
  const [ivHex, encData] = encrypted.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

function encryptToken(token: string, secret: string): string {
  const key = crypto.createHash("sha256").update(secret).digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(token, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

function getBaseUrl(req: NextRequest): string {
  const host = req.headers.get("host") || "";
  const protocol = host.includes("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const baseUrl = getBaseUrl(req);

  if (error) {
    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=error&reason=${encodeURIComponent(error)}`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=error&reason=missing_params`
    );
  }

  const sessionToken = req.cookies.get("session")?.value;
  const sessionUserId = await validateSession(sessionToken);

  if (!sessionUserId) {
    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=error&reason=unauthorized`
    );
  }

  const { db } = await connectToDatabase();

  const storedState = await db.collection("linkedin_oauth_states").findOneAndDelete({
    state,
    userId: sessionUserId,
    expiresAt: { $gt: new Date() },
  });

  if (!storedState) {
    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=error&reason=invalid_state`
    );
  }

  const user = await db.collection("users").findOne(
    { _id: new ObjectId(sessionUserId) },
    { projection: { linkedinClientId: 1, linkedinClientSecretEnc: 1 } }
  );

  const clientId = user?.linkedinClientId || process.env.LINKEDIN_CLIENT_ID;
  let clientSecret: string | undefined;

  if (user?.linkedinClientSecretEnc) {
    try {
      clientSecret = decryptValue(user.linkedinClientSecretEnc);
    } catch {
      clientSecret = undefined;
    }
  }
  if (!clientSecret) {
    clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  }

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=error&reason=not_configured`
    );
  }

  const redirectUri = `${baseUrl}/api/auth/linkedin/callback`;

  try {
    const tokenRes = await fetch(
      "https://www.linkedin.com/oauth/v2/accessToken",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
          client_id: clientId,
          client_secret: clientSecret,
        }),
      }
    );

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        `${baseUrl}/dashboard/settings?linkedin=error&reason=token_exchange_failed`
      );
    }

    const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    const profileData = profileRes.ok ? await profileRes.json() : {};

    const encryptedToken = encryptToken(tokenData.access_token, clientSecret);

    await db.collection("users").updateOne(
      { _id: new ObjectId(sessionUserId) },
      {
        $set: {
          linkedinConnected: true,
          linkedinAccessToken: encryptedToken,
          linkedinTokenExpiresAt: new Date(
            Date.now() + (tokenData.expires_in || 5184000) * 1000
          ),
          linkedinSub: profileData.sub || null,
          linkedinName: profileData.name || null,
          linkedinEmail: profileData.email || null,
          linkedinPicture: profileData.picture || null,
          linkedinConnectedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=success`
    );
  } catch (err) {
    console.error("LinkedIn OAuth callback error:", err);
    return NextResponse.redirect(
      `${baseUrl}/dashboard/settings?linkedin=error&reason=server_error`
    );
  }
}
