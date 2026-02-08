import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import crypto from "crypto";
import OpenAI from "openai";

export const dynamic = "force-dynamic";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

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

function decryptToken(encrypted: string, secret: string): string {
  const key = crypto.createHash("sha256").update(secret).digest();
  const [ivHex, encData] = encrypted.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

interface LinkedInConnection {
  name: string;
  headline?: string;
  profileUrl?: string;
  id?: string;
}

async function fetchLinkedInConnections(accessToken: string): Promise<LinkedInConnection[] | null> {
  try {
    const res = await fetch(
      "https://api.linkedin.com/v2/connections?q=viewer&projection=(elements(*(to~(id,firstName,lastName,headline,vanityName))),paging)&start=0&count=50",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "LinkedIn-Version": "202402",
        },
      }
    );

    if (!res.ok) {
      console.log("LinkedIn Connections API not available (status " + res.status + ") - using AI search strategy");
      return null;
    }

    const data = await res.json();
    if (!data.elements || !Array.isArray(data.elements)) return null;

    const connections: LinkedInConnection[] = [];
    for (const el of data.elements) {
      const profile = el["to~"];
      if (!profile) continue;
      const firstName =
        profile.firstName?.localized?.[Object.keys(profile.firstName?.localized || {})[0]] ||
        profile.firstName ||
        "";
      const lastName =
        profile.lastName?.localized?.[Object.keys(profile.lastName?.localized || {})[0]] ||
        profile.lastName ||
        "";
      const headline =
        profile.headline?.localized?.[Object.keys(profile.headline?.localized || {})[0]] ||
        profile.headline ||
        "";
      connections.push({
        name: `${firstName} ${lastName}`.trim(),
        headline: typeof headline === "string" ? headline : "",
        profileUrl: profile.vanityName ? `https://www.linkedin.com/in/${profile.vanityName}` : undefined,
        id: profile.id,
      });
    }

    let start = 50;
    const total = data.paging?.total || 0;
    while (start < Math.min(total, 200)) {
      try {
        const nextRes = await fetch(
          `https://api.linkedin.com/v2/connections?q=viewer&projection=(elements(*(to~(id,firstName,lastName,headline,vanityName))),paging)&start=${start}&count=50`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "LinkedIn-Version": "202402",
            },
          }
        );
        if (!nextRes.ok) break;
        const nextData = await nextRes.json();
        if (!nextData.elements) break;
        for (const el of nextData.elements) {
          const profile = el["to~"];
          if (!profile) continue;
          const firstName =
            profile.firstName?.localized?.[Object.keys(profile.firstName?.localized || {})[0]] ||
            profile.firstName ||
            "";
          const lastName =
            profile.lastName?.localized?.[Object.keys(profile.lastName?.localized || {})[0]] ||
            profile.lastName ||
            "";
          const headline =
            profile.headline?.localized?.[Object.keys(profile.headline?.localized || {})[0]] ||
            profile.headline ||
            "";
          connections.push({
            name: `${firstName} ${lastName}`.trim(),
            headline: typeof headline === "string" ? headline : "",
            profileUrl: profile.vanityName ? `https://www.linkedin.com/in/${profile.vanityName}` : undefined,
            id: profile.id,
          });
        }
      } catch {
        break;
      }
      start += 50;
    }

    return connections.length > 0 ? connections : null;
  } catch (err) {
    console.log("LinkedIn Connections API error:", err);
    return null;
  }
}

export async function POST(request: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  const userId = await validateSession(token);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    if (typeof productId !== "string" || productId.length !== 24 || !/^[a-f0-9]{24}$/.test(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(userId) },
      {
        projection: {
          linkedinConnected: 1,
          linkedinAccessToken: 1,
          linkedinTokenExpiresAt: 1,
          linkedinClientSecretEnc: 1,
          linkedinName: 1,
        },
      }
    );

    if (!user?.linkedinConnected) {
      return NextResponse.json(
        { error: "LinkedIn not connected. Please connect your LinkedIn account in Settings." },
        { status: 400 }
      );
    }

    const isExpired = user.linkedinTokenExpiresAt && new Date(user.linkedinTokenExpiresAt) < new Date();
    if (isExpired) {
      return NextResponse.json(
        { error: "LinkedIn connection expired. Please reconnect in Settings." },
        { status: 400 }
      );
    }

    const product = await db.collection("products").findOne({ _id: new ObjectId(productId) });
    if (!product) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    let additionalInfo: Record<string, unknown> = {};
    try {
      additionalInfo = JSON.parse(product.additionalInfo || "{}");
    } catch {}

    const jobTitle = product.title || "";
    const jobDescription = (additionalInfo.jobDescription as string) || product.description || "";
    const skills = Array.isArray(additionalInfo.skills) ? (additionalInfo.skills as string[]) : [];
    const minExp = additionalInfo.minExperience as number | undefined;
    const maxExp = additionalInfo.maxExperience as number | undefined;
    const location = (additionalInfo.location as string) || "";
    const workType = (additionalInfo.workType as string) || "";
    const qualification = (additionalInfo.qualification as string) || "";

    let org = null;
    if (product.organization) {
      org = await db.collection("organizations").findOne({
        _id: new ObjectId(product.organization.toString()),
      });
    }

    const jobSummary = [
      `Title: ${jobTitle}`,
      org?.name ? `Company: ${org.name}` : "",
      skills.length > 0 ? `Skills: ${skills.join(", ")}` : "",
      minExp !== undefined ? `Experience: ${minExp}-${maxExp || minExp} years` : "",
      location ? `Location: ${location}` : "",
      workType ? `Work Type: ${workType}` : "",
      qualification ? `Qualification: ${qualification}` : "",
      jobDescription ? `Description: ${jobDescription.substring(0, 500)}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    let accessToken: string | null = null;
    if (user.linkedinAccessToken) {
      if (user.linkedinClientSecretEnc) {
        try {
          const clientSecret = decryptValue(user.linkedinClientSecretEnc);
          accessToken = decryptToken(user.linkedinAccessToken, clientSecret);
        } catch {
          accessToken = null;
        }
      }
      if (!accessToken && process.env.LINKEDIN_CLIENT_SECRET) {
        try {
          accessToken = decryptToken(user.linkedinAccessToken, process.env.LINKEDIN_CLIENT_SECRET);
        } catch {
          accessToken = null;
        }
      }
    }

    let connections: LinkedInConnection[] | null = null;
    if (accessToken) {
      connections = await fetchLinkedInConnections(accessToken);
    }

    if (connections && connections.length > 0) {
      const connectionsSummary = connections.map((c, idx) => ({
        index: idx,
        name: c.name,
        headline: c.headline || "No headline",
        profileUrl: c.profileUrl || "",
      }));

      const prompt = `You are an AI recruiter assistant for a referral marketplace called Refur.

JOB REQUIREMENTS:
${jobSummary}

LINKEDIN CONNECTIONS (from the user's actual LinkedIn network - ${connections.length} connections shown):
${JSON.stringify(connectionsSummary, null, 2)}

TASK:
1. Analyze the job requirements carefully.
2. From the user's LinkedIn connections, identify up to 10 people who are the best matches for this job based on their name, headline (which typically shows current role, skills, company).
3. For each recommended connection, provide:
   - A match score (1-5 stars based on how well they match)
   - A clear reason explaining why they're a good fit
4. Sort recommendations by match quality (best matches first).

RESPOND IN THIS EXACT JSON FORMAT (no markdown, no code blocks):
{
  "candidates": [
    {
      "index": 0,
      "matchScore": 5,
      "reason": "Senior React Developer at Google with 5+ years experience - directly matches the required skills and seniority"
    }
  ],
  "summary": "Found X strong matches in your network for this role. Top candidates have relevant experience in...",
  "searchStrategies": [
    {
      "label": "Search by key skills",
      "keywords": "react developer senior frontend"
    }
  ]
}

Focus on quality matches. Only include connections who seem genuinely relevant based on their headline. If a headline says "No headline" or is generic, give it a lower priority unless the name suggests expertise.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2048,
        temperature: 0.3,
      });

      const responseText = completion.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = { candidates: [], summary: "", searchStrategies: [] };
      }

      const candidates = (parsed.candidates || [])
        .filter((c: { index: number }) => c.index >= 0 && c.index < connections!.length)
        .map((c: { index: number; matchScore: number; reason: string }) => {
          const conn = connections![c.index];
          return {
            name: conn.name,
            headline: conn.headline || "",
            profileUrl: conn.profileUrl || "",
            matchScore: Math.min(5, Math.max(1, c.matchScore || 3)),
            reason: c.reason,
          };
        });

      const networkSearchUrls = generateNetworkSearchUrls(jobTitle, skills, location);

      return NextResponse.json({
        source: "connections",
        candidates,
        totalConnections: connections.length,
        summary: parsed.summary || `Analyzed ${connections.length} connections from your LinkedIn network.`,
        networkSearchUrls,
      });
    }

    const prompt = `You are an AI recruiter assistant for Refur, a referral marketplace.

JOB REQUIREMENTS:
${jobSummary}

The user "${user.linkedinName || "User"}" has connected their LinkedIn account. We need to help them find candidates from their LinkedIn network.

TASK:
Generate 4-5 targeted LinkedIn search strategies that will help the user find matching candidates within their 1st-degree connections. Each strategy should target a different angle (skills, job titles, industries, companies, etc.)

For each strategy, provide:
1. A descriptive label
2. Specific search keywords optimized for LinkedIn's search
3. A brief explanation of why this search would find good candidates

RESPOND IN THIS EXACT JSON FORMAT (no markdown, no code blocks):
{
  "strategies": [
    {
      "label": "By Role & Skills",
      "keywords": "senior react developer frontend javascript",
      "description": "Find connections currently working as frontend developers with React expertise"
    }
  ],
  "summary": "Here are targeted search strategies to find matching candidates in your LinkedIn network for this role.",
  "idealProfile": "A brief description of the ideal candidate profile for this job"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1024,
      temperature: 0.3,
    });

    const responseText = completion.choices[0]?.message?.content || "{}";
    let parsed;
    try {
      const cleaned = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { strategies: [], summary: "", idealProfile: "" };
    }

    const strategies = (parsed.strategies || []).map(
      (s: { label: string; keywords: string; description: string }) => ({
        label: s.label,
        keywords: s.keywords,
        description: s.description,
        url: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(s.keywords)}&network=%5B%22F%22%5D`,
      })
    );

    const networkSearchUrls = generateNetworkSearchUrls(jobTitle, skills, location);

    return NextResponse.json({
      source: "search_strategies",
      candidates: [],
      totalConnections: 0,
      summary: parsed.summary || "Use these targeted searches to find matching candidates in your LinkedIn network.",
      idealProfile: parsed.idealProfile || "",
      strategies,
      networkSearchUrls,
    });
  } catch (err) {
    console.error("Error in linkedin network-candidates:", err);
    return NextResponse.json(
      { error: "Failed to search LinkedIn network" },
      { status: 500 }
    );
  }
}

function generateNetworkSearchUrls(jobTitle: string, skills: string[], location: string) {
  const urls: { label: string; url: string }[] = [];

  if (jobTitle) {
    urls.push({
      label: `"${jobTitle}" in my network`,
      url: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(jobTitle)}&network=%5B%22F%22%5D`,
    });
  }

  if (skills.length > 0) {
    const topSkills = skills.slice(0, 3).join(" ");
    urls.push({
      label: `Skills: ${skills.slice(0, 3).join(", ")}`,
      url: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(topSkills)}&network=%5B%22F%22%5D`,
    });
  }

  if (jobTitle && location) {
    urls.push({
      label: `"${jobTitle}" in ${location}`,
      url: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(jobTitle + " " + location)}&network=%5B%22F%22%5D`,
    });
  }

  return urls;
}
