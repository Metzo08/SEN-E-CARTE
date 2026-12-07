/**
 * ============================================================================
 * AGENT SDR IA « JARVIS SEN-E-CARTE » — PROSPECTION B2B HUMAINE & INTELLIGENTE
 * ============================================================================
 * Inspiré des meilleures architectures open-source GitHub 2025-2026 :
 *   - OpenOutreach (eracle/OpenOutreach) : qualification ICP + messages humains
 *   - CrewAI AI-SDR (avcap/ai-sdr) : pipeline Prospector -> Enricher -> Copywriter
 *   - LangGraph Research-First SDR : anti-répétition, anti-concurrents, human-in-the-loop
 */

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
  emailVerificationReason: string;
  rejectedEmail?: string;
  rejectedReason?: string;
  googleContactSearchUrl: string;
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
      sector: "Cliniques et centres médicaux",
      city: "Dakar",
      query: '"clinique" Dakar Sénégal "contact" OR "rendez-vous" -pdf -wikipedia -tanelhealth',
      recommendedOffer: "la mise en place de cartes santé QR et NFC anti-fraude et d'un portail de lettres de garantie",
      proofPoint: "déjà déployé sur le réseau MSD Dakar / SenMutuelles et avec ENDA Santé",
    },
    {
      sector: "IPM et mutuelles d'entreprise",
      city: "Dakar / Thiès",
      query: '"mutuelle de santé" OR "IPM" Sénégal Dakar "contact" -pdf -tanelhealth -gouv.sn',
      recommendedOffer: "la digitalisation des cartes d'assurés QR et NFC, des cotisations Wave ou Orange Money et du tiers-payant",
      proofPoint: "déjà utilisé sur le terrain pour les cartes CSU et MSD avec vérification instantanée",
    },
    {
      sector: "Laboratoires d'analyses médicales",
      city: "Dakar",
      query: '"laboratoire d\'analyses médicales" Dakar Sénégal contact',
      recommendedOffer: "un portail sécurisé de remise des résultats par QR code avec prise en charge mutuelles",
      proofPoint: "conforme au secret médical et à la loi CDP 2008-12 du Sénégal",
    },
    {
      sector: "ONG et fondations santé",
      city: "Dakar",
      query: '"ONG" "santé" Dakar Sénégal "contact" OR "nous contacter" -pdf',
      recommendedOffer: "une plateforme de suivi des bénéficiaires avec cartes numériques et tableaux de bord bailleurs",
      proofPoint: "appuyé par nos réalisations terrain avec la Fondation Nous Cims, la JICA et ENDA Santé",
    },
  ],
  // Lundi (1) — Cabinets d'avocats, notaires et experts-comptables
  [
    {
      sector: "Cabinets d'avocats",
      city: "Dakar",
      query: '"cabinet d\'avocats" Dakar Sénégal "contact" -article -blog -avantages',
      recommendedOffer: "la numérisation intelligente des dossiers par OCR, l'agenda des audiences et la facturation OHADA",
      proofPoint: "déjà déployé pour le Cabinet Maître Ibrahima Mbengue à Dakar",
    },
    {
      sector: "Études notariales",
      city: "Dakar / Saly",
      query: '"étude notariale" OR "notaire" Dakar Sénégal contact',
      recommendedOffer: "la gestion électronique sécurisée des actes, l'archivage OCR et le suivi des dossiers clients en ligne",
      proofPoint: "pensé pour un hébergement souverain, le chiffrement des données et la conformité CDP au Sénégal",
    },
    {
      sector: "Cabinets d'expertise comptable",
      city: "Dakar",
      query: '"cabinet d\'expertise comptable" OR "expert comptable" Dakar Sénégal contact',
      recommendedOffer: "un portail client dématérialisé, la facturation SYSCOHADA et des cartes de visite NFC pour l'équipe",
      proofPoint: "compatible Odoo et SYSCOHADA avec encaissement Wave et Orange Money",
    },
    {
      sector: "Huissiers et conseils juridiques",
      city: "Dakar / Thiès",
      query: '"conseil juridique" OR "cabinet juridique" Dakar Sénégal contact',
      recommendedOffer: "la gestion électronique des constats et dossiers avec agenda numérique automatisé",
      proofPoint: "conçu pour réduire nettement le temps de recherche documentaire grâce à l'OCR",
    },
  ],
  // Mardi (2) — Écoles privées, instituts et universités
  [
    {
      sector: "Écoles privées et groupes scolaires",
      city: "Dakar",
      query: '"groupe scolaire" OR "école privée" Dakar Sénégal "contact" OR "inscription"',
      recommendedOffer: "des cartes scolaires intelligentes QR et NFC pour le pointage, la cantine, la scolarité Wave/Orange Money et la CMU élèves",
      proofPoint: "livré clé en main avec portail parents et reçus automatiques",
    },
    {
      sector: "Instituts supérieurs et universités privées",
      city: "Dakar / Diamniadio",
      query: '"institut supérieur" OR "université privée" Dakar Sénégal "admissions" OR "contact"',
      recommendedOffer: "des cartes étudiantes NFC, des diplômes vérifiables par QR code infalsifiable et un espace pédagogique en ligne",
      proofPoint: "pensé contre la fraude documentaire avec paiement des mensualités via Wave et Orange Money",
    },
    {
      sector: "Centres de formation professionnelle",
      city: "Thiès / Dakar",
      query: '"centre de formation" Dakar OR Thiès Sénégal contact',
      recommendedOffer: "une plateforme de formation en ligne bilingue et des certificats vérifiables par QR code",
      proofPoint: "adapté au suivi des présences et à la délivrance rapide des attestations numériques",
    },
    {
      sector: "Crèches et établissements bilingues",
      city: "Almadies / Mermoz / Sacré-Cœur",
      query: '"école bilingue" OR "lycée privé" Dakar Sénégal contact',
      recommendedOffer: "des badges sécurisés parents et élèves QR/NFC avec suivi quotidien sur mobile",
      proofPoint: "pensé pour renforcer la sécurité aux sorties d'école et faciliter les échanges avec les parents",
    },
  ],
  // Mercredi (3) — BTP, immobilier et ingénierie
  [
    {
      sector: "Entreprises BTP et génie civil",
      city: "Dakar / Diamniadio",
      query: '"entreprise BTP" OR "génie civil" Dakar Sénégal "contact" -noflaye -yorine',
      recommendedOffer: "un portail institutionnel BTP, des badges chantier QR/NFC pour la sécurité HSE et le suivi des devis",
      proofPoint: "déjà réalisé pour des acteurs du BTP au Sénégal avec suivi de chantier et HSE",
    },
    {
      sector: "Promoteurs et agences immobilières",
      city: "Dakar / Saly / Mbour",
      query: '"agence immobilière" OR "promoteur immobilier" Dakar OR Saly Sénégal contact -noflaye',
      recommendedOffer: "un site immobilier orienté conversion, la gestion des quittances WhatsApp et des cartes de visite NFC",
      proofPoint: "compatible avec l'encaissement des loyers et réservations via Wave et Orange Money",
    },
    {
      sector: "Cabinets d'architecture et bureaux d'études",
      city: "Dakar",
      query: '"cabinet d\'architecture" OR "bureau d\'études" BTP Dakar Sénégal contact',
      recommendedOffer: "une plateforme de présentation de projets, l'archivage des plans et des cartes NFC pour les équipes",
      proofPoint: "pensé avec une présentation sobre et un partage rapide du portfolio par NFC",
    },
    {
      sector: "Sociétés de matériaux et charpente",
      city: "Dakar / Rufisque",
      query: '"charpente métallique" OR "matériaux de construction" Dakar Sénégal contact',
      recommendedOffer: "un catalogue B2B en ligne avec génération rapide de devis PDF conformes SYSCOHADA",
      proofPoint: "adapté à la facturation NINEA, TVA 18 % et au suivi des commandes clients",
    },
  ],
  // Jeudi (4) — Hôtellerie, tourisme, transport et logistique
  [
    {
      sector: "Hôtels et résidences",
      city: "Dakar / Saly",
      query: '"hôtel" Dakar OR Saly Sénégal "réservation" "contact" -booking -tripadvisor -expedia',
      recommendedOffer: "la réservation directe sans commission (Wave, Orange Money et carte) et des cartes NFC clients",
      proofPoint: "conçu pour augmenter les réservations directes et réduire les frais d'intermédiaires",
    },
    {
      sector: "Transit, logistique et transport",
      city: "Port de Dakar",
      query: '"transit" OR "logistique" "Dakar" Sénégal contact',
      recommendedOffer: "le suivi des colis et conteneurs par QR code, un portail client et la facturation SYSCOHADA",
      proofPoint: "adapté à la traçabilité en temps réel avec alertes WhatsApp automatiques",
    },
    {
      sector: "Agences de voyages et billetterie",
      city: "Dakar",
      query: '"agence de voyage" Dakar Sénégal contact',
      recommendedOffer: "un portail de réservation pèlerinage et voyages avec paiement Wave/Orange Money et badges QR",
      proofPoint: "pratique pour identifier rapidement les groupes et assurer un suivi sur WhatsApp",
    },
    {
      sector: "Sociétés de sécurité et gardiennage",
      city: "Dakar",
      query: '"société de sécurité" OR "gardiennage" Dakar Sénégal contact',
      recommendedOffer: "des badges agents QR et NFC anti-usurpation et le pointage géolocalisé des rondes",
      proofPoint: "permet de vérifier l'habilitation d'un agent en un simple scan",
    },
  ],
  // Vendredi (5) — Industries, agroalimentaire, PME et coopératives
  [
    {
      sector: "Agroalimentaire et coopératives",
      city: "Thiès / Saint-Louis / Dakar",
      query: '"agroalimentaire" OR "coopérative agricole" Sénégal contact',
      recommendedOffer: "la traçabilité des lots par QR code, la gestion des membres et des récoltes et les paiements Mobile Money",
      proofPoint: "conçu pour fonctionner même dans les zones à faible connexion",
    },
    {
      sector: "PME industrielles et distribution",
      city: "Zone industrielle Dakar / Diamniadio",
      query: '"distribution" OR "industrie" "Dakar" Sénégal "contact" -yorine -noflaye',
      recommendedOffer: "un outil de gestion Odoo SYSCOHADA sur mesure, le suivi multi-entrepôts et des badges NFC",
      proofPoint: "adapté à la facturation TVA 18 %, aux bons de livraison et au suivi direction",
    },
    {
      sector: "Associations, ordres et GIE",
      city: "Sénégal",
      query: '"association professionnelle" OR "fédération" Dakar Sénégal contact',
      recommendedOffer: "des cartes de membre numériques QR et NFC, un annuaire officiel et le suivi des cotisations Wave/Orange Money",
      proofPoint: "déjà éprouvé sur des réseaux fédératifs nationaux au Sénégal",
    },
    {
      sector: "Énergie solaire et services techniques",
      city: "Dakar / Thiès",
      query: '"énergie solaire" Dakar Sénégal contact',
      recommendedOffer: "un outil de suivi des devis solaires, la maintenance par QR sur équipement et les paiements échelonnés",
      proofPoint: "donne accès à l'historique d'intervention sur le terrain en un scan",
    },
  ],
  // Samedi (6) — Santé régionale, assurance, finance et cabinets conseil
  [
    {
      sector: "Cabinets médicaux et dentaires",
      city: "Dakar / Mermoz / Plateau",
      query: '"cabinet dentaire" OR "centre médical" Dakar Sénégal contact',
      recommendedOffer: "la prise de rendez-vous en ligne, le dossier patient sécurisé et les rappels WhatsApp",
      proofPoint: "utile pour limiter les rendez-vous manqués et fluidifier la prise en charge IPM",
    },
    {
      sector: "Courtiers et compagnies d'assurance",
      city: "Dakar",
      query: '"courtier en assurance" OR "cabinet de courtage" Dakar Sénégal contact',
      recommendedOffer: "des attestations et cartes assurés vérifiables par QR/NFC ainsi que le suivi des sinistres en ligne",
      proofPoint: "pensé pour lutter contre la fraude et améliorer le suivi client sur mobile",
    },
    {
      sector: "Cabinets RH, recrutement et conseil",
      city: "Dakar",
      query: '"cabinet de recrutement" OR "cabinet conseil" Dakar Sénégal contact',
      recommendedOffer: "des cartes de visite digitales NFC pour les consultants et un portail candidats dédié",
      proofPoint: "offre une présentation moderne et soignée lors des rendez-vous clients",
    },
    {
      sector: "Institutions de microfinance et SFD",
      city: "Dakar / Thiès / Kaolack",
      query: '"microfinance" OR "mutuelle d\'épargne" Sénégal contact',
      recommendedOffer: "des cartes membres sécurisées QR et NFC, un portail adhérents et des notifications automatiques",
      proofPoint: "conçu dans le respect des exigences de sécurité et de conformité en zone UEMOA",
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
  "goafricaonline.com",
  "pagesjaunesdusenegal.com",
  "expat-dakar.com",
  "au-senegal.com",
  "senegalservices.sn",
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

/**
 * Supprime les tics stylistiques typiques des IA (tirets cadratins/demi-cadratins,
 * doubles espaces) pour un rendu 100 % naturel et humain en français.
 */
function humanizeFrenchCopy(text: string): string {
  return String(text || "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/,\s*,/g, ",")
    .replace(/\.\s*,/g, ".")
    .replace(/!\s*,/g, "!")
    .replace(/\?\s*,/g, "?")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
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
  const sectorLower = params.sector.charAt(0).toLowerCase() + params.sector.slice(1);
  const fallbackInsight = `Structure active dans le secteur ${sectorLower} (${params.city}). Angle prioritaire : ${params.recommendedOffer} (${params.proofPoint}).`;
  const fallbackSubject = `Bonjour ${params.companyName}, un court échange sur la digitalisation`;
  const fallbackEmail = [
    `Bonjour à toute l'équipe de ${params.companyName},`,
    ``,
    `Je me permets de vous écrire directement après avoir découvert vos activités dans le domaine des ${sectorLower} à ${params.city}.`,
    ``,
    `Avec Sen-E-Carte (www.senecarte.com), nous accompagnons des structures au Sénégal sur ${params.recommendedOffer}. C'est un dispositif ${params.proofPoint}.`,
    ``,
    `Auriez-vous une dizaine de minutes cette semaine, par téléphone ou en visio, pour voir concrètement ce que cela pourrait apporter à ${params.companyName} ?`,
    ``,
    `Bien cordialement,`,
    `Ahmed Tall`,
    `Directeur général de Sen-E-Carte`,
    `Téléphone et WhatsApp : +221 77 602 67 83`,
    `www.senecarte.com`,
  ].join("\n");

  const fallbackWhatsapp = `Bonjour ${params.companyName}, je suis Ahmed Tall, directeur général de Sen-E-Carte à Dakar. Nous accompagnons plusieurs structures de votre secteur (${sectorLower}) sur ${params.recommendedOffer}. Seriez-vous disponible 5 minutes cette semaine pour un bref échange ?`;
  const fallbackDay3Wa = `Bonjour ${params.companyName}, je me permets une petite relance suite à mon message d'il y a quelques jours. Si c'est plus simple pour vous, je peux vous envoyer une courte vidéo de présentation de 2 minutes adaptée à votre activité. Bonne journée, Ahmed Tall.`;
  const fallbackDay7Email = `Bonjour,\n\nJe ne souhaite pas encombrer votre boîte de réception. Si le sujet de la digitalisation n'est pas une priorité ce mois-ci pour ${params.companyName}, il n'y a aucun souci. Gardez simplement mes coordonnées pour le moment opportun.\n\nJe vous souhaite une excellente continuation.\n\nBien cordialement,\nAhmed Tall\nDirecteur général de Sen-E-Carte\n+221 77 602 67 83`;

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
              "Tu rédiges des messages de prospection B2B au nom d'Ahmed Tall, directeur général de Sen-E-Carte (www.senecarte.com, +221 77 602 67 83, Dakar). Règles d'écriture impératives pour un style 100 % humain : 1) N'utilise JAMAIS de tiret long (— ou –) ni de puces robotiques, utilise des virgules, des points et des parenthèses naturelles. 2) Respecte strictement la casse française : majuscule uniquement au début des phrases, sur les noms propres (Dakar, Sénégal, Sen-E-Carte, Ahmed Tall) et les sigles (OHADA, IPM, QR, NFC, CDP), jamais de majuscule inutile sur les noms communs (écris 'directeur général', 'cabinets d'avocats', 'études notariales'). 3) Ton chaleureux, direct, sobre, sans emojis excessifs ni formules artificielles. Réponds STRICTEMENT en JSON valide avec les 6 clés : accountInsight (1 phrase simple), emailSubject (court et naturel), emailBody (80-115 mots max avec signature naturelle Ahmed Tall), whatsappMessage (2-3 phrases comme écrites sur téléphone), followUpDay3Whatsapp (relance douce 2 phrases), followUpDay7Email (clôture élégante 3 phrases).",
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
        accountInsight: humanizeFrenchCopy(parsed.accountInsight || fallbackInsight),
        emailSubject: humanizeFrenchCopy(parsed.emailSubject),
        emailBody: humanizeFrenchCopy(parsed.emailBody),
        whatsappMessage: humanizeFrenchCopy(parsed.whatsappMessage),
        followUpDay3Whatsapp: humanizeFrenchCopy(parsed.followUpDay3Whatsapp || fallbackDay3Wa),
        followUpDay7Email: humanizeFrenchCopy(parsed.followUpDay7Email || fallbackDay7Email),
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

  // Enrichissement contacts (/contact inclus + vérification DNS MX stricte anti-bounce) + rédaction humaine multi-étapes (J0/J+3/J+7)
  const prospects: JarvisProspect[] = await Promise.all(
    rawCandidates.slice(0, maxProspects).map(async (c, idx) => {
      const [contacts, copy]: [ExtractedContacts, Awaited<ReturnType<typeof draftHumanOutreach>>] =
        await Promise.all([
          extractContactsFromUrlAndSnippet(c.url, c.snippet),
          draftHumanOutreach({
            companyName: c.companyName,
            sector: c.sector,
            city: c.city,
            snippet: c.snippet,
            recommendedOffer: c.recommendedOffer,
            proofPoint: c.proofPoint,
          }),
        ]);

      const verifiedEmail = contacts.emailVerifiedMx ? contacts.email : "";
      const googleContactSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(
        `"${c.companyName}" ${c.city} Sénégal email OR gmail OR contact OR whatsapp`
      )}`;

      const icpScore = Math.min(
        99,
        70 +
          (verifiedEmail ? 15 : 0) +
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
        contactEmail: verifiedEmail,
        emailVerifiedMx: contacts.emailVerifiedMx,
        emailVerificationReason: contacts.emailVerificationReason,
        rejectedEmail: contacts.rejectedEmail,
        rejectedReason: contacts.rejectedReason,
        googleContactSearchUrl,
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
