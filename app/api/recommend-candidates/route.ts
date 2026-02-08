import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import OpenAI from "openai";

export const dynamic = "force-dynamic";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function maskEmail(email: string): string {
  if (!email) return "";
  const [local, domain] = email.split("@");
  if (!domain) return email[0] + "***";
  return local[0] + "***@" + domain;
}

function maskPhone(phone: string): string {
  if (!phone || phone.length < 4) return phone ? "***" : "";
  return "***" + phone.slice(-4);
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

    const { db } = await connectToDatabase();
    const { ObjectId } = await import("mongodb");

    if (typeof productId !== "string" || productId.length !== 24 || !/^[a-f0-9]{24}$/.test(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const product = await db.collection("products").findOne({
      _id: new ObjectId(productId),
    });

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

    const users = await db
      .collection("users")
      .find({
        _id: { $ne: new ObjectId(userId) },
        $or: [
          { resumeUrl: { $exists: true, $ne: "" } },
          { linkedinProfile: { $exists: true, $ne: "" } },
          { name: { $exists: true, $ne: "" } },
        ],
      })
      .project({
        _id: 1,
        name: 1,
        email: 1,
        phone: 1,
        linkedinProfile: 1,
        resumeUrl: 1,
        resumeName: 1,
      })
      .limit(100)
      .toArray();

    const userProfiles = users.map((u, idx) => ({
      index: idx,
      id: u._id.toString(),
      name: u.name || "Unknown",
      hasLinkedin: !!u.linkedinProfile,
      hasResume: !!u.resumeUrl,
    }));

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

    const prompt = `You are an AI recruiter assistant for a referral marketplace called Refur.

JOB REQUIREMENTS:
${jobSummary}

REGISTERED USERS ON PLATFORM (candidates you can recommend - only names and profile signals shown for privacy):
${JSON.stringify(userProfiles, null, 2)}

TASK:
1. Analyze the job requirements carefully.
2. From the registered users list, identify up to 5 users who might be good matches based on their available profile information (name patterns, email domains that suggest industry experience, LinkedIn presence, etc.). Even partial signals are useful.
3. For each recommended user, provide a brief reason why they could be a fit.
4. Generate a LinkedIn search URL that a referrer can use to find suitable candidates on LinkedIn. The URL should use LinkedIn's public search with relevant keywords from the job.

RESPOND IN THIS EXACT JSON FORMAT (no markdown, no code blocks):
{
  "recommendations": [
    {
      "index": 0,
      "reason": "Brief reason why this user could be a good fit"
    }
  ],
  "linkedinSearchUrl": "https://www.linkedin.com/search/results/people/?keywords=...",
  "searchTip": "A brief tip on how to use the LinkedIn search to find candidates"
}

If no registered users seem like a good match, return an empty recommendations array but still provide the LinkedIn search URL.`;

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
      parsed = { recommendations: [], linkedinSearchUrl: "", searchTip: "" };
    }

    const recommendations = (parsed.recommendations || [])
      .filter((r: { index: number }) => r.index >= 0 && r.index < userProfiles.length)
      .map((r: { index: number; reason: string }) => {
        const profile = userProfiles[r.index];
        const fullUser = users[r.index];
        return {
          id: profile.id,
          name: profile.name,
          email: maskEmail(fullUser.email || ""),
          phone: maskPhone(fullUser.phone || ""),
          linkedin: fullUser.linkedinProfile ? "Has LinkedIn" : "",
          hasResume: profile.hasResume,
          reason: r.reason,
        };
      });

    const skillsKeywords = skills.slice(0, 5).join(" ");
    const fallbackSearchUrl = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
      `${jobTitle} ${skillsKeywords} ${location}`.trim()
    )}`;

    return NextResponse.json({
      recommendations,
      linkedinSearchUrl: parsed.linkedinSearchUrl || fallbackSearchUrl,
      searchTip: parsed.searchTip || `Search LinkedIn for candidates matching "${jobTitle}" with relevant skills.`,
    });
  } catch (err) {
    console.error("Error in recommend-candidates:", err);
    return NextResponse.json(
      { error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}
