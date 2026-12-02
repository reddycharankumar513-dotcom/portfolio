# Charan Kumar Reddy Kondavaripalli — Futuristic AI Portfolio OS

Production-ready personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, **Zod**, and optional **Firebase** + **Multi-Provider AI (OpenAI / Anthropic / Groq)** integrations.

All personal details, projects, live Vercel deployments, GitHub URLs, profile portraits, resume PDFs, achievement photos, and 18 digital certification badges are sourced directly from the verified assets in `portfolio-main/` (preserved untouched).

## Features

- **Unified 5-Theme Design System**: Hybrid AI + Glassmorphism (default), Futuristic AI, Developer Terminal, Glassmorphism, and Recruiter Clean modes (`localStorage` persisted, `prefers-reduced-motion` aware).
- **AI OS Boot Loader**: Lightweight once-per-session startup sequence with skip and reduced-motion support.
- **Interactive 3D Neural Network Hero**: Three.js WebGL neural network with connected glowing nodes, animated edge signal pulses, mouse parallax, and mobile/non-WebGL fallback.
- **Interactive Developer Terminal (`/terminal` & modal)**: Safe browser-simulated terminal supporting 22 commands (`help`, `whoami`, `about`, `skills`, `projects`, `experience`, `education`, `certifications`, `badges`, `achievements`, `github`, `linkedin`, `contact`, `resume`, `socials`, `history`, `clear`, `date`, `ls`, `cat`, `theme`, `exit`) with autocomplete and history navigation.
- **24 Verified Projects + Dynamic `/projects/[slug]` Pages**: Deduplicated from `portfolio-main/vercel-projects.json` + resume PDFs + `index.html`, with category filters, search, sorting, 3D tilt cards, and conditional Live/GitHub buttons.
- **Certifications & Digital Badges Gallery (`/certifications`)**: 24 verified credentials including 18 original badge PNGs organized by Google, Google Cloud, Microsoft, Red Hat Academy, IBM, Cisco, and MongoDB with fullscreen lightbox preview.
- **Live GitHub Dashboard (`/github`)**: Server-cached GitHub API integration with rate-limit handling, language breakdown, activity matrix, and verified repository fallback.
- **Grounded AI Portfolio Assistant**: Multi-provider RAG assistant (Groq / OpenAI / Anthropic Claude) with prompt-injection guardrails and verified FAQ fallback when API keys are absent.
- **Interactive Public Resume (`/resume`)**: Privacy-screened interactive view, print layout, embedded PDF preview, and consistent download tracking.
- **Global Command Palette (`Ctrl+K` / `Cmd+K`)**: Fuzzy search across projects, certifications, skills, routes, and actions.
- **Secure Admin Portal (`/admin/*`)**: Firebase Auth + server-side token & allowlist verification, Firestore CRUD, Vercel sync, real collected analytics, and contact inbox.

## Quick Start

```bash
npm install
npm run import:data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run import:data` — Scans `portfolio-main/`, stages verified assets into `public/`, validates schemas with Zod, generates `data/*.json` and `PORTFOLIO_IMPORT_REPORT.md` (idempotent; pass `--force` to overwrite manually edited JSON).
- `npm run dev` — Starts Next.js development server.
- `npm run build` — Runs production Next.js build.
- `npm run start` — Serves production build.
- `npm run typecheck` — Runs TypeScript compiler check (`tsc --noEmit`).
- `npm run lint` — Runs ESLint.
- `npm run test:unit` — Runs Vitest unit & integration tests.
- `npm run test:e2e` — Runs Playwright end-to-end & responsive tests.

## Environment Variables

Copy `.env.example` to `.env.local` and populate any optional external service credentials you wish to enable. The public portfolio functions completely without optional external API keys using the verified local JSON knowledge store.
