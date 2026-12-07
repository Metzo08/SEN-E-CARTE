import { NextResponse } from "next/server";
import { DIRECTOR_EMAIL, isDirectorEmail } from "@/lib/contactExtractor";
import { verifyEmailDeliverability } from "@/lib/emailVerifier";
import { isSuperAdminRequest } from "@/lib/superAdminAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isSuperAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Session Super Admin expirée ou non autorisée." },
      { status: 401 }
    );
  }
  try {
    const body = (await req.json()) as { email?: string };
    const email = (body.email || "").trim();

    if (!email) {
      return NextResponse.json(
        { ok: false, error: "Veuillez saisir une adresse email à vérifier." },
        { status: 400 }
      );
    }

    if (isDirectorEmail(email)) {
      return NextResponse.json({
        ok: true,
        validSyntax: true,
        hasMx: false,
        mxRecords: [],
        reason: `${DIRECTOR_EMAIL} est votre email DG (expéditeur), pas celui du prospect.`,
      });
    }

    const result = await verifyEmailDeliverability(email);
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erreur lors de la vérification DNS MX." },
      { status: 500 }
    );
  }
}
