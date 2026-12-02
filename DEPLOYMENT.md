# Deployment Guide (Vercel + Firebase + GitHub)

## 1. Vercel Production Deployment

1. Push this repository to GitHub (`reddycharankumar513-dotcom`).
2. Import the repository into Vercel with **Root Directory** set to `.` and **Framework Preset** set to `Next.js`.
3. Configure environment variables in Vercel Project Settings (matching `.env.example`):
   - `NEXT_PUBLIC_SITE_URL` — e.g. `https://charan-ai-portfolio.vercel.app`
   - Optional Firebase Client & Admin variables (`NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_ADMIN_*`)
   - Optional AI keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GROQ_API_KEY`)
   - Optional `GITHUB_TOKEN`, `VERCEL_API_TOKEN`, `EMAIL_API_KEY`, `ADMIN_ALLOWED_EMAILS`
4. Deploy. Every push to `main` automatically triggers a production Vercel deployment with HTTPS enabled.

## 2. Firebase Setup (For Admin Dashboard & Cloud Persistence)

1. Create a Firebase project and enable **Authentication** (Email/Password and/or Google Sign-In).
2. Create a **Cloud Firestore** database and deploy the security rules and indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
3. Add an administrator document at `administrators/charankumarreddy149@gmail.com` with `{ "enabled": true }` and set `ADMIN_ALLOWED_EMAILS=charankumarreddy149@gmail.com`.
4. Generate a Service Account key in Firebase Console and set `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` (preserving `\n` escapes) in `.env.local` / Vercel.

## 3. Custom Domain & HTTPS

1. In Vercel **Project Settings → Domains**, add your custom domain.
2. Update your DNS `A` / `CNAME` records as instructed by Vercel.
3. Vercel automatically provisions and renews TLS/HTTPS certificates.
4. Update `NEXT_PUBLIC_SITE_URL` to your custom `https://` domain so canonical tags, Open Graph URLs, and `sitemap.xml` reflect it.

## 4. Troubleshooting

- **Admin login shows "Firebase Auth is not yet configured"**: Ensure all `NEXT_PUBLIC_FIREBASE_*` and `FIREBASE_ADMIN_*` environment variables are set and restart the server.
- **GitHub dashboard shows fallback mode**: Public unauthenticated GitHub API requests share a 60 req/hour rate limit; set `GITHUB_TOKEN` on the server to raise the limit to 5,000 req/hour.
- **AI assistant uses FAQ fallback**: Add at least one of `GROQ_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY` on the server.
