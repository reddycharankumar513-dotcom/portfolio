# Portfolio Architecture

## 1. Centralized Data Flow

```text
portfolio-main/ (Original untouched source assets: PDFs, JSON, PNGs, JPEGs)
        │
        ▼  [scripts/import-portfolio.ts + Zod schemas]
data/*.json + public/{images,badges,projects,achievements,resume}/*
        │
        ▼  [src/lib/portfolio-data.ts]
Firestore (when FIREBASE_ADMIN_* configured & populated)
   └─► Fallback: Validated Static JSON (data/*.json)
        │
        ▼
Next.js App Router Pages, API Routes, Terminal, Command Palette & RAG AI
```

## 2. Security Boundaries

- **Public vs Private Data**: Personal postal code and phone number from raw resume PDFs are redacted in `data/profile.json` (`showPhonePublicly: false`). Private repositories are filtered out (`!r.private`) in `src/lib/github.ts`.
- **Admin Authorization**: All `/api/admin/*` routes call `verifyAdminRequest(req)` in `src/lib/security.ts`, verifying Firebase ID tokens with `checkRevoked=true` and checking `ADMIN_ALLOWED_EMAILS` or Firestore `administrators/{email}`.
- **Firestore & Storage Rules**: Defined in `firestore.rules` and `storage.rules`; public reads are restricted to `published == true` documents, while writes require an enabled administrator document.
- **HTTP Security Headers**: Configured in `next.config.ts` (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy).
- **AI Guardrails**: `src/lib/ai-assistant.ts` screens queries for prompt-injection patterns, retrieves top verified chunks via token scoring, and grounds responses strictly in verified public data with a non-hallucinating FAQ fallback.

## 3. Route Map

- Public pages: `/`, `/about`, `/skills`, `/projects`, `/projects/[slug]`, `/experience`, `/education`, `/certifications`, `/achievements`, `/github`, `/terminal`, `/resume`, `/contact`
- SEO endpoints: `/sitemap.xml`, `/robots.txt`
- Admin portal: `/admin/login`, `/admin/dashboard`, `/admin/profile`, `/admin/projects`, `/admin/skills`, `/admin/certifications`, `/admin/resume`, `/admin/experience`, `/admin/analytics`, `/admin/ai`, `/admin/settings`
- API endpoints: `/api/health`, `/api/github`, `/api/ai/chat`, `/api/contact`, `/api/analytics`, `/api/admin/session`, `/api/admin/overview`, `/api/admin/mutate`
