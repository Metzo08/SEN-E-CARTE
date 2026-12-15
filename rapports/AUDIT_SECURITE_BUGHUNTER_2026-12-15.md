# Rapport d'Audit de Securite Boite Blanche (`claude-bughunter`) — `senecarte.com`

**Date** : 15 decembre 2026  
**Auditeurs** : Ibrahima Ba (`sene-security`) & Mamadou Diouf (`sene-pentest-redteam`)  
**Depot** : `projets/sen-e-carte-saas` (`https://github.com/Metzo08/SEN-E-CARTE.git`)

---

## Synthese des points positifs deja presents
- Authentification Super Admin avec cookie `httpOnly`, `sameSite: lax`, `secure` en production, signature HMAC-SHA256 et anti-brute-force (`8 essais / 10 min`).
- Recalcul strict des prix et remises volume cote serveur sur `POST /api/paiement/mobile-money`.
- Controle `isSuperAdminRequest(req)` present sur toutes les routes `/api/super-admin/*`.

## Failles identifiees et corrigees

| # | Severite | Faille identifiee | Emplacement | Correctif applique |
|---|---|---|---|---|
| 1 | **HAUTE** | **Fail-open sur les routes CRON de prospection IA** : si `CRON_SECRET` n'etait pas defini dans les variables d'environnement, `GET /api/cron/prospection-autonome` et `GET /api/cron/veille-marketing-hebdo` etaient accessibles sans authentification (risque de consommation non autorisee de quotas LLM/Brave/Resend). | `src/app/api/cron/prospection-autonome/route.ts`, `src/app/api/cron/veille-marketing-hebdo/route.ts` | Passage en **fail-closed** strict : requete refusee (`HTTP 401`) si l'appelant n'est ni Super Admin ni porteur d'un `CRON_SECRET` configure et valide. |
| 2 | **HAUTE** | **Injection HTML dans les emails de commande Mobile Money + absence de rate-limit** : les champs `fullName`, `organization`, `phone`, `email`, `city`, `cardCategory` etaient inseres sans echappement HTML dans l'email envoye a la direction. | `src/app/api/paiement/mobile-money/route.ts` | Echappement HTML strict (`escHtml`) sur tous les champs utilisateur + limiteur anti-spam par IP (6 commandes / 15 min, `HTTP 429`). |
| 3 | **MOYENNE** | **Absence de rate-limit sur le formulaire Contact / RDV** : possibilite de spammer la boite email et le quota Resend. | `src/app/api/contact-rdv/route.ts` | Limiteur anti-spam par IP (6 messages / 15 min, `HTTP 429`). |
| 4 | **MOYENNE** | **En-tetes HTTP de securite absents** dans `next.config.ts`. | `next.config.ts` | Ajout de `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` et `Strict-Transport-Security` (HSTS). |

---
PROJET: sen-e-carte-saas (senecarte.com)
PHASE: qualite-securite
AGENT: sene-security / sene-pentest-redteam
STATUT: TERMINE
