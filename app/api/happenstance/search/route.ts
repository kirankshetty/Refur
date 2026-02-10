import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import HappenstanceAI from "happenstance-ai";
import { decryptValue } from "../credentials/route";

export const dynamic = "force-dynamic";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
      { projection: { happenstanceApiKeyEnc: 1 } }
    );

    if (!user?.happenstanceApiKeyEnc) {
      return NextResponse.json(
        { error: "HappenStance not configured. Please add your API key in Settings." },
        { status: 400 }
      );
    }

    let apiKey: string;
    try {
      apiKey = decryptValue(user.happenstanceApiKeyEnc);
    } catch {
      return NextResponse.json(
        { error: "Failed to decrypt HappenStance API key. Please re-enter your key in Settings." },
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

    const personDescription = [
      `A professional who would be a great fit for: ${jobTitle}`,
      org?.name ? `at ${org.name}` : "",
      skills.length > 0 ? `with expertise in ${skills.join(", ")}` : "",
      minExp !== undefined ? `${minExp}-${maxExp || minExp} years of experience` : "",
      location ? `based in or near ${location}` : "",
      workType ? `${workType} role` : "",
      qualification ? `with ${qualification}` : "",
      jobDescription ? `Role involves: ${jobDescription.substring(0, 300)}` : "",
    ]
      .filter(Boolean)
      .join(". ");

    const client = new HappenstanceAI({ apiKey, timeout: 55000 });

    const research = await client.research.create({
      description: personDescription,
    });

    if (!research?.id) {
      return NextResponse.json({
        candidates: [],
        query: personDescription.substring(0, 200),
        source: "happenstance",
        total: 0,
        message: "Research request submitted but no ID returned.",
      });
    }

    const maxAttempts = 10;
    const pollInterval = 3000;
    let result = null;

    for (let i = 0; i < maxAttempts; i++) {
      await sleep(pollInterval);

      try {
        const status = await client.research.retrieve(research.id);

        if (status.status === "COMPLETED") {
          result = status;
          break;
        }

        if (status.status === "FAILED" || status.status === "FAILED_AMBIGUOUS") {
          return NextResponse.json({
            candidates: [],
            query: personDescription.substring(0, 200),
            source: "happenstance",
            total: 0,
            message: status.status === "FAILED_AMBIGUOUS"
              ? "The search was too broad. Try a more specific job description."
              : "Research could not be completed. Please try again.",
          });
        }
      } catch {
        continue;
      }
    }

    if (!result) {
      return NextResponse.json({
        candidates: [],
        query: personDescription.substring(0, 200),
        source: "happenstance",
        total: 0,
        researchId: research.id,
        message: "Research is still processing. Results may take a moment.",
      });
    }

    const candidates: Array<{
      name: string;
      title?: string;
      company?: string;
      location?: string;
      matchScore?: number;
      reason?: string;
      connectionPath?: string;
      profileUrl?: string;
    }> = [];

    const profile = result.profile;
    if (profile) {
      const meta = profile.person_metadata;
      const name = meta?.full_name || result.query || "Candidate";
      const currentJob = profile.employment?.find((e) => !e.end_date);
      const latestJob = profile.employment?.[0];
      const job = currentJob || latestJob;

      const urls: string[] = [];
      if (profile.summary?.urls) urls.push(...profile.summary.urls);
      if (meta?.profile_urls) urls.push(...meta.profile_urls);
      const linkedinUrl = urls.find((u) => u.includes("linkedin.com")) || "";
      const profileUrl = linkedinUrl || urls[0] || "";

      const locationStr = meta?.current_locations?.[0]?.location || "";

      const summaryText = profile.summary?.text || "";
      const skillsList = profile.employment
        ?.slice(0, 3)
        .map((e) => `${e.company_name || ""} (${e.job_title || ""})`)
        .filter((s) => s !== " ()")
        .join(", ");

      candidates.push({
        name,
        title: job?.job_title || "",
        company: job?.company_name || "",
        location: locationStr,
        matchScore: 0.85,
        reason: summaryText.substring(0, 200) || (skillsList ? `Experience at: ${skillsList}` : "Profile researched via AI"),
        connectionPath: "Researched profile",
        profileUrl,
      });
    }

    return NextResponse.json({
      candidates,
      query: personDescription.substring(0, 200),
      source: "happenstance",
      total: candidates.length,
    });
  } catch (err: any) {
    console.error("HappenStance search error:", err);

    if (err?.status === 401 || err?.message?.includes("Unauthorized") || err?.message?.includes("Invalid API") || err?.message?.includes("Authentication")) {
      return NextResponse.json(
        { error: "Invalid HappenStance API key. Please check your key in Settings." },
        { status: 400 }
      );
    }

    if (err?.status === 402) {
      return NextResponse.json(
        { error: "Insufficient HappenStance credits. Please top up your account at happenstance.ai." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to search. Please try again." },
      { status: 500 }
    );
  }
}
