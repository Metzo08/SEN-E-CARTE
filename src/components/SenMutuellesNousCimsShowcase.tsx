"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  HeartPulse,
  GraduationCap,
  QrCode,
  ShieldCheck,
  MapPin,
  Sparkles,
  Calendar,
  Users,
} from "lucide-react";

const SENMUTUELLES_GALLERY = [
  {
    src: "/images/realisations/senmutuelles-diop-1.jpg",
    ceremony: "Grand Yoff · 12 décembre 2026",
    caption:
      "Remise officielle des cartes digitales CSU (MSD de Dakar × Mouvement Grand Yoff 2027, parrainage Diop Social · 1er lot de 215 bénéficiaires).",
  },
  {
    src: "/images/realisations/senmutuelles-diop-2.jpg",
    ceremony: "Grand Yoff · 12 décembre 2026",
    caption:
      "Signature de convention et présentation des cartes digitales d'assurance maladie en présence du Président de la MSD de Dakar et des invités internationaux.",
  },
  {
    src: "/images/realisations/senmutuelles-diop-3.jpg",
    ceremony: "Grand Yoff · 12 décembre 2026",
    caption:
      "Déploiement sur le terrain du 1er lot (215 bénéficiaires) et préparation du 2e lot (300 bénéficiaires) vérifiables instantanément par QR code.",
  },
  {
    src: "/images/realisations/senmutuelles-dakar-1.jpg",
    ceremony: "Ville de Dakar · 24 septembre 2026",
    caption:
      "Remise officielle des cartes d'assurés digitales par le Président de la MSD de Dakar aux agents de la Ville de Dakar.",
  },
  {
    src: "/images/realisations/senmutuelles-dakar-2.jpg",
    ceremony: "Ville de Dakar · 24 septembre 2026",
    caption:
      "Contrôle et remise des cartes de santé intelligentes SenMutuelles aux bénéficiaires municipaux.",
  },
  {
    src: "/images/realisations/senmutuelles-dakar-3.jpg",
    ceremony: "Ville de Dakar · 24 septembre 2026",
    caption:
      "Accompagnement des assurés sur l'activation mobile et l'accès aux structures sanitaires conventionnées.",
  },
];

export default function SenMutuellesNousCimsShowcase() {
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <div className="space-y-12">
      {/* 1. VITRINE PHARE SENMUTUELLES & REMISES DE CARTES CSU */}
      <section
        id="senmutuelles-cartes"
        className="scroll-mt-24 bento-card rounded-3xl overflow-hidden border-2 border-emerald-400/40"
      >
        <div className="hero-grid text-white p-6 sm:p-10 border-b border-emerald-500/25">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logos/logo-senmutuelles.png"
                    alt="Logo SenMutuelles"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-xs font-bold">
                  <HeartPulse className="w-3.5 h-3.5" /> Plateforme CSU en production · senmutuelles.cloud
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                SenMutuelles &amp; MSD de Dakar :{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-sky-300 to-amber-200">
                  des centaines de cartes CSU digitales remises sur le terrain
                </span>
              </h2>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Déployée avec la <strong>Mutuelle de Santé Départementale (MSD) de Dakar</strong> et l&apos;<strong>UNAMUSC</strong>, la plateforme <strong>SenMutuelles</strong> digitalise l&apos;adhésion mobile (4 500 FCFA/an), la vérification QR hors-ligne, la géolocalisation des structures sanitaires et pharmacies conventionnées, ainsi que l&apos;assistante IA vocale bilingue <strong>Zahara</strong> (français et wolof).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-extrabold">
                    <Calendar className="w-3.5 h-3.5" /> 12 décembre 2026 · Grand Yoff
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Convention MSD de Dakar × Mouvement Grand Yoff 2027 (parrainage Diop Social) : <strong>1er lot de 215 bénéficiaires</strong>, <strong>2e lot de 300 bénéficiaires</strong>.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-extrabold">
                    <Users className="w-3.5 h-3.5" /> 24 septembre 2026 · Ville de Dakar
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Remise officielle des cartes d&apos;assurés digitales par le Président de la MSD de Dakar aux <strong>agents de la Ville de Dakar</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="https://senmutuelles.cloud"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-glow-emerald inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-brand-950 font-extrabold text-xs sm:text-sm"
                >
                  <span>Visiter senmutuelles.cloud</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <span className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs font-bold text-emerald-200">
                  <ShieldCheck className="w-4 h-4" /> RGPD &amp; Loi CDP Sénégal · 12 tutoriels FR/Wolof
                </span>
              </div>
            </div>

            {/* Galerie photo interactive des remises de cartes */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-400/40 shadow-2xl aspect-[4/3] bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SENMUTUELLES_GALLERY[activePhoto].src}
                  alt={SENMUTUELLES_GALLERY[activePhoto].caption}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent p-4 pt-10">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-extrabold mb-1.5">
                    {SENMUTUELLES_GALLERY[activePhoto].ceremony}
                  </span>
                  <p className="text-xs sm:text-sm text-white font-medium leading-snug">
                    {SENMUTUELLES_GALLERY[activePhoto].caption}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {SENMUTUELLES_GALLERY.map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer ${
                      activePhoto === idx
                        ? "border-emerald-400 ring-2 ring-emerald-400/40 scale-[1.03]"
                        : "border-white/20 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.ceremony}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-950">3 modes d&apos;activation &amp; mode hors-ligne</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Activation par téléphone, code bénéficiaire ou scan QR avec torche, mot de passe personnel chiffré inconnu même du MSD (conformité RGPD/CDP).
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-950">Structures &amp; pharmacies MSD Dakar</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Tri GPS prioritaire vers Grand Yoff 2, Nabil Choucair, Ph. M. Senghor, Mame Abdou Aziz Dabakh, IHS, Fann, Abass Ndao, Gériatrique Ouakam et pharmacies agréées.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-950">Assistante IA Zahara (FR &amp; Wolof)</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Réponses vocales et écrites intelligentes 24h/24 en français et wolof, lettres de garantie 80 %, bons pharmacie 50 % et parrainage solidaire.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VITRINE PHARE PROGRAMME CNIVE × FONDATION NOUS CIMS (BARCELONE) */}
      <section
        id="programme-nous-cims"
        className="scroll-mt-24 bento-card rounded-3xl overflow-hidden border-2 border-sky-400/40 bg-white"
      >
        <div className="bg-gradient-to-br from-slate-950 via-brand-950 to-sky-950 text-white p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="h-12 px-3 rounded-xl bg-white flex items-center gap-2.5 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logos/logo-nous-cims.png"
                    alt="Logo Fondation Nous Cims"
                    className="h-8 w-auto object-contain"
                  />
                  <span className="h-6 w-px bg-slate-200" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logos/logo-cnive.png"
                    alt="Logo Programme CNIVE"
                    className="h-8 w-auto object-contain"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-200 text-xs font-bold">
                  <GraduationCap className="w-3.5 h-3.5" /> Coopération Internationale · Barcelone &amp; Pikine
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Programme CNIVE avec la{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-emerald-300 to-amber-200">
                  Fondation Nous Cims (Barcelone)
                </span>
              </h2>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                En partenariat avec la <strong>Fondation Privada Nous Cims</strong> et le <strong>Groupe Thématique Éducation de la Ville de Pikine</strong>, Sen-E-Carte conçoit et déploie la <strong>Cartographie Numérique Intégrée des Vulnérabilités de l&apos;Enfant (CNIVE)</strong> pour repérer, suivre et accompagner les élèves vulnérables dans les 3 écoles pilotes de Pikine (dont l&apos;<strong>école Dicksao Fass 2</strong>, <strong>ECOPN</strong> et <strong>EDEN / Écoles Pies</strong>).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  "Collecte terrain active depuis le 15 décembre 2026 à l'école Dicksao Fass 2 (fiches de critères de vulnérabilité remises aux familles)",
                  "Cartes scolaires à QR code dynamique conçues par Sen-E-Carte (scan d'urgence médicale + accès protégé pour les acteurs sociaux)",
                  "Protection renforcée des données des mineurs conforme à la Loi CDP Sénégal (2008-12) et au RGPD européen",
                  "Tableaux de bord décisionnels, suivi des interventions sociales, alertes précoces et perspectives d'extension 2027",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-5 space-y-4 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                    Architecture CNIVE · Impact Social
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-extrabold">
                    En déploiement 2026–2027
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-950/60 border border-white/10 p-3.5">
                    <div className="text-2xl font-black text-emerald-300">3 écoles</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Pilotes à Pikine (Dicksao Fass 2, ECOPN, EDEN)</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 border border-white/10 p-3.5">
                    <div className="text-2xl font-black text-sky-300">QR + IA</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Cartes dynamiques &amp; scoring de vulnérabilité</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 border border-white/10 p-3.5">
                    <div className="text-2xl font-black text-amber-300">100 %</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Audité sécurité CDP Sénégal &amp; RGPD UE</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 border border-white/10 p-3.5">
                    <div className="text-2xl font-black text-white">2027</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Extension cartes QR dynamiques &amp; suivi global</div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-3.5 text-xs text-emerald-100 leading-relaxed">
                  <strong>Respect strict de la protection de l&apos;enfance :</strong> aucune donnée personnelle ni photo d&apos;élève mineur n&apos;est exposée publiquement ; les accès aux dossiers CNIVE sont strictement authentifiés, journalisés et chiffrés.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. VITRINE PHARE INSP!R SÉNÉGAL — RÉSEAU NATIONAL DE PROTECTION SOCIALE */}
      <section
        id="inspir-senegal"
        className="scroll-mt-24 bento-card rounded-3xl overflow-hidden border-2 border-indigo-400/35 bg-white"
      >
        <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logos/logo-inspir-senegal.jpg"
                    alt="Logo INSP!R Sénégal"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-400/20 border border-indigo-300/40 text-indigo-200 text-xs font-bold">
                  <Users className="w-3.5 h-3.5" /> Réseau National · 47 Organisations Membres
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Plateforme{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-emerald-300 to-indigo-200">
                  INSP!R Sénégal
                </span>{" "}
                pour le droit à la protection sociale
              </h2>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Conçue par Sen-E-Carte pour le <strong>Réseau INSP!R Sénégal</strong>, cette plateforme institutionnelle fédère <strong>47 organisations membres et alliées</strong> (ANHMS, Conseil national des aînés, Association des Badienes Gox, FNMS, fédérations professionnelles) autour du plaidoyer national pour la protection sociale.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  "Portail complet : Accueil, Mot du président, Actualités, Publications, Plaidoyers, Carte interactive et Partenaires",
                  "Module de mobilisation citoyenne & pétitions en ligne (12 campagnes actives, 3 842+ signatures vérifiées)",
                  "Espace Membre sécurisé pour les organisations du réseau + portail Super Admin",
                  "Architecture full-stack moderne (React/Next.js, API REST & PostgreSQL) connectée à INSP!R International",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl overflow-hidden border border-indigo-400/35 shadow-xl bg-slate-900 aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/realisations/inspir-senegal-1.jpg"
                    alt="Plateforme INSP!R Sénégal — Annuaire des partenaires et organisations membres"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden border border-indigo-400/35 shadow-xl bg-slate-900 aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/realisations/inspir-senegal-2.jpg"
                    alt="Plateforme INSP!R Sénégal — Interface web protection sociale et plaidoyer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-white/10 border border-white/15 p-3 text-center">
                  <div className="text-xl font-black text-emerald-300">47</div>
                  <div className="text-[11px] text-slate-300">Organisations alliées</div>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/15 p-3 text-center">
                  <div className="text-xl font-black text-sky-300">3 842+</div>
                  <div className="text-[11px] text-slate-300">Signatures citoyennes</div>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/15 p-3 text-center">
                  <div className="text-xl font-black text-amber-300">10 pages</div>
                  <div className="text-[11px] text-slate-300">Portail + Super Admin</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
