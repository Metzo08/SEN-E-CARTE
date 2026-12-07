// Utilitaire d'extraction et de vérification anti-bounce des coordonnées réelles
// (email vérifié DNS MX & WhatsApp / téléphone) des structures détectées au Sénégal & UEMOA.

import { verifyEmailDeliverability } from "@/lib/emailVerifier";
import {
  DIRECTOR_EMAIL,
  DIRECTOR_WHATSAPP,
  isDirectorEmail,
  isDirectorWhatsapp,
} from "@/lib/directorContacts";

export {
  DIRECTOR_EMAIL,
  DIRECTOR_WHATSAPP,
  isDirectorEmail,
  isDirectorWhatsapp,
};

export interface ExtractedContacts {
  email: string; // Uniquement un email dont le domaine a un enregistrement MX actif (sinon "")
  emailVerifiedMx: boolean;
  emailVerificationReason: string;
  rejectedEmail?: string; // Premier email trouvé sur le site mais rejeté (ex: NXDOMAIN / domaine expiré)
  rejectedReason?: string;
  whatsapp: string; // format international chiffres uniquement (ex: 221771234567)
  phoneDisplay: string; // format lisible (ex: +221 77 123 45 67)
}

const BLOCKED_EMAIL_DOMAINS = [
  "example.com",
  "example.org",
  "domain.com",
  "yourdomain.com",
  "sentry.io",
  "wixpress.com",
  "wix.com",
  "wordpress.org",
  "wordpress.com",
  "squarespace.com",
  "shopify.com",
  "resend.dev",
  "resend.com",
  "w3.org",
  "schema.org",
  "cloudflare.com",
  "googleapis.com",
  "gstatic.com",
  "facebook.com",
  "twitter.com",
  "linkedin.com",
  "instagram.com",
  "youtube.com",
  "senecarte.com",
  // Annuaires & portails génériques (ne pas récupérer l'email de l'annuaire)
  "goafricaonline.com",
  "pagesjaunesdusenegal.com",
  "expat-dakar.com",
  "au-senegal.com",
  "senegalservices.sn",
  "dakaractu.com",
  "seneweb.com",
  "allafrica.com",
  "senegalpme.sn",
  "fournisseursdeservices.com",
  "ovh.net",
  "ovh.com",
  "o2switch.net",
  "hostinger.com",
];

const BLOCKED_EMAIL_PREFIXES = [
  "noreply",
  "no-reply",
  "donotreply",
  "do-not-reply",
  "mailer-daemon",
  "postmaster",
  "privacy",
  "abuse",
  "webmaster",
  "hostmaster",
  "root",
  "admin-wordpress",
  "support-wix",
];

export function normalizeSenegalPhone(raw: string): {
  digits: string;
  display: string;
} | null {
  const digits = raw.replace(/[^0-9]/g, "");
  let normalized = "";

  if (digits.startsWith("00221") && digits.length === 14) {
    normalized = digits.slice(2);
  } else if (digits.startsWith("221") && digits.length === 12) {
    normalized = digits;
  } else if (
    digits.length === 9 &&
    /^(77|78|76|70|75|33)/.test(digits)
  ) {
    normalized = `221${digits}`;
  } else {
    return null;
  }

  if (isDirectorWhatsapp(normalized)) return null;

  const local = normalized.slice(3); // 9 chiffres
  const display = `+221 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  return { digits: normalized, display };
}

/** Décode les emails protégés par Cloudflare (data-cfemail="...") */
function decodeCloudflareEmails(html: string): string[] {
  const decoded: string[] = [];
  const matches = html.matchAll(/data-cfemail=["']([0-9a-fA-F]{4,})["']/gi);
  for (const m of matches) {
    try {
      const hex = m[1];
      const key = parseInt(hex.slice(0, 2), 16);
      let out = "";
      for (let i = 2; i < hex.length; i += 2) {
        out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
      }
      if (out.includes("@")) decoded.push(out.trim().toLowerCase());
    } catch {
      // ignorer
    }
  }
  return decoded;
}

/** Nettoie le HTML pour éviter les faux positifs collés aux balises ou scripts */
function sanitizeHtmlForTextExtraction(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/&#64;|&#x40;|%40/gi, "@")
    .replace(/&#46;|&#x2e;/gi, ".")
    .replace(/\s*\[at\]\s*|\s*\(at\)\s*/gi, "@")
    .replace(/\s*\[dot\]\s*|\s*\(dot\)\s*/gi, ".")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ");
}

function filterAndRankEmails(rawEmails: string[], preferredDomain?: string): string[] {
  const seen = new Set<string>();
  const valid: string[] = [];

  for (const candidate of rawEmails) {
    const clean = candidate
      .trim()
      .toLowerCase()
      .replace(/^mailto:/i, "")
      .split("?")[0]
      .replace(/^[.,;:<>()[\]"']+|[.,;:<>()[\]"']+$/g, "");

    if (!clean || seen.has(clean)) continue;
    if (isDirectorEmail(clean)) continue;

    const parts = clean.split("@");
    if (parts.length !== 2) continue;
    const [localPart, domain] = parts;
    if (!localPart || !domain || localPart.length > 64 || domain.length > 253) continue;
    if (!domain.includes(".")) continue;
    if (/\.(png|jpg|jpeg|gif|svg|webp|css|js|ico|woff|woff2|ttf|eot|pdf|mp4|zip)$/i.test(domain)) {
      continue;
    }
    if (BLOCKED_EMAIL_DOMAINS.some((b) => domain === b || domain.endsWith(`.${b}`))) {
      continue;
    }
    if (BLOCKED_EMAIL_PREFIXES.some((p) => localPart === p || localPart.startsWith(`${p}.`) || localPart.startsWith(`${p}-`))) {
      continue;
    }

    seen.add(clean);
    valid.push(clean);
  }

  // Classer : 1) même domaine que le site officiel, 2) adresses pro (contact@, info@, secretariat@, direction@), 3) autres
  const rootDomain = preferredDomain?.replace(/^www\./i, "").toLowerCase() || "";
  return valid.sort((a, b) => {
    const score = (em: string) => {
      const [loc, dom] = em.split("@");
      let s = 0;
      if (rootDomain && (dom === rootDomain || dom.endsWith(`.${rootDomain}`))) s += 50;
      if (/^(contact|info|secretariat|cabinet|direction|accueil|commercial|etude|bonjour)/.test(loc)) s += 15;
      if (dom === "gmail.com" || dom === "orange.sn" || dom === "yahoo.fr" || dom === "outlook.com") s += 5;
      return s;
    };
    return score(b) - score(a);
  });
}

export function extractEmailCandidatesFromText(
  text: string,
  preferredDomain?: string
): string[] {
  if (!text) return [];
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
  const rawEmails = text.match(emailRegex) || [];
  return filterAndRankEmails(rawEmails, preferredDomain);
}

export function extractContactsFromText(
  text: string,
  preferredDomain?: string
): { email: string; emailCandidates: string[]; whatsapp: string; phoneDisplay: string } {
  let whatsapp = "";
  let phoneDisplay = "";

  if (!text) {
    return { email: "", emailCandidates: [], whatsapp, phoneDisplay };
  }

  const emailCandidates = extractEmailCandidatesFromText(text, preferredDomain);
  const email = emailCandidates[0] || "";

  // 2. Extraction prioritaire de liens wa.me/ ou api.whatsapp.com
  const waLinkMatch = text.match(/(?:wa\.me\/|whatsapp\.com\/send\?phone=)\+?([0-9]{9,15})/i);
  if (waLinkMatch) {
    const norm = normalizeSenegalPhone(waLinkMatch[1]);
    if (norm) {
      whatsapp = norm.digits;
      phoneDisplay = norm.display;
    }
  }

  // 3. Extraction des numéros sénégalais (+221 77/78/76/70/75/33 ...)
  if (!whatsapp) {
    const phoneRegex =
      /(?:\+221|00221|\(\+221\))[\s.\-()]*[37][0-9](?:[\s.\-]*[0-9]){7}\b|\b(?:77|78|76|70|75|33)[\s.\-]?[0-9]{3}[\s.\-]?[0-9]{2}[\s.\-]?[0-9]{2}\b/g;
    const phoneMatches = text.match(phoneRegex) || [];
    const normalizedPhones = phoneMatches
      .map((m) => normalizeSenegalPhone(m))
      .filter((x): x is { digits: string; display: string } => Boolean(x));

    const mobile = normalizedPhones.find((p) => /^2217/.test(p.digits));
    const chosen = mobile || normalizedPhones[0];
    if (chosen) {
      whatsapp = chosen.digits;
      phoneDisplay = chosen.display;
    }
  }

  return { email, emailCandidates, whatsapp, phoneDisplay };
}

/**
 * Sélectionne le premier email RÉELLEMENT DÉLIVRABLE (DNS MX vérifié) parmi une liste de candidats.
 * Si tous échouent, renvoie email="" + rejectedEmail pour transparence anti-bounce.
 */
async function pickFirstVerifiedEmail(candidates: string[]): Promise<{
  email: string;
  emailVerifiedMx: boolean;
  emailVerificationReason: string;
  rejectedEmail?: string;
  rejectedReason?: string;
}> {
  if (candidates.length === 0) {
    return {
      email: "",
      emailVerifiedMx: false,
      emailVerificationReason: "Aucune adresse email publique détectée.",
    };
  }

  let firstRejectedEmail = "";
  let firstRejectedReason = "";

  // Tester au maximum les 5 meilleurs candidats pour rester rapide
  for (const cand of candidates.slice(0, 5)) {
    const check = await verifyEmailDeliverability(cand);
    if (check.validSyntax && check.hasMx) {
      return {
        email: check.email,
        emailVerifiedMx: true,
        emailVerificationReason: check.reason,
        rejectedEmail: firstRejectedEmail || undefined,
        rejectedReason: firstRejectedReason || undefined,
      };
    }
    if (!firstRejectedEmail) {
      firstRejectedEmail = cand;
      firstRejectedReason = check.reason;
    }
  }

  return {
    email: "",
    emailVerifiedMx: false,
    emailVerificationReason: firstRejectedReason || "Aucun domaine email actif (MX introuvable).",
    rejectedEmail: firstRejectedEmail || undefined,
    rejectedReason: firstRejectedReason || undefined,
  };
}

export async function extractContactsFromUrlAndSnippet(
  url: string,
  snippet: string
): Promise<ExtractedContacts> {
  let preferredDomain = "";
  try {
    if (url && url.startsWith("http")) {
      preferredDomain = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    }
  } catch {
    // ignore
  }

  const fromSnippet = extractContactsFromText(snippet, preferredDomain);
  const allCandidates: string[] = [...fromSnippet.emailCandidates];
  let finalWhatsapp = fromSnippet.whatsapp;
  let finalPhoneDisplay = fromSnippet.phoneDisplay;

  const canScrape =
    Boolean(url) &&
    url.startsWith("http") &&
    !/\.pdf(\?|$)/i.test(url) &&
    !/(linkedin\.com|facebook\.com|instagram\.com|x\.com|twitter\.com|youtube\.com|allafrica\.com)/i.test(
      url
    );

  if (canScrape) {
    const fetchPageContacts = async (targetUrl: string, timeoutMs: number) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(targetUrl, {
          signal: controller.signal,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (compatible; SenECarteJarvisSDR/3.0; +https://www.senecarte.com)",
            Accept: "text/html,application/xhtml+xml",
          },
          cache: "no-store",
        });
        clearTimeout(timer);
        if (!res.ok) return null;
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("text/html")) return null;
        const html = (await res.text()).slice(0, 180000);

        const mailtoMatches = Array.from(
          html.matchAll(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12})/gi)
        ).map((m) => m[1]);
        const cfEmails = decodeCloudflareEmails(html);
        const cleanText = sanitizeHtmlForTextExtraction(html);
        const parsed = extractContactsFromText(
          `${mailtoMatches.join(" ")}\n${cfEmails.join(" ")}\n${cleanText}`,
          preferredDomain
        );
        return { parsed, html };
      } catch {
        clearTimeout(timer);
        return null;
      }
    };

    const mainRes = await fetchPageContacts(url, 3400);
    if (mainRes) {
      allCandidates.push(...mainRes.parsed.emailCandidates);
      if (!finalWhatsapp && mainRes.parsed.whatsapp) {
        finalWhatsapp = mainRes.parsed.whatsapp;
        finalPhoneDisplay = mainRes.parsed.phoneDisplay;
      }
    }

    // Explorer aussi /contact ou /nous-contacter si aucun email encore trouvé ou pas de WhatsApp
    const uniqueSoFar = filterAndRankEmails(allCandidates, preferredDomain);
    if (uniqueSoFar.length === 0 || !finalWhatsapp) {
      try {
        const origin = new URL(url).origin;
        const contactPaths = [
          `${origin}/contact`,
          `${origin}/contact/`,
          `${origin}/nous-contacter`,
          `${origin}/contactez-nous`,
        ];
        for (const cUrl of contactPaths) {
          if (cUrl === url) continue;
          const subRes = await fetchPageContacts(cUrl, 2200);
          if (!subRes) continue;
          allCandidates.push(...subRes.parsed.emailCandidates);
          if (!finalWhatsapp && subRes.parsed.whatsapp) {
            finalWhatsapp = subRes.parsed.whatsapp;
            finalPhoneDisplay = subRes.parsed.phoneDisplay;
          }
          if (subRes.parsed.emailCandidates.length > 0 && finalWhatsapp) break;
        }
      } catch {
        // ignore invalid origin
      }
    }
  }

  const rankedCandidates = filterAndRankEmails(allCandidates, preferredDomain);
  const verified = await pickFirstVerifiedEmail(rankedCandidates);

  return {
    email: verified.email,
    emailVerifiedMx: verified.emailVerifiedMx,
    emailVerificationReason: verified.emailVerificationReason,
    rejectedEmail: verified.rejectedEmail,
    rejectedReason: verified.rejectedReason,
    whatsapp: finalWhatsapp,
    phoneDisplay: finalPhoneDisplay,
  };
}
