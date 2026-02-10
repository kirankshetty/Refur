import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import HappenstanceAI from "happenstance-ai";
import { decryptValue } from "../credentials/route";

export const dynamic = "force-dynamic";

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

    const searchDescription = [
      `Find candidates for: ${jobTitle}`,
      org?.name ? `at ${org.name}` : "",
      skills.length > 0 ? `Skills required: ${skills.join(", ")}` : "",
      minExp !== undefined ? `Experience: ${minExp}-${maxExp || minExp} years` : "",
      location ? `Location: ${location}` : "",
      workType ? `Work type: ${workType}` : "",
      qualification ? `Qualification: ${qualification}` : "",
      jobDescription ? `Job description: ${jobDescription.substring(0, 500)}` : "",
    ]
      .filter(Boolean)
      .join(". ");

    const client = new HappenstanceAI({ apiKey });

    const research = await client.research.create({
      description: searchDescription,
    });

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

    if (research && typeof research === "object") {
      const results = (research as any).results || (research as any).candidates || [];
      if (Array.isArray(results)) {
        for (const r of results.slice(0, 10)) {
          candidates.push({
            name: r.name || r.full_name || "Unknown",
            title: r.title || r.headline || r.job_title || "",
            company: r.company || r.organization || r.current_company || "",
            location: r.location || "",
            matchScore: r.match_score || r.score || r.confidence || undefined,
            reason: r.reason || r.match_reason || r.summary || "",
            connectionPath: r.connection_path || r.introduction_path || r.path || "",
            profileUrl: r.profile_url || r.linkedin_url || r.url || "",
          });
        }
      }
    }

    return NextResponse.json({
      candidates,
      query: searchDescription.substring(0, 200),
      source: "happenstance",
      total: candidates.length,
    });
  } catch (err: any) {
    console.error("HappenStance search error:", err);

    if (err?.status === 401 || err?.message?.includes("Unauthorized") || err?.message?.includes("Invalid API")) {
      return NextResponse.json(
        { error: "Invalid HappenStance API key. Please check your key in Settings." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to search your network. Please try again." },
      { status: 500 }
    );
  }
}
