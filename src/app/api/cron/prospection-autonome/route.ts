import { NextResponse } from "next/server";
import { DIRECTOR_EMAIL } from "@/lib/contactExtractor";
import { runJarvisDailyProspecting } from "@/lib/jarvisSdrAgent";
import { isSuperAdminRequest } from "@/lib/superAdminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = (process.env.CRON_SECRET || "").trim();
  const reqUrl = new URL(req.url);
  const isAdminSession = isSuperAdminRequest(req);

  if (!isAdminSession) {
    const auth = (req.headers.get("authorization") || "").trim();
    if (!secret || auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const dayParam = reqUrl.searchParams.get("day");
  const dayOverride = dayParam !== null && /^\d+$/.test(dayParam) ? Number(dayParam) : undefined;

  const run = await runJarvisDailyProspecting({ dayOverride, maxProspects: 10 });

  const leads = run.prospects.map((p) => ({
    id: p.id,
    companyName: p.companyName,
    sector: p.sector,
    sourceUrl: p.url,
    sourceNetwork: "Web" as const,
    solutionSlug: p.sector.toLowerCase().includes("santé") || p.sector.toLowerCase().includes("clinique") || p.sector.toLowerCase().includes("ipm")
      ? "carte-sante-ipm-cmu"
      : p.sector.toLowerCase().includes("école") || p.sector.toLowerCase().includes("institut")
        ? "carte-scolaire-cmu"
        : "logiciels-metiers-saas",
    solutionName: p.recommendedOffer,
    accountInsight: p.accountInsight,
    region: p.city,
    score: p.icpScore,
    snippet: p.snippet,
    contactEmail: p.contactEmail,
    emailVerifiedMx: p.emailVerifiedMx,
    emailVerificationReason: p.emailVerificationReason,
    rejectedEmail: p.rejectedEmail || "",
    rejectedReason: p.rejectedReason || "",
    googleContactSearchUrl: p.googleContactSearchUrl,
    contactWhatsapp: p.contactWhatsapp,
    phoneDisplay: p.phoneDisplay,
    emailSubject: p.emailSubject,
    emailBody: p.emailBody,
    whatsappPitch: p.whatsappMessage,
    followUpDay3Whatsapp: p.followUpDay3Whatsapp,
    followUpDay7Email: p.followUpDay7Email,
    aiGenerated: p.aiGenerated,
  }));

  return NextResponse.json({
    ok: true,
    mode: "jarvis-sdr-autonome-v2",
    dayIndex: run.dayIndex,
    weekRotationOffset: run.weekRotationOffset,
    themeOfTheDay: run.themeOfTheDay,
    braveSearchActive: Boolean(process.env.BRAVE_SEARCH_API_KEY),
    directorReplyTo: DIRECTOR_EMAIL,
    discoveredCount: leads.length,
    leads,
    executedAt: new Date().toISOString(),
  });
}

export async function POST(req: Request) {
  return GET(req);
}
