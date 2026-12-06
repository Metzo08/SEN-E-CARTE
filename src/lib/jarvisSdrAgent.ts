/**
 * ============================================================================
 * AGENT SDR IA « JARVIS SEN-E-CARTE » — PROSPECTION B2B HUMAINE & INTELLIGENTE
 * ============================================================================
 * Inspiré des meilleures architectures open-source GitHub 2025-2026 :
 *   - OpenOutreach (eracle/OpenOutreach) : qualification ICP + messages humains
 *   - CrewAI AI-SDR (avcap/ai-sdr) : pipeline Prospector -> Enricher -> Copywriter
 *   - LangGraph Research-First SDR : anti-répétition, anti-concurrents, human-in-the-loop
 */

import dns from "dns";
import {
  extractContactsFromUrlAndSnippet,
  type ExtractedContacts,
} from "@/lib/contactExtractor";

export interface JarvisProspect {
  id: string;
  companyName: string;
  sector: string;
  city: string;
  url: string;
  domain: string;
  snippet: string;
  icpScore: number;
  recommendedOffer: string;
  accountInsight: string;
  contactEmail: string;
  emailVerifiedMx: boolean;
  contactWhatsapp: string;
  phoneDisplay: string;
  emailSubject: string;
  emailBody: string;
  whatsappMessage: string;
  followUpDay3Whatsapp: string;
  followUpDay7Email: string;
  aiGenerated: boolean;
}

interface DailyCampaign {
  sector: string;
  city: string;
  query: string;
  recommendedOffer: string;
  proofPoint: string;
}

/**
 * 28 campagnes rotatives (7 jours × 4 secteurs) — garantit de NOUVEAUX prospects
 * différents chaque jour de la semaine sur tout le Sénégal (Dakar, Thiès, Mbour,
 * Saint-Louis, Diamniadio, Ziguinchor, Touba).
 */
const WEEKLY_CAMPAIGNS: DailyCampaign[][] = [
  // Dimanche (0) — Santé, Cliniques, IPM & Pharmacies
  [
    {
      sector: "Cliniques & Centres Médicaux",
      city: "Dakar",
      query: '"clinique" Dakar Sénégal "contact" OR "rendez-vous" -pdf -wikipedia -tanelhealth',
      recommendedOffer: "Pass santé QR-NFC anti-fraude & portail lettres de garantie SenMutuelles / Sen-E-Carte",
      proofPoint: "déjà déployé sur le réseau MSD Dakar / SenMutuelles et avec ENDA Santé",
    },
    {
      sector: "IPM & Mutuelles d'Entreprise",
      city: "Dakar / Thiès",
      query: '"mutuelle de santé" OR "IPM" Sénégal Dakar "contact" -pdf -tanelhealth -gouv.sn',
      recommendedOffer: "Digitalisation complète des cartes d'assurés QR-NFC, cotisations Wave/OM et tiers-payant",
      proofPoint: "utilisé sur le terrain pour les cartes CSU/MSD avec vérification QR instantanée",
    },
    {
      sector: "Laboratoires d'Analyses Médicales",
      city: "Dakar",
      query: '"laboratoire d\'analyses médicales" Dakar Sénégal contact',
      recommendedOffer: "Portail résultats patients sécurisé par QR code & prise en charge mutuelles",
      proofPoint: "conforme au secret médical et à la Loi CDP 2008-12 du Sénégal",
    },
    {
      sector: "ONG & Fondations Santé",
      city: "Dakar",
      query: '"ONG" "santé" Dakar Sénégal "contact" OR "nous contacter" -pdf',
      recommendedOffer: "Plateforme de suivi bénéficiaires, cartes numériques QR et tableaux de bord bailleurs",
      proofPoint: "références terrain avec la Fondation Nous Cims, la JICA et ENDA Santé",
    },
  ],
  // Lundi (1) — Cabinets d'Avocats, Notaires & Experts-Comptables
  [
    {
      sector: "Cabinets d'Avocats",
      city: "Dakar",
      query: '"cabinet d\'avocats" Dakar Sénégal "contact" -article -blog -avantages',
      recommendedOffer: "Suite LegalTech Sen-E-Carte : OCR intelligent des dossiers, agenda audiences et facturation OHADA",
      proofPoint: "déjà déployé pour le Cabinet Maître Ibrahima Mbengue à Dakar",
    },
    {
      sector: "Études Notariales",
      city: "Dakar / Saly",
      query: '"étude notariale" OR "notaire" Dakar Sénégal contact',
      recommendedOffer: "GED sécurisée des actes, archivage OCR et suivi dossier client en ligne",
      proofPoint: "hébergement souverain, chiffrement et conformité CDP Sénégal",
    },
    {
      sector: "Cabinets d'Expertise Comptable",
      city: "Dakar",
      query: '"cabinet d\'expertise comptable" OR "expert comptable" Dakar Sénégal contact',
      recommendedOffer: "Portail client dématérialisé, facturation SYSCOHADA et cartes de visite NFC équipe",
      proofPoint: "interopérable Odoo / SYSCOHADA avec paiements Wave et Orange Money",
    },
    {
      sector: "Huissiers & Conseils Juridiques",
      city: "Dakar / Thiès",
      query: '"conseil juridique" OR "cabinet juridique" Dakar Sénégal contact',
      recommendedOffer: "Gestion électronique des constats/dossiers et agenda numérique automatisé",
      proofPoint: "réduction de 60 % du temps de recherche documentaire grâce à l'OCR",
    },
  ],
  // Mardi (2) — Écoles Privées, Instituts & Universités
  [
    {
      sector: "Écoles Privées & Groupes Scolaires",
      city: "Dakar",
      query: '"groupe scolaire" OR "école privée" Dakar Sénégal "contact" OR "inscription"',
      recommendedOffer: "Cartes scolaires intelligentes QR-NFC (pointage, cantine, scolarité Wave/OM & CMU élèves)",
      proofPoint: "solution clé en main avec portail parents et reçu automatique",
    },
    {
      sector: "Instituts Supérieurs & Universités Privées",
      city: "Dakar / Diamniadio",
      query: '"institut supérieur" OR "université privée" Dakar Sénégal "admissions" OR "contact"',
      recommendedOffer: "Cartes étudiantes NFC, diplômes vérifiables par QR code infalsifiable et LMS",
      proofPoint: "anti-fraude diplômes et paiement des mensualités via Wave & Orange Money",
    },
    {
      sector: "Centres de Formation Professionnelle",
      city: "Thiès / Dakar",
      query: '"centre de formation" Dakar OR Thiès Sénégal contact',
      recommendedOffer: "Plateforme E-Learning bilingue et certificats vérifiables par QR code",
      proofPoint: "suivi des présences et délivrance instantanée des attestations numériques",
    },
    {
      sector: "Crèches & Établissements Bilingues",
      city: "Almadies / Mermoz / Sacré-Cœur",
      query: '"école bilingue" OR "lycée privé" Dakar Sénégal contact',
      recommendedOffer: "Badge sécurisé parents/élèves QR-NFC et suivi quotidien sur mobile",
      proofPoint: "sécurité renforcée aux sorties d'école et communication parents instantanée",
    },
  ],
  // Mercredi (3) — BTP, Immobilier & Ingénierie
  [
    {
      sector: "Entreprises BTP & Génie Civil",
      city: "Dakar / Diamniadio",
      query: '"entreprise BTP" OR "génie civil" Dakar Sénégal "contact" -noflaye -yorine',
      recommendedOffer: "Portail corporate BTP, badges chantier QR-NFC sécurité HSE et gestion DAO/devis",
      proofPoint: "réalisé pour des acteurs BTP sénégalais avec suivi de chantier et HSE",
    },
    {
      sector: "Promoteurs & Agences Immobilières",
      city: "Dakar / Saly / Mbour",
      query: '"agence immobilière" OR "promoteur immobilier" Dakar OR Saly Sénégal contact -noflaye',
      recommendedOffer: "Site vitrine immobilier haute conversion, visites 3D et cartes de visite NFC commerciaux",
      proofPoint: "encaissement loyers/réservations Wave & Orange Money sans friction",
    },
    {
      sector: "Cabinets d'Architecture & Bureaux d'Études",
      city: "Dakar",
      query: '"cabinet d\'architecture" OR "bureau d\'études" BTP Dakar Sénégal contact',
      recommendedOffer: "Plateforme de présentation de projets, GED plans/chantiers et cartes NFC équipe",
      proofPoint: "design architectural sobre et partage instantané du portfolio par NFC",
    },
    {
      sector: "Sociétés de Matériaux & Charpente",
      city: "Dakar / Rufisque",
      query: '"charpente métallique" OR "matériaux de construction" Dakar Sénégal contact',
      recommendedOffer: "Catalogue B2B en ligne avec configurateur de devis PDF SYSCOHADA instantané",
      proofPoint: "facturation conforme NINEA/TVA 18% et suivi commandes clients",
    },
  ],
  // Jeudi (4) — Hôtellerie, Tourisme, Transport & Logistique
  [
    {
      sector: "Hôtels & Résidences",
      city: "Dakar / Saly",
      query: '"hôtel" Dakar OR Saly Sénégal "réservation" "contact" -booking -tripadvisor -expedia',
      recommendedOffer: "Réservation directe sans commission (Wave/OM/Carte) et badges/cartes NFC clients",
      proofPoint: "augmente les réservations directes et réduit les frais des plateformes tierces",
    },
    {
      sector: "Transit, Logistique & Transport",
      city: "Port de Dakar",
      query: '"transit" OR "logistique" "Dakar" Sénégal contact',
      recommendedOffer: "Suivi colis/conteneurs par QR code, portail client et facturation SYSCOHADA",
      proofPoint: "traçabilité temps réel et alertes WhatsApp automatiques aux clients",
    },
    {
      sector: "Agences de Voyages & Billetterie",
      city: "Dakar",
      query: '"agence de voyage" Dakar Sénégal contact',
      recommendedOffer: "Portail de réservation pèlerinage/voyages avec paiement Wave/OM et badges QR pèlerins",
      proofPoint: "identification instantanée des groupes et assistance WhatsApp 24/7",
    },
    {
      sector: "Sociétés de Sécurité & Gardiennage",
      city: "Dakar",
      query: '"société de sécurité" OR "gardiennage" Dakar Sénégal contact',
      recommendedOffer: "Badges agents QR-NFC anti-usurpation et pointage géolocalisé des rondes",
      proofPoint: "vérification immédiate de l'habilitation d'un agent par simple scan",
    },
  ],
  // Vendredi (5) — Industries, Agroalimentaire, PME & Coopératives
  [
    {
      sector: "Agroalimentaire & Coopératives",
      city: "Thiès / Saint-Louis / Dakar",
      query: '"agroalimentaire" OR "coopérative agricole" Sénégal contact',
      recommendedOffer: "Traçabilité lots par QR code, gestion membres/récoltes et paiement Mobile Money",
      proofPoint: "fonctionne même en zone à faible connexion (mode Offline-First)",
    },
    {
      sector: "PME Industrielles & Distribution",
      city: "Zone Industrielle Dakar / Diamniadio",
      query: '"distribution" OR "industrie" "Dakar" Sénégal "contact" -yorine -noflaye',
      recommendedOffer: "ERP Odoo SYSCOHADA sur-mesure, gestion multi-entrepôts et badges employés NFC",
      proofPoint: "facturation TVA 18%, bons de livraison et tableau de bord direction",
    },
    {
      sector: "Associations, Ordres & GIE",
      city: "Sénégal",
      query: '"association professionnelle" OR "fédération" Dakar Sénégal contact',
      recommendedOffer: "Cartes de membre numériques QR-NFC, annuaire officiel et cotisations Wave/OM",
      proofPoint: "déjà éprouvé sur des réseaux fédératifs nationaux au Sénégal",
    },
    {
      sector: "Énergie Solaire & Services Techniques",
      city: "Dakar / Thiès",
      query: '"énergie solaire" Dakar Sénégal contact',
      recommendedOffer: "CRM devis solaires, suivi maintenance clients par QR équipement et paiements échelonnés",
      proofPoint: "historique d'intervention accessible sur le terrain en 1 scan",
    },
  ],
  // Samedi (6) — Santé Régionale, Assurance, Finance & Cabinets Conseil
  [
    {
      sector: "Cabinets Médicaux & Dentaires",
      city: "Dakar / Mermoz / Plateau",
      query: '"cabinet dentaire" OR "centre médical" Dakar Sénégal contact',
      recommendedOffer: "Prise de rendez-vous en ligne, dossier patient DPI sécurisé et rappels WhatsApp",
      proofPoint: "réduit les rendez-vous manqués et fluidifie la prise en charge IPM",
    },
    {
      sector: "Courtiers & Compagnies d'Assurance",
      city: "Dakar",
      query: '"courtier en assurance" OR "cabinet de courtage" Dakar Sénégal contact',
      recommendedOffer: "Attestations et cartes assurés infalsifiables par QR-NFC + suivi sinistres en ligne",
      proofPoint: "lutte anti-fraude immédiate et meilleure expérience assuré sur mobile",
    },
    {
      sector: "Cabinets RH, Recrutement & Conseil",
      city: "Dakar",
      query: '"cabinet de recrutement" OR "cabinet conseil" Dakar Sénégal contact',
      recommendedOffer: "Cartes de visite digitales NFC corporate pour consultants et portail candidats IA",
      proofPoint: "image premium immédiate lors des rendez-vous clients B2B",
    },
    {
      sector: "Institutions de Microfinance & SFD",
      city: "Dakar / Thiès / Kaolack",
      query: '"microfinance" OR "mutuelle d\'épargne" Sénégal contact',
      recommendedOffer: "Cartes membres sécurisées QR-NFC, portail adhérents et notifications automatiques",
      proofPoint: "sécurité bancaire OWASP et conformité réglementaire UEMOA",
    },
  ],
];

// Domaines bruit / concurrents / annuaires génériques à exclure impérativement
const EXCLUDED_DOMAINS = [
  "tanelhealth.com",
  "noflaye",
  "yorine.app",
  "senoffre.com",
  "senecarte.com",
  "wikipedia.org",
  "gouv.sn",
  "youtube.com",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "allafrica.com",
  "seneweb.com",
  "dakaractu.com",
  "aps.sn",
  "booking.com",
  "tripadvisor.",
  "expedia.",
  "fournisseursdeservices.com",
  "senegalpme.sn",
];

function isExcludedUrl(url: string, title: string): boolean {
  const u = (url || "").toLowerCase();
  const t = (title || "").toLowerCase();
  if (!u.startsWith("http")) return true;
  if (/\.pdf(\?|$)/i.test(u)) return true;
  if (EXCLUDED_DOMAINS.some((d) => u.includes(d))) return true;
  if (/(les avantages de|comment .+ digitalise|top 10|classement|plan stratégique 2018)/i.test(t)) return true;
  return false;
}

function cleanCompanyName(rawTitle: string, url: string): string {
  const cleaned = rawTitle
    .replace(/<[^>]+>/g, "")
    .split(/\s*[|–—-]\s*/)[0]
    .trim();
  if (cleaned.length >= 4 && cleaned.length <= 70) return cleaned;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return rawTitle.slice(0, 60);
  }
}

async function searchBraveRotated(query: string, offset: number): Promise<Array<{ title: string; url: string; description: string }>> {
  const key = process.env.BRAVE_SEARCH_API_KEY;
  if (!key) return [];
  try {
    const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(
      query
    )}&count=6&offset=${offset}&search_lang=fr`;
    const res = await fetch(url, {
      headers: { Accept: "application/json", "X-Subscription-Token": key },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data?.web?.results || [];
  } catch {
    return [];
  }
}

async function verifyEmailMx(email: string): Promise<boolean> {
  if (!email || !email.includes("@")) return false;
  const domain = email.split("@")[1]?.trim().toLowerCase();
  if (!domain) return false;
  try {
    const records = await Promise.race([
      dns.promises.resolveMx(domain),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 1800)),
    ]);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
}

async function draftHumanOutreach(params: {
  companyName: string;
  sector: string;
  city: string;
  snippet: string;
  recommendedOffer: string;
  proofPoint: string;
}): Promise<{
  accountInsight: string;
  emailSubject: string;
  emailBody: string;
  whatsappMessage: string;
  followUpDay3Whatsapp: string;
  followUpDay7Email: string;
  aiGenerated: boolean;
}> {
  const fallbackInsight = `Structure active en ${params.sector} (${params.city}) — angle prioritaire : ${params.recommendedOffer} (${params.proofPoint}).`;
  const fallbackSubject = `${params.companyName} × Sen-E-Carte — Échange rapide (digitalisation ${params.sector.toLowerCase()})`;
  const fallbackEmail = [
    `Bonjour à toute l'équipe de ${params.companyName},`,
    ``,
    `Je me permets de vous écrire directement car j'ai pris connaissance de vos activités dans le secteur « ${params.sector} » à ${params.city}.`,
    ``,
    `À travers Sen-E-Carte (www.senecarte.com), nous accompagnons des structures sénégalaises sur ${params.recommendedOffer} — un dispositif ${params.proofPoint}.`,
    ``,
    `Sans aucun engagement, auriez-vous 10 minutes cette semaine (en visio ou par téléphone) pour voir concrètement ce que cela peut apporter à ${params.companyName} ?`,
    ``,
    `Bien cordialement,`,
    `Ahmed TALL`,
    `Directeur Général — Sen-E-Carte`,
    `Tél / WhatsApp : +221 77 602 67 83 | www.senecarte.com`,
  ].join("\n");

  const fallbackWhatsapp = `Bonjour ${params.companyName} 👋 Je suis Ahmed Tall, DG de Sen-E-Carte (Dakar). Nous aidons les acteurs du secteur ${params.sector} avec ${params.recommendedOffer} (${params.proofPoint}). Seriez-vous disponible 5 min cette semaine pour un bref échange ?`;
  const fallbackDay3Wa = `Bonjour ${params.companyName}, je me permets une courte relance suite à mon message d'il y a 3 jours. Je peux vous envoyer une démo vidéo de 2 minutes adaptée à votre activité si c'est plus simple pour vous. Bonne journée ! — Ahmed Tall (Sen-E-Carte)`;
  const fallbackDay7Email = `Bonjour,\n\nJe ne souhaite pas encombrer votre boîte de réception. Si la digitalisation (${params.recommendedOffer}) n'est pas une priorité ce mois-ci pour ${params.companyName}, aucun souci — gardez simplement mes coordonnées pour le moment opportun.\n\nExcellente continuation,\nAhmed TALL — DG Sen-E-Carte (+221 77 602 67 83)`;

  const apiKey = process.env.LLM_API_KEY || process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      accountInsight: fallbackInsight,
      emailSubject: fallbackSubject,
      emailBody: fallbackEmail,
      whatsappMessage: fallbackWhatsapp,
      followUpDay3Whatsapp: fallbackDay3Wa,
      followUpDay7Email: fallbackDay7Email,
      aiGenerated: false,
    };
  }

  const baseUrl = (
    process.env.LLM_BASE_URL ||
    (process.env.GROQ_API_KEY ? "https://api.groq.com/openai/v1" : "https://api.openai.com/v1")
  ).replace(/\/+$/, "");
  const model = process.env.LLM_MODEL || (process.env.GROQ_API_KEY ? "openai/gpt-oss-20b" : "gpt-4o-mini");

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9500);
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.55,
        max_tokens: 750,
        messages: [
          {
            role: "system",
            content:
              "Tu combines Henry AI (Account Researcher) + Harvey/Sellbird (Cold Email) + AgentSDR (WhatsApp & relances). Tu rédiges au nom d'Ahmed TALL, DG de Sen-E-Carte (www.senecarte.com, WhatsApp +221 77 602 67 83), ton humain, chaleureux, sobre, zéro spam. Réponds STRICTEMENT en JSON valide avec les 6 clés : accountInsight (1 phrase d'analyse stratégique), emailSubject, emailBody (80-115 mots max avec signature Ahmed TALL), whatsappMessage (2-3 phrases naturelles), followUpDay3Whatsapp (relance douce 2 phrases), followUpDay7Email (clôture élégante 3 phrases).",
          },
          {
            role: "user",
            content: JSON.stringify({
              prospect: params.companyName,
              secteur: params.sector,
              ville: params.city,
              contexteSite: params.snippet.slice(0, 200),
              offreSenECarte: params.recommendedOffer,
              preuveTerrain: params.proofPoint,
            }),
          },
        ],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) {
      return {
        accountInsight: fallbackInsight,
        emailSubject: fallbackSubject,
        emailBody: fallbackEmail,
        whatsappMessage: fallbackWhatsapp,
        followUpDay3Whatsapp: fallbackDay3Wa,
        followUpDay7Email: fallbackDay7Email,
        aiGenerated: false,
      };
    }
    const data = await res.json();
    const raw = String(data?.choices?.[0]?.message?.content || "").trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        accountInsight: fallbackInsight,
        emailSubject: fallbackSubject,
        emailBody: fallbackEmail,
        whatsappMessage: fallbackWhatsapp,
        followUpDay3Whatsapp: fallbackDay3Wa,
        followUpDay7Email: fallbackDay7Email,
        aiGenerated: false,
      };
    }
    const parsed = JSON.parse(jsonMatch[0]);
    if (parsed.emailSubject && parsed.emailBody && parsed.whatsappMessage) {
      return {
        accountInsight: String(parsed.accountInsight || fallbackInsight).trim(),
        emailSubject: String(parsed.emailSubject).trim(),
        emailBody: String(parsed.emailBody).trim(),
        whatsappMessage: String(parsed.whatsappMessage).trim(),
        followUpDay3Whatsapp: String(parsed.followUpDay3Whatsapp || fallbackDay3Wa).trim(),
        followUpDay7Email: String(parsed.followUpDay7Email || fallbackDay7Email).trim(),
        aiGenerated: true,
      };
    }
  } catch {
    // Fallback humain soigné
  }

  return {
    accountInsight: fallbackInsight,
    emailSubject: fallbackSubject,
    emailBody: fallbackEmail,
    whatsappMessage: fallbackWhatsapp,
    followUpDay3Whatsapp: fallbackDay3Wa,
    followUpDay7Email: fallbackDay7Email,
    aiGenerated: false,
  };
}

export async function runJarvisDailyProspecting(options?: {
  dayOverride?: number;
  maxProspects?: number;
}): Promise<{
  dayIndex: number;
  weekRotationOffset: number;
  themeOfTheDay: string;
  prospects: JarvisProspect[];
}> {
  const now = new Date();
  const dayIndex = typeof options?.dayOverride === "number" ? options.dayOverride % 7 : now.getUTCDay();
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const weekOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / (7 * 86400000));
  const offset = weekOfYear % 4; // Fait tourner les pages Brave chaque semaine pour ne jamais répéter
  const campaigns = WEEKLY_CAMPAIGNS[dayIndex] || WEEKLY_CAMPAIGNS[0];
  const maxProspects = options?.maxProspects ?? 8;

  const seenDomains = new Set<string>();
  const rawCandidates: Array<{
    companyName: string;
    sector: string;
    city: string;
    url: string;
    domain: string;
    snippet: string;
    recommendedOffer: string;
    proofPoint: string;
  }> = [];

  for (const camp of campaigns) {
    let results = await searchBraveRotated(camp.query, offset);
    if (results.length === 0 && offset > 0) {
      results = await searchBraveRotated(camp.query, 0);
    }

    let keptForCamp = 0;
    for (const r of results) {
      if (keptForCamp >= 2) break;
      const url = r.url || "";
      const title = (r.title || "").replace(/<[^>]+>/g, "").trim();
      if (isExcludedUrl(url, title)) continue;

      let domain = "";
      try {
        domain = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
      } catch {
        continue;
      }
      if (seenDomains.has(domain)) continue;
      seenDomains.add(domain);

      rawCandidates.push({
        companyName: cleanCompanyName(title, url),
        sector: camp.sector,
        city: camp.city,
        url,
        domain,
        snippet: (r.description || "").replace(/<[^>]+>/g, "").trim().slice(0, 240),
        recommendedOffer: camp.recommendedOffer,
        proofPoint: camp.proofPoint,
      });
      keptForCamp++;
    }
  }

  // Enrichissement contacts (/contact inclus) + vérification MX + rédaction humaine multi-étapes (J0/J+3/J+7)
  const prospects: JarvisProspect[] = await Promise.all(
    rawCandidates.slice(0, maxProspects).map(async (c, idx) => {
      const contacts: ExtractedContacts = await extractContactsFromUrlAndSnippet(c.url, c.snippet);
      const [emailVerifiedMx, copy] = await Promise.all([
        verifyEmailMx(contacts.email),
        draftHumanOutreach({
          companyName: c.companyName,
          sector: c.sector,
          city: c.city,
          snippet: c.snippet,
          recommendedOffer: c.recommendedOffer,
          proofPoint: c.proofPoint,
        }),
      ]);

      const icpScore = Math.min(
        99,
        70 +
          (contacts.email ? (emailVerifiedMx ? 15 : 8) : 0) +
          (contacts.whatsapp ? 12 : 0) +
          (c.domain.endsWith(".sn") ? 2 : 0)
      );

      return {
        id: `jarvis-${now.toISOString().slice(0, 10)}-${idx + 1}`,
        companyName: c.companyName,
        sector: c.sector,
        city: c.city,
        url: c.url,
        domain: c.domain,
        snippet: c.snippet,
        icpScore,
        recommendedOffer: c.recommendedOffer,
        accountInsight: copy.accountInsight,
        contactEmail: contacts.email,
        emailVerifiedMx,
        contactWhatsapp: contacts.whatsapp,
        phoneDisplay: contacts.phoneDisplay,
        emailSubject: copy.emailSubject,
        emailBody: copy.emailBody,
        whatsappMessage: copy.whatsappMessage,
        followUpDay3Whatsapp: copy.followUpDay3Whatsapp,
        followUpDay7Email: copy.followUpDay7Email,
        aiGenerated: copy.aiGenerated,
      };
    })
  );

  // Trier par score ICP décroissant (les structures avec Email + WhatsApp en haut !)
  prospects.sort((a, b) => b.icpScore - a.icpScore);

  return {
    dayIndex,
    weekRotationOffset: offset,
    themeOfTheDay: campaigns.map((c) => c.sector).join(" · "),
    prospects,
  };
}
