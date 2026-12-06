import { NextResponse } from "next/server";
import { DIRECTOR_EMAIL } from "@/lib/contactExtractor";
import { runJarvisDailyProspecting } from "@/lib/jarvisSdrAgent";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const reqUrl = new URL(req.url);
  const fromAdmin = reqUrl.searchParams.get("fromAdmin") === "1";

  if (secret && !fromAdmin) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const dayParam = reqUrl.searchParams.get("day");
  const dayOverride = dayParam !== null && /^\d+$/.test(dayParam) ? Number(dayParam) : undefined;

  const run = await runJarvisDailyProspecting({ dayOverride, maxProspects: 10 });

  const leads = run.prospects.map((p) => ({
    id: p.id,
    companyName: p.companyName,
    sourceUrl: p.url,
    sourceNetwork: "Web" as const,
    solutionSlug: p.sector.toLowerCase().includes("santé") || p.sector.toLowerCase().includes("clinique") || p.sector.toLowerCase().includes("ipm")
      ? "carte-sante-ipm-cmu"
      : p.sector.toLowerCase().includes("école") || p.sector.toLowerCase().includes("institut")
        ? "carte-scolaire-cmu"
        : "logiciels-metiers-saas",
    solutionName: p.recommendedOffer,
    region: p.city,
    score: p.icpScore,
    snippet: p.snippet,
    contactEmail: p.contactEmail,
    contactWhatsapp: p.contactWhatsapp,
    phoneDisplay: p.phoneDisplay,
    emailSubject: p.emailSubject,
    emailBody: p.emailBody,
    whatsappPitch: p.whatsappMessage,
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
