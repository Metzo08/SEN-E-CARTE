import { NextResponse } from "next/server";
import { DIRECTOR_EMAIL } from "@/lib/contactExtractor";
import { runJarvisDailyProspecting } from "@/lib/jarvisSdrAgent";
import { isSuperAdminRequest } from "@/lib/superAdminAuth";

export const dynamic = "force-dynamic";

function escHtml(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(req: Request) {
  const secret = (process.env.CRON_SECRET || "").trim();
  const reqUrl = new URL(req.url);
  const isAdminSession = isSuperAdminRequest(req);
  if (!isAdminSession) {
    const auth = (req.headers.get("authorization") || "").trim();
    if (!secret || auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }

  const skipEmail = reqUrl.searchParams.get("noEmail") === "1";
  const dayParam = reqUrl.searchParams.get("day");
  const dayOverride = dayParam !== null && /^\d+$/.test(dayParam) ? Number(dayParam) : undefined;

  const toEmail = process.env.PROSPECTION_ALERT_EMAIL || DIRECTOR_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Jarvis Prospection — Sen-E-Carte <onboarding@resend.dev>";

  const run = await runJarvisDailyProspecting({ dayOverride, maxProspects: 8 });
  const { prospects, themeOfTheDay, dayIndex, weekRotationOffset } = run;

  const cardsHtml = prospects
    .map((p) => {
      // Règle ZÉRO BOUNCE : n'afficher un lien mailto: QUE si l'email est MX-vérifié
      const hasValidEmail = Boolean(p.contactEmail && p.emailVerifiedMx);
      const mailtoHref = hasValidEmail
        ? `mailto:${encodeURIComponent(p.contactEmail)}?subject=${encodeURIComponent(
            p.emailSubject
          )}&body=${encodeURIComponent(p.emailBody)}`
        : "";
      const waHref = p.contactWhatsapp
        ? `https://wa.me/${p.contactWhatsapp}?text=${encodeURIComponent(p.whatsappMessage)}`
        : "";

      const actionButtons: string[] = [];
      if (waHref) {
        actionButtons.push(
          `<a href="${waHref}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;border-radius:8px;margin-right:8px;margin-top:6px;">💬 Envoyer WhatsApp (${escHtml(p.phoneDisplay || p.contactWhatsapp)})</a>`
        );
      }
      if (mailtoHref) {
        actionButtons.push(
          `<a href="${mailtoHref}" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;border-radius:8px;margin-right:8px;margin-top:6px;">✉️ Envoyer Email vérifié (${escHtml(p.contactEmail)} · MX ✅)</a>`
        );
      }
      if (!hasValidEmail) {
        actionButtons.push(
          `<a href="${escHtml(p.googleContactSearchUrl)}" style="display:inline-block;background:#f59e0b;color:#0f172a;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;border-radius:8px;margin-right:8px;margin-top:6px;">🔎 Trouver email actif sur Google</a>`
        );
        actionButtons.push(
          `<a href="${escHtml(p.url)}" style="display:inline-block;background:#475569;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;padding:8px 14px;border-radius:8px;margin-top:6px;">🌐 Ouvrir le site</a>`
        );
      }

      const rejectedNotice =
        !hasValidEmail && p.rejectedEmail
          ? `<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:11px;color:#991b1b;">
              🛡️ <strong>Protection anti-bounce activée :</strong> l'adresse <code>${escHtml(p.rejectedEmail)}</code> a été bloquée automatiquement (${escHtml(p.rejectedReason || "domaine sans serveur mail MX")}). Utilisez WhatsApp ou la recherche Google ci-dessus pour obtenir leur email actif.
            </div>`
          : "";

      return `
      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:16px;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <div>
            <span style="display:inline-block;background:#e0f2fe;color:#0369a1;font-size:11px;padding:3px 9px;border-radius:99px;font-weight:700;">${escHtml(p.sector)} · ${escHtml(p.city)}</span>
            <span style="display:inline-block;background:#dcfce7;color:#166534;font-size:11px;padding:3px 9px;border-radius:99px;font-weight:700;margin-left:6px;">Score ICP ${p.icpScore}/100</span>
            ${
              hasValidEmail
                ? `<span style="display:inline-block;background:#ecfdf5;color:#047857;font-size:11px;padding:3px 9px;border-radius:99px;font-weight:700;margin-left:6px;">Email MX ✅</span>`
                : `<span style="display:inline-block;background:#fef3c7;color:#92400e;font-size:11px;padding:3px 9px;border-radius:99px;font-weight:700;margin-left:6px;">Sans email MX vérifié</span>`
            }
          </div>
          <a href="${escHtml(p.url)}" style="font-size:11px;color:#0284c7;">${escHtml(p.domain)}</a>
        </div>

        <h3 style="margin:10px 0 4px;font-size:16px;color:#0f172a;">${escHtml(p.companyName)}</h3>
        <p style="margin:0 0 6px;font-size:12px;color:#0369a1;font-weight:600;">🎯 Analyse Henry AI : ${escHtml(p.accountInsight)}</p>
        <p style="margin:0 0 10px;font-size:12px;color:#475569;">${escHtml(p.snippet)}</p>

        ${rejectedNotice}
        <div style="margin-bottom:12px;">${actionButtons.join("")}</div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px 12px;margin-bottom:10px;">
          <div style="font-size:11px;font-weight:700;color:#166534;margin-bottom:4px;">💬 Message WhatsApp J+0 prêt à envoyer :</div>
          <div style="font-size:12px;color:#14532d;white-space:pre-line;">${escHtml(p.whatsappMessage)}</div>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin-bottom:10px;">
          <div style="font-size:11px;font-weight:700;color:#0369a1;margin-bottom:4px;">✉️ Email J+0 prêt à envoyer — Objet : ${escHtml(p.emailSubject)}</div>
          <div style="font-size:12px;color:#334155;white-space:pre-line;">${escHtml(p.emailBody)}</div>
        </div>

        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;">
          <div style="font-size:11px;font-weight:700;color:#92400e;margin-bottom:4px;">🔁 Séquence de relance automatique (J+3 WhatsApp &amp; J+7 Email) :</div>
          <div style="font-size:11px;color:#78350f;margin-bottom:6px;"><strong>Relance J+3 (WhatsApp) :</strong> ${escHtml(p.followUpDay3Whatsapp)}</div>
          <div style="font-size:11px;color:#78350f;white-space:pre-line;"><strong>Clôture J+7 (Email) :</strong> ${escHtml(p.followUpDay7Email)}</div>
        </div>
      </div>`;
    })
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:860px;margin:0 auto;padding:24px;background:#f1f5f9;">
      <div style="background:#071a30;color:#ffffff;padding:22px 24px;border-radius:16px 16px 0 0;">
        <h2 style="margin:0;font-size:20px;">🤖 Jarvis SDR · Prospection B2B Sen-E-Carte</h2>
        <p style="margin:6px 0 0;font-size:13px;color:#7dd3fc;">
          Campagne rotative Jour #${dayIndex + 1} (Semaine #${weekRotationOffset + 1}) · ${prospects.length} nouvelles structures qualifiées (zéro doublon, zéro concurrent)
        </p>
        <p style="margin:4px 0 0;font-size:11px;color:#cbd5e1;">
          Secteurs du jour : ${escHtml(themeOfTheDay)}
        </p>
      </div>
      <div style="background:#f8fafc;padding:20px;border-radius:0 0 16px 16px;border:1px solid #e2e8f0;">
        ${
          cardsHtml ||
          `<p style="font-size:13px;color:#475569;">Aucune nouvelle structure détectée aujourd'hui (vérifier BRAVE_SEARCH_API_KEY).</p>`
        }
        <p style="margin-top:16px;font-size:12px;color:#64748b;">
          Propulsé par <strong>Jarvis SDR (OpenOutreach / CrewAI pattern)</strong> pour Ahmed TALL (${toEmail}). Cliquez directement sur un bouton WhatsApp ou Email pour envoyer votre message personnalisé en 1 clic.
        </p>
      </div>
    </div>
  `;

  let emailStatus: { sent: boolean; recipient: string; emailId?: string | null; note: string } = {
    sent: false,
    recipient: toEmail,
    note: skipEmail ? "Mode aperçu sans envoi email." : "RESEND_API_KEY manquante.",
  };

  if (resendKey && !skipEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject: `[Jarvis Sen-E-Carte] ${prospects.length} prospects qualifiés prêts à contacter — ${new Date().toLocaleDateString("fr-FR")}`,
          html,
        }),
      });
      if (res.ok) {
        const j = await res.json().catch(() => ({}));
        emailStatus = {
          sent: true,
          recipient: toEmail,
          emailId: j.id || null,
          note: `Rapport Jarvis SDR envoyé avec succès à ${toEmail}.`,
        };
      } else {
        const err = await res.text();
        emailStatus = {
          sent: false,
          recipient: toEmail,
          note: `Erreur Resend (${res.status}) : ${err.slice(0, 180)}`,
        };
      }
    } catch (e) {
      emailStatus = {
        sent: false,
        recipient: toEmail,
        note: e instanceof Error ? e.message : "Erreur réseau Resend.",
      };
    }
  }

  return NextResponse.json({
    ok: true,
    engine: "jarvis-sdr-v2",
    dayIndex,
    weekRotationOffset,
    themeOfTheDay,
    count: prospects.length,
    recipient: toEmail,
    emailStatus,
    prospects,
  });
}
