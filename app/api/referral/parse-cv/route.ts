import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function extractEmail(text: string): string {
  const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
  const matches = text.match(emailRegex);
  if (!matches) return "";
  const filtered = matches.filter(
    (e) =>
      !e.toLowerCase().includes("example") &&
      !e.toLowerCase().includes("noreply") &&
      !e.toLowerCase().endsWith(".png") &&
      !e.toLowerCase().endsWith(".jpg")
  );
  return filtered[0] || "";
}

function extractPhone(text: string): string {
  const phonePatterns = [
    /(?:\+91[\s\-]?)?[6-9]\d{4}[\s\-]?\d{5}/g,
    /(?:\+91[\s\-]?)?\d{5}[\s\-]?\d{5}/g,
    /(?:\+\d{1,3}[\s\-]?)?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4}/g,
    /\d{10,13}/g,
  ];

  for (const pattern of phonePatterns) {
    const matches = text.match(pattern);
    if (matches) {
      for (const match of matches) {
        const digits = match.replace(/\D/g, "");
        if (digits.length >= 10 && digits.length <= 13) {
          return match.trim();
        }
      }
    }
  }
  return "";
}

function extractLinkedIn(text: string): string {
  const urlPatterns = [
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9\-_%]+\/?/gi,
    /linkedin\.com\/in\/[a-zA-Z0-9\-_%]+/gi,
  ];

  for (const pattern of urlPatterns) {
    const match = text.match(pattern);
    if (match) {
      let url = match[0].trim().replace(/\/+$/, "");
      if (!url.startsWith("http")) {
        url = "https://" + url;
      }
      return url;
    }
  }

  const lines = text.split("\n").map((l) => l.trim());
  for (const line of lines) {
    if (/linkedin/i.test(line)) {
      const slugMatch = line.match(/[a-zA-Z][\w\-]{5,}[\-]\d+/);
      if (slugMatch) {
        return `https://linkedin.com/in/${slugMatch[0]}`;
      }
    }
    const iconMatch = line.match(/[ð\uf0e1]\s*([a-zA-Z][\w\-]{5,})/);
    if (iconMatch) {
      return `https://linkedin.com/in/${iconMatch[1]}`;
    }
  }

  return "";
}

function extractName(text: string, email: string): string {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const line = lines[i];

    if (
      line.length < 2 ||
      line.length > 60 ||
      /^(resume|curriculum|cv|vitae|profile|summary|objective|contact|address|phone|email|mobile|tel|experience|education|skills)/i.test(
        line
      ) ||
      /@/.test(line) ||
      /linkedin\.com/i.test(line) ||
      /^[+\d\s\-()]{7,}$/.test(line) ||
      /^https?:\/\//i.test(line) ||
      /\d{5,}/.test(line)
    ) {
      continue;
    }

    const cleaned = line.replace(/[|•·—\-:,]/g, " ").trim();
    const words = cleaned.split(/\s+/).filter((w) => w.length > 0);

    if (words.length >= 1 && words.length <= 5) {
      const allAlpha = words.every(
        (w) => /^[a-zA-Z.']+$/.test(w) && w.length <= 20
      );
      if (allAlpha) {
        return words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ");
      }
    }
  }

  if (email) {
    const localPart = email.split("@")[0];
    const nameParts = localPart
      .split(/[._\-+]/)
      .filter((p) => p.length > 1 && !/\d/.test(p));
    if (nameParts.length > 0) {
      return nameParts
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
        .join(" ");
    }
  }

  return "";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    const ext = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (ext !== ".pdf") {
      return NextResponse.json({
        name: "",
        mobile: "",
        email: "",
        linkedin: "",
        message: "CV parsing is only supported for PDF files",
      });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let text = "";
    try {
      const pdfParse = (await import("pdf-parse-new")).default;
      const data = await pdfParse(buffer);
      text = data.text || "";
    } catch {
      return NextResponse.json({
        name: "",
        mobile: "",
        email: "",
        linkedin: "",
        message: "Could not read PDF content",
      });
    }

    if (!text.trim()) {
      return NextResponse.json({
        name: "",
        mobile: "",
        email: "",
        linkedin: "",
        message: "No text found in PDF (may be a scanned document)",
      });
    }

    const email = extractEmail(text);
    const mobile = extractPhone(text);
    const linkedin = extractLinkedIn(text);
    const name = extractName(text, email);

    return NextResponse.json({
      name,
      mobile,
      email,
      linkedin,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to parse CV" },
      { status: 500 }
    );
  }
}
