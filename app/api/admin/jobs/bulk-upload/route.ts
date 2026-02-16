import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import * as XLSX from "xlsx";

async function checkAdmin(userId: string) {
  const { db } = await connectToDatabase();
  const user = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { role: 1, applicableRoles: 1 } }
  );
  return user?.applicableRoles?.includes("ADMIN") || user?.role === "admin";
}

function excelDateToJSDate(serial: number): Date | null {
  if (!serial || typeof serial !== "number") return null;
  const utcDays = Math.floor(serial - 25569);
  return new Date(utcDays * 86400 * 1000);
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

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const allowedExts = [".xlsx", ".xls", ".csv"];
    const fileExt = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    if (!allowedExts.includes(fileExt)) {
      return NextResponse.json({ error: "Only Excel (.xlsx, .xls) and CSV files are allowed" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" }) as unknown[][];

    if (rawData.length < 2) {
      return NextResponse.json({ error: "Excel file has no data rows (only header found)" }, { status: 400 });
    }

    const headers = (rawData[0] as string[]).map((h) => String(h).trim().toLowerCase());

    const colMap: Record<string, number> = {};
    const mapping: Record<string, string[]> = {
      sno: ["s. no", "s.no", "sno", "serial", "sr. no", "sr.no"],
      registeredNumber: ["registered number", "registered no", "phone", "mobile", "sponsor phone"],
      title: ["job title", "title", "position", "role"],
      description: ["job description", "description", "jd"],
      tags: ["tags", "tag", "domain", "department"],
      positions: ["no. of positions", "no of positions", "positions", "openings", "number of positions"],
      minExperience: ["experience from", "min experience", "experience min", "min exp", "from experience"],
      maxExperience: ["experience to", "max experience", "experience max", "max exp", "to experience"],
      qualification: ["qualification", "qualifications", "education", "degree"],
      skills: ["skills", "skill", "key skills", "required skills"],
      annualCtc: ["annual ctc", "ctc", "salary", "compensation"],
      location: ["job location", "location", "city"],
      validTill: ["closure date", "valid till", "deadline", "closing date", "end date"],
      workType: ["work type", "worktype", "work mode"],
      jobType: ["requirement type", "job type", "employment type", "type"],
      referralAmount: ["referral amount", "referral fee", "referral"],
      bonusAmount: ["bonus amount", "bonus"],
      bonusCriteria: ["bonus criteria", "bonus condition"],
      currency: ["currency"],
      coolingPeriod: ["referral cooling period (days)", "cooling period", "cooling period (days)"],
      restrictDomains: ["restrict to domains", "domains", "restricted domains"],
      socialPublish: ["can this job be published on social mediums?", "social publish", "social media"],
      category: ["category"],
      numberOfReferrals: ["number of referrals", "max referrals"],
    };

    for (const [key, aliases] of Object.entries(mapping)) {
      for (let i = 0; i < headers.length; i++) {
        if (aliases.includes(headers[i])) {
          colMap[key] = i;
          break;
        }
      }
    }

    if (colMap.title === undefined) {
      return NextResponse.json(
        { error: "Could not find 'Job Title' column in the Excel file. Please ensure the header row matches the template." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const jobs: Record<string, unknown>[] = [];
    const errors: string[] = [];

    for (let i = 1; i < rawData.length; i++) {
      const row = rawData[i] as unknown[];
      const rowTitle = colMap.title !== undefined ? String(row[colMap.title] || "").trim() : "";

      if (!rowTitle) continue;

      const get = (key: string): string => {
        if (colMap[key] === undefined) return "";
        return String(row[colMap[key]] || "").trim();
      };

      const getNum = (key: string): number => {
        const val = get(key);
        const n = Number(val);
        return isNaN(n) ? 0 : n;
      };

      const description = get("description");
      const tags = get("tags");
      const skills = get("skills");
      const location = get("location");
      const workType = get("workType");
      const jobType = get("jobType");
      const qualification = get("qualification");
      const annualCtc = get("annualCtc");
      const minExp = get("minExperience");
      const maxExp = get("maxExperience");

      const additionalInfo: Record<string, unknown> = {};
      if (description) additionalInfo.jobDescription = description;
      if (skills) additionalInfo.skills = skills.split(",").map((s) => s.trim()).filter(Boolean);
      if (location) additionalInfo.location = location;
      if (workType) additionalInfo.workType = workType;
      if (jobType) additionalInfo.jobType = jobType;
      if (qualification) additionalInfo.qualification = qualification;
      if (annualCtc) additionalInfo.annualCtc = annualCtc;
      if (minExp) additionalInfo.minExperience = Number(minExp) || 0;
      if (maxExp) additionalInfo.maxExperience = Number(maxExp) || 0;

      let validTill: Date | null = null;
      const validTillRaw = colMap.validTill !== undefined ? row[colMap.validTill] : "";
      if (typeof validTillRaw === "number") {
        validTill = excelDateToJSDate(validTillRaw);
      } else if (validTillRaw) {
        const d = new Date(String(validTillRaw));
        if (!isNaN(d.getTime())) validTill = d;
      }

      const socialVal = get("socialPublish").toLowerCase();

      const registeredNumber = get("registeredNumber");
      const numberOfReferrals = get("numberOfReferrals");

      const job: Record<string, unknown> = {
        title: rowTitle,
        description: description || "",
        referralAmount: getNum("referralAmount"),
        bonusAmount: getNum("bonusAmount"),
        bonusCriteria: get("bonusCriteria"),
        currency: get("currency") || "INR",
        tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        positions: get("positions") || "",
        validTill,
        coolingPeriod: getNum("coolingPeriod"),
        restrictDomains: get("restrictDomains"),
        socialPublish: socialVal === "yes" || socialVal === "true",
        category: get("category") || "Job",
        additionalInfo: JSON.stringify(additionalInfo),
        status: "active",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: new ObjectId(userId),
      };

      if (registeredNumber) job.registeredNumber = registeredNumber;
      if (numberOfReferrals) job.numberOfReferrals = Number(numberOfReferrals) || 0;

      jobs.push(job);
    }

    if (jobs.length === 0) {
      return NextResponse.json(
        { error: "No valid job rows found in the Excel file" },
        { status: 400 }
      );
    }

    const result = await db.collection("products").insertMany(jobs);

    return NextResponse.json({
      success: true,
      imported: result.insertedCount,
      total: jobs.length,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error("Bulk upload error:", error);
    return NextResponse.json(
      { error: "Failed to process Excel file: " + (error.message || "Unknown error") },
      { status: 500 }
    );
  }
}
