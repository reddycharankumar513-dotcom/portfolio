import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { getAllPublicPortfolioData, getCodingProfileEntries } from "@/lib/portfolio-data";
import { PortfolioShell } from "@/components/layout/PortfolioShell";
import { env } from "@/lib/env";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const data = await getAllPublicPortfolioData();
  const baseUrl = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: data.settings.seoTitle,
      template: `%s | ${data.profile.displayName}`,
    },
    description: data.settings.seoDescription,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      url: baseUrl,
      title: data.settings.seoTitle,
      description: data.settings.seoDescription,
      siteName: `${data.profile.displayName} Portfolio`,
      images: [
        {
          url: data.profile.profileImage,
          width: 800,
          height: 800,
          alt: data.profile.fullName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: data.settings.seoTitle,
      description: data.settings.seoDescription,
      images: [data.profile.profileImage],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [data, codingProfiles] = await Promise.all([
    getAllPublicPortfolioData(),
    getCodingProfileEntries(false),
  ]);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.profile.fullName,
    url: env.NEXT_PUBLIC_SITE_URL,
    image: `${env.NEXT_PUBLIC_SITE_URL}${data.profile.profileImage}`,
    jobTitle: data.profile.title,
    email: data.profile.email,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Aditya University",
    },
    sameAs: [
      `https://github.com/${data.profile.githubUsername}`,
      data.profile.linkedinUrl,
      ...data.socialLinks.filter((s) => s.category === "coding").map((s) => s.url),
    ],
  };

  return (
    <html
      lang="en"
      data-theme={data.settings.defaultTheme}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-cyan-400/30 selection:text-cyan-100">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <PortfolioShell
          defaultTheme={data.settings.defaultTheme}
          data={{
            profile: data.profile,
            projects: data.projects,
            skills: data.skills,
            experience: data.experience,
            education: data.education,
            certifications: data.certifications,
            achievements: data.achievements,
            socialLinks: data.socialLinks,
            codingProfiles,
          }}
        >
          {children}
        </PortfolioShell>
      </body>
    </html>
  );
}
