import { z } from "zod";

export const SocialLinkSchema = z.object({
  id: z.string(),
  platform: z.string(),
  label: z.string(),
  url: z.string().url(),
  handle: z.string().optional(),
  category: z.enum(["professional", "coding", "contact"]),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const ProfileSchema = z.object({
  id: z.string().default("primary"),
  fullName: z.string(),
  displayName: z.string(),
  title: z.string(),
  roles: z.array(z.string()).min(1),
  summary: z.string(),
  careerObjective: z.string(),
  location: z.string(),
  email: z.string().email(),
  phoneDisplay: z.string().optional(),
  showPhonePublicly: z.boolean().default(false),
  availabilityStatus: z.string(),
  openToRoles: z.array(z.string()),
  profileImage: z.string(),
  secondaryProfileImage: z.string().optional(),
  resumeUrl: z.string(),
  previousResumeUrl: z.string().optional(),
  resumeLastUpdated: z.string(),
  resumeVersion: z.string(),
  githubUsername: z.string(),
  linkedinUrl: z.string().url(),
  published: z.boolean().default(true),
  updatedAt: z.string(),
});

export const ProjectSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  problemStatement: z.string(),
  proposedSolution: z.string(),
  features: z.array(z.string()),
  techStack: z.array(z.string()),
  category: z.enum([
    "AI & Generative AI",
    "Machine Learning",
    "Machine Learning & Data Mining",
    "Computer Vision",
    "Data Analytics",
    "Full-Stack Development",
    "Full-Stack and Mobile Application",
    "DevOps and Automation",
    "Backend Development",
    "Enterprise Application",
    "Knowledge Management",
    "Desktop Applications",
  ]),
  status: z.enum(["Live", "Completed", "Active", "Deployment Error", "Archived"]),
  vercelProject: z.string().optional(),
  liveUrl: z.string().url().optional().nullable(),
  githubUrl: z.string().url().optional().nullable(),
  vercelDashboardUrl: z.string().url().optional().nullable(),
  screenshot: z.string().optional().nullable(),
  year: z.string(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
  source: z.enum(["vercel-json+resume", "vercel-json", "resume+html", "resume"]),
  architectureNote: z.string(),
  challenges: z.array(z.string()),
  results: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const SkillItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  relatedProjects: z.array(z.string()),
  iconKey: z.string(),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const ExperienceSchema = z.object({
  id: z.string(),
  organization: z.string(),
  position: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  status: z.enum(["Completed", "Ongoing", "In Progress", "Offer"]),
  type: z.enum(["Internship / Traineeship", "Leadership", "Community", "Technical Training"]),
  responsibilities: z.array(z.string()),
  skills: z.array(z.string()),
  achievements: z.array(z.string()),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const EducationSchema = z.object({
  id: z.string(),
  institution: z.string(),
  degree: z.string(),
  specialization: z.string().optional(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  score: z.string(),
  scoreNote: z.string().optional(),
  semesterScores: z.array(z.string()).optional(),
  coursework: z.array(z.string()).optional(),
  activities: z.array(z.string()).optional(),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const CertificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  organization: z.string(),
  category: z.enum([
    "AI & Generative AI",
    "Cloud & Linux",
    "Cybersecurity",
    "Programming",
    "Databases",
    "Data & Business Tools",
  ]),
  badgeImage: z.string().optional().nullable(),
  credentialType: z.enum(["Digital Badge", "Certification", "Training Course", "Course Attendance", "In Progress"]),
  issueDate: z.string().optional().nullable(),
  expiryDate: z.string().optional().nullable(),
  verificationUrl: z.string().url().optional().nullable(),
  skills: z.array(z.string()),
  recent: z.boolean().default(false),
  published: z.boolean().default(true),
  needsReview: z.boolean().default(false),
  reviewNote: z.string().optional(),
  order: z.number().int().default(0),
});

export const AchievementSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.enum(["Hackathon", "Campus Ambassador", "Leadership", "Community", "Competitive Coding"]),
  organization: z.string(),
  date: z.string(),
  description: z.string(),
  highlights: z.array(z.string()),
  image: z.string().optional().nullable(),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const PortfolioSettingsSchema = z.object({
  id: z.string().default("primary"),
  defaultTheme: z.enum(["hybrid", "futuristic", "terminal", "glassmorphism", "recruiter"]),
  enableAnimations: z.boolean().default(true),
  enableIntroLoader: z.boolean().default(true),
  enableAiAssistant: z.boolean().default(true),
  aiProvider: z.enum(["auto", "openai", "anthropic", "groq", "faq"]),
  aiModel: z.string().optional(),
  primaryColor: z.string().default("#00F5FF"),
  secondaryColor: z.string().default("#8B5CF6"),
  terminalColor: z.string().default("#00FF88"),
  visibleSections: z.array(z.string()),
  seoTitle: z.string(),
  seoDescription: z.string(),
  updatedAt: z.string(),
});

export const ContactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please provide a valid email address"),
  organization: z.string().trim().max(120).optional().default(""),
  purpose: z.enum([
    "Software engineering internship",
    "AI/ML internship",
    "Full-time opportunities",
    "Project collaboration",
    "Freelance work",
    "Technical discussion",
    "Job opportunity",
    "Internship opportunity",
    "Freelance opportunity",
    "General inquiry",
  ]),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
  website: z.string().max(0).optional().default(""), // Honeypot anti-spam field
});

export const CodingProfileEntrySchema = z.object({
  id: z.string(),
  platform: z.string(),
  username: z.string(),
  profileUrl: z.string().url(),
  logoKey: z.string(),
  category: z.enum(["competitive-coding", "developer-platform", "professional-network"]),
  statsSource: z.enum(["live-api", "manual-verified", "unavailable"]),
  syncStatus: z.enum(["synced", "partial", "unavailable", "error"]),
  syncIntervalMinutes: z.number().int().min(5).max(1440).default(30),
  lastUpdatedAt: z.string(),
  lastError: z.string().nullable().optional(),
  enabled: z.boolean().default(true),
  visible: z.boolean().default(true),
  order: z.number().int().default(0),
  stats: z.object({
    totalSolved: z.number().nullable().optional(),
    easySolved: z.number().nullable().optional(),
    mediumSolved: z.number().nullable().optional(),
    hardSolved: z.number().nullable().optional(),
    acceptanceRate: z.number().nullable().optional(),
    globalRanking: z.number().nullable().optional(),
    countryRanking: z.number().nullable().optional(),
    institutionalRanking: z.number().nullable().optional(),
    contestRating: z.number().nullable().optional(),
    highestRating: z.number().nullable().optional(),
    contestsParticipated: z.number().nullable().optional(),
    starRating: z.string().nullable().optional(),
    codingScore: z.number().nullable().optional(),
    monthlyScore: z.number().nullable().optional(),
    activeDays: z.number().nullable().optional(),
    currentStreak: z.number().nullable().optional(),
    maxStreak: z.number().nullable().optional(),
    totalBadges: z.number().nullable().optional(),
    publicRepos: z.number().nullable().optional(),
    followers: z.number().nullable().optional(),
    following: z.number().nullable().optional(),
    totalStars: z.number().nullable().optional(),
    totalForks: z.number().nullable().optional(),
    totalContributions: z.number().nullable().optional(),
    commits: z.number().nullable().optional(),
    pullRequests: z.number().nullable().optional(),
    issues: z.number().nullable().optional(),
  }),
  badges: z.array(
    z.object({
      name: z.string(),
      level: z.string().optional(),
      image: z.string().optional(),
    })
  ).default([]),
  languages: z.array(
    z.object({
      name: z.string(),
      count: z.number(),
    })
  ).default([]),
  topics: z.array(
    z.object({
      name: z.string(),
      count: z.number(),
    })
  ).default([]),
  ratingHistory: z.array(
    z.object({
      label: z.string(),
      rating: z.number(),
    })
  ).default([]),
  heatmap: z.record(z.number()).default({}),
  notes: z.string().optional(),
});

export type CodingProfileEntry = z.infer<typeof CodingProfileEntrySchema>;
export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type SkillItem = z.infer<typeof SkillItemSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type Achievement = z.infer<typeof AchievementSchema>;
export type PortfolioSettings = z.infer<typeof PortfolioSettingsSchema>;
export type ContactSubmission = z.infer<typeof ContactSubmissionSchema>;
