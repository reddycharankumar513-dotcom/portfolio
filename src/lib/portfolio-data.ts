import fs from "fs";
import path from "path";
import { cache } from "react";
import { getAdminDb } from "./firebase-admin";
import {
  AchievementSchema,
  CertificationSchema,
  CodingProfileEntrySchema,
  EducationSchema,
  ExperienceSchema,
  PortfolioSettingsSchema,
  ProfileSchema,
  ProjectSchema,
  SkillItemSchema,
  SocialLinkSchema,
  type Achievement,
  type Certification,
  type CodingProfileEntry,
  type Education,
  type Experience,
  type PortfolioSettings,
  type Profile,
  type Project,
  type SkillItem,
  type SocialLink,
} from "./schemas";

const DATA_DIR = path.join(process.cwd(), "data");

function readStaticJson<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

async function readCollectionWithFallback<T>(
  collectionName: string,
  staticFile: string,
  parseItem: (item: unknown) => T,
  includeUnpublished = false
): Promise<T[]> {
  const db = getAdminDb();
  if (db) {
    try {
      const ref = db.collection(collectionName);
      const snap = includeUnpublished
        ? await ref.orderBy("order", "asc").get()
        : await ref.where("published", "==", true).orderBy("order", "asc").get();
      if (!snap.empty) {
        return snap.docs.map((doc) => parseItem({ id: doc.id, ...doc.data() }));
      }
    } catch {
      // Fallback to verified local JSON snapshot if Firestore collection is uninitialized
    }
  }

  const staticItems = readStaticJson<unknown[]>(staticFile).map(parseItem);
  if (includeUnpublished) return staticItems;
  return staticItems.filter((item) => {
    const rec = item as { published?: boolean };
    return rec.published !== false;
  });
}

export const getProfile = cache(async (): Promise<Profile> => {
  const db = getAdminDb();
  if (db) {
    try {
      const doc = await db.collection("publicProfile").doc("primary").get();
      if (doc.exists) {
        return ProfileSchema.parse({ id: doc.id, ...doc.data() });
      }
    } catch {
      // Fallback to JSON
    }
  }
  const raw = ProfileSchema.parse(readStaticJson<unknown>("profile.json"));
  // Never expose phone publicly unless explicitly enabled
  if (!raw.showPhonePublicly) {
    return { ...raw, phoneDisplay: undefined };
  }
  return raw;
});

export const getProjects = cache(async (includeUnpublished = false): Promise<Project[]> => {
  return readCollectionWithFallback(
    "projects",
    "projects.json",
    (item) => ProjectSchema.parse(item),
    includeUnpublished
  );
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const all = await getProjects(false);
  return all.find((p) => p.slug === slug) ?? null;
});

export const getSkills = cache(async (includeUnpublished = false): Promise<SkillItem[]> => {
  return readCollectionWithFallback(
    "skills",
    "skills.json",
    (item) => SkillItemSchema.parse(item),
    includeUnpublished
  );
});

export const getExperience = cache(async (includeUnpublished = false): Promise<Experience[]> => {
  return readCollectionWithFallback(
    "experiences",
    "experience.json",
    (item) => ExperienceSchema.parse(item),
    includeUnpublished
  );
});

export const getEducation = cache(async (includeUnpublished = false): Promise<Education[]> => {
  return readCollectionWithFallback(
    "education",
    "education.json",
    (item) => EducationSchema.parse(item),
    includeUnpublished
  );
});

export const getCertifications = cache(async (includeUnpublished = false): Promise<Certification[]> => {
  return readCollectionWithFallback(
    "certifications",
    "certifications.json",
    (item) => CertificationSchema.parse(item),
    includeUnpublished
  );
});

export const getAchievements = cache(async (includeUnpublished = false): Promise<Achievement[]> => {
  return readCollectionWithFallback(
    "achievements",
    "achievements.json",
    (item) => AchievementSchema.parse(item),
    includeUnpublished
  );
});

export const getSocialLinks = cache(async (includeUnpublished = false): Promise<SocialLink[]> => {
  return readCollectionWithFallback(
    "socialLinks",
    "social-links.json",
    (item) => SocialLinkSchema.parse(item),
    includeUnpublished
  );
});

export const getCodingProfileEntries = cache(
  async (includeHidden = false): Promise<CodingProfileEntry[]> => {
    const db = getAdminDb();
    let entries: CodingProfileEntry[] = [];
    if (db) {
      try {
        const snap = await db.collection("codingProfiles").orderBy("order", "asc").get();
        if (!snap.empty) {
          entries = snap.docs.map((doc) =>
            CodingProfileEntrySchema.parse({ id: doc.id, ...doc.data() })
          );
        }
      } catch {
        // Fallback to static JSON
      }
    }
    if (entries.length === 0) {
      entries = readStaticJson<unknown[]>("coding-profiles.json").map((item) =>
        CodingProfileEntrySchema.parse(item)
      );
    }
    if (includeHidden) return entries;
    return entries.filter((e) => e.enabled && e.visible);
  }
);

export const getPortfolioSettings = cache(async (): Promise<PortfolioSettings> => {
  const db = getAdminDb();
  if (db) {
    try {
      const doc = await db.collection("portfolioSettings").doc("primary").get();
      if (doc.exists) {
        return PortfolioSettingsSchema.parse({ id: doc.id, ...doc.data() });
      }
    } catch {
      // Fallback to JSON
    }
  }
  return PortfolioSettingsSchema.parse(readStaticJson<unknown>("portfolio-settings.json"));
});

export async function getAllPublicPortfolioData() {
  const [
    profile,
    projects,
    skills,
    experience,
    education,
    certifications,
    achievements,
    socialLinks,
    settings,
  ] = await Promise.all([
    getProfile(),
    getProjects(false),
    getSkills(false),
    getExperience(false),
    getEducation(false),
    getCertifications(false),
    getAchievements(false),
    getSocialLinks(false),
    getPortfolioSettings(),
  ]);

  return {
    profile,
    projects,
    skills,
    experience,
    education,
    certifications,
    achievements,
    socialLinks,
    settings,
    stats: {
      totalProjects: projects.length,
      liveProjects: projects.filter((p) => p.status === "Live").length,
      totalCertifications: certifications.length,
      visualBadges: certifications.filter((c) => Boolean(c.badgeImage)).length,
      completedInternships: experience.filter((e) => e.type === "Internship / Traineeship" && e.status === "Completed").length,
      hackathonsParticipated: achievements.filter((a) => a.category === "Hackathon").length,
      totalSkills: skills.length,
    },
  };
}
