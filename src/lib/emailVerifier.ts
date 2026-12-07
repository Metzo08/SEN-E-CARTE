import dns from "dns";

export interface EmailVerificationResult {
  email: string;
  validSyntax: boolean;
  hasMx: boolean;
  mxRecords: string[];
  reason: string;
  suggestion?: string;
}

// Fautes de frappe fréquentes sur les fournisseurs grand public au Sénégal / UEMOA
const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmail.sn": "gmail.com",
  "gmail.fr": "gmail.com",
  "gmail.co": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotamil.com": "hotmail.com",
  "yaho.fr": "yahoo.fr",
  "yaho.com": "yahoo.com",
  "yahooo.fr": "yahoo.fr",
  "outlok.com": "outlook.com",
  "oragne.sn": "orange.sn",
  "orang.sn": "orange.sn",
};

// Domaines jetables / temporaires à rejeter en prospection B2B
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "yopmail.com",
  "yopmail.fr",
  "guerrillamail.com",
  "temp-mail.org",
  "10minutemail.com",
  "trashmail.com",
  "sharklasers.com",
]);

const EMAIL_SYNTAX_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Cache mémoire léger (15 min) pour éviter les requêtes DNS redondantes lors d'une chasse
const mxCache = new Map<
  string,
  { hasMx: boolean; mxRecords: string[]; reason: string; expiresAt: number }
>();
const CACHE_TTL_MS = 15 * 60 * 1000;

async function resolveMxViaNodeDns(
  domain: string
): Promise<{ ok: boolean; records: string[]; code?: string }> {
  try {
    const records = await Promise.race([
      dns.promises.resolveMx(domain),
      new Promise<never>((_, rej) =>
        setTimeout(() => rej(Object.assign(new Error("DNS timeout"), { code: "ETIMEOUT" })), 2200)
      ),
    ]);

    // RFC 7505 : un enregistrement MX avec exchange === "" ou "." signifie explicitement "pas d'email"
    const validHosts = (records || [])
      .filter((r) => r && r.exchange && r.exchange.trim() !== "." && r.exchange.trim().length > 1)
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange.toLowerCase().replace(/\.$/, ""));

    return { ok: validHosts.length > 0, records: validHosts };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: string }).code || "")
        : "";
    return { ok: false, records: [], code };
  }
}

async function resolveMxViaDoh(
  domain: string
): Promise<{ ok: boolean; records: string[]; status?: number }> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      {
        signal: ctrl.signal,
        headers: { Accept: "application/dns-json" },
        cache: "no-store",
      }
    );
    clearTimeout(timer);
    if (!res.ok) return { ok: false, records: [] };
    const data = (await res.json()) as {
      Status?: number;
      Answer?: Array<{ type?: number; data?: string }>;
    };

    // Status 3 = NXDOMAIN (domaine inexistant)
    if (data.Status === 3) {
      return { ok: false, records: [], status: 3 };
    }

    const hosts = (data.Answer || [])
      .filter((a) => a.type === 15 && typeof a.data === "string")
      .map((a) => {
        const parts = String(a.data).trim().split(/\s+/);
        return (parts[1] || parts[0] || "").toLowerCase().replace(/\.$/, "");
      })
      .filter((h) => h && h !== ".");

    return { ok: hosts.length > 0, records: hosts, status: data.Status };
  } catch {
    return { ok: false, records: [] };
  }
}

export async function verifyEmailDeliverability(
  rawEmail: string
): Promise<EmailVerificationResult> {
  const email = (rawEmail || "").trim().toLowerCase().replace(/\.+$/, "");

  if (!email || !EMAIL_SYNTAX_REGEX.test(email)) {
    return {
      email,
      validSyntax: false,
      hasMx: false,
      mxRecords: [],
      reason: "Format d'adresse email invalide.",
    };
  }

  const [localPart, domain] = email.split("@");
  if (!localPart || !domain || domain.length > 253) {
    return {
      email,
      validSyntax: false,
      hasMx: false,
      mxRecords: [],
      reason: "Domaine email manquant ou malformé.",
    };
  }

  // Détection de faute de frappe connue
  if (COMMON_DOMAIN_TYPOS[domain]) {
    const suggested = `${localPart}@${COMMON_DOMAIN_TYPOS[domain]}`;
    return {
      email,
      validSyntax: true,
      hasMx: false,
      mxRecords: [],
      reason: `Faute de frappe probable sur le domaine « ${domain} ».`,
      suggestion: suggested,
    };
  }

  // Rejet des emails jetables
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      email,
      validSyntax: true,
      hasMx: false,
      mxRecords: [],
      reason: `Domaine jetable non autorisé (${domain}).`,
    };
  }

  // Vérification cache
  const cached = mxCache.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      email,
      validSyntax: true,
      hasMx: cached.hasMx,
      mxRecords: cached.mxRecords,
      reason: cached.reason,
    };
  }

  // 1. Résolution DNS MX native Node.js
  const nodeRes = await resolveMxViaNodeDns(domain);
  if (nodeRes.ok) {
    const reason = `Serveur mail actif (${nodeRes.records[0]}).`;
    mxCache.set(domain, {
      hasMx: true,
      mxRecords: nodeRes.records,
      reason,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return {
      email,
      validSyntax: true,
      hasMx: true,
      mxRecords: nodeRes.records,
      reason,
    };
  }

  // Si NXDOMAIN / ENOTFOUND explicite, confirmer ou rejeter immédiatement
  if (nodeRes.code === "ENOTFOUND" || nodeRes.code === "ENODATA") {
    // Double vérification rapide via DNS-over-HTTPS (Google DNS) pour éviter les faux négatifs locaux
    const dohRes = await resolveMxViaDoh(domain);
    if (dohRes.ok) {
      const reason = `Serveur mail actif (${dohRes.records[0]}).`;
      mxCache.set(domain, {
        hasMx: true,
        mxRecords: dohRes.records,
        reason,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return {
        email,
        validSyntax: true,
        hasMx: true,
        mxRecords: dohRes.records,
        reason,
      };
    }

    const reason =
      dohRes.status === 3 || nodeRes.code === "ENOTFOUND"
        ? `Domaine « ${domain} » introuvable (NXDOMAIN) — adresse non délivrable.`
        : `Aucun serveur mail (MX) configuré pour « ${domain} ».`;
    mxCache.set(domain, {
      hasMx: false,
      mxRecords: [],
      reason,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return {
      email,
      validSyntax: true,
      hasMx: false,
      mxRecords: [],
      reason,
    };
  }

  // 2. Fallback DNS-over-HTTPS en cas de timeout/erreur réseau du résolveur local
  const dohRes = await resolveMxViaDoh(domain);
  if (dohRes.ok) {
    const reason = `Serveur mail actif (${dohRes.records[0]}).`;
    mxCache.set(domain, {
      hasMx: true,
      mxRecords: dohRes.records,
      reason,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return {
      email,
      validSyntax: true,
      hasMx: true,
      mxRecords: dohRes.records,
      reason,
    };
  }

  const reason =
    dohRes.status === 3
      ? `Domaine « ${domain} » introuvable (NXDOMAIN) — adresse non délivrable.`
      : `Impossible de confirmer un serveur mail (MX) actif pour « ${domain} ».`;

  mxCache.set(domain, {
    hasMx: false,
    mxRecords: [],
    reason,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return {
    email,
    validSyntax: true,
    hasMx: false,
    mxRecords: [],
    reason,
  };
}
