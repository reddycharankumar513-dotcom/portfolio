import { z } from "zod";

const EnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().default("http://localhost:3000"),
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional().default(""),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().optional().default(""),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional().default(""),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().optional().default(""),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional().default(""),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().optional().default(""),
  FIREBASE_ADMIN_PROJECT_ID: z.string().optional().default(""),
  FIREBASE_ADMIN_CLIENT_EMAIL: z.string().optional().default(""),
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().optional().default(""),
  GITHUB_USERNAME: z.string().default("reddycharankumar513-dotcom"),
  GITHUB_TOKEN: z.string().optional().default(""),
  VERCEL_API_TOKEN: z.string().optional().default(""),
  VERCEL_TEAM_ID: z.string().optional().default(""),
  OPENAI_API_KEY: z.string().optional().default(""),
  ANTHROPIC_API_KEY: z.string().optional().default(""),
  GROQ_API_KEY: z.string().optional().default(""),
  EMAIL_API_KEY: z.string().optional().default(""),
  CONTACT_RECIPIENT_EMAIL: z.string().default("charankumarreddy149@gmail.com"),
  ADMIN_ALLOWED_EMAILS: z.string().default("charankumarreddy149@gmail.com"),
});

export const env = EnvSchema.parse(process.env);

export function isFirebaseClientConfigured(): boolean {
  return Boolean(
    env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
      env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
}

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    env.FIREBASE_ADMIN_PROJECT_ID &&
      env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

export function getIntegrationStatus() {
  return {
    firebaseClient: isFirebaseClientConfigured(),
    firebaseAdmin: isFirebaseAdminConfigured(),
    githubToken: Boolean(env.GITHUB_TOKEN),
    vercelToken: Boolean(env.VERCEL_API_TOKEN),
    openai: Boolean(env.OPENAI_API_KEY),
    anthropic: Boolean(env.ANTHROPIC_API_KEY),
    groq: Boolean(env.GROQ_API_KEY),
    email: Boolean(env.EMAIL_API_KEY),
  };
}
