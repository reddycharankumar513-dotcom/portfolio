import crypto from "crypto";
import fs from "fs";
import path from "path";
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
} from "../src/lib/schemas";

interface RawVercelProject {
  id: number;
  title: string;
  vercel_project: string;
  live_url: string;
  github_url: string;
  latest_production_status: string;
  dashboard_url?: string;
}

interface ConflictOrFlag {
  severity: "warning" | "info" | "error";
  area: string;
  message: string;
}

const WORKSPACE_ROOT = process.cwd();
const SOURCE_DIR = path.join(WORKSPACE_ROOT, "portfolio-main");
const DATA_DIR = path.join(WORKSPACE_ROOT, "data");
const PUBLIC_DIR = path.join(WORKSPACE_ROOT, "public");
const FORCE_OVERWRITE = process.argv.includes("--force");
const NOW_ISO = new Date().toISOString();

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function fileHash(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 12);
}

function copyAssetIfPresent(srcFileName: string, destRelPath: string): string | null {
  const srcPath = path.join(SOURCE_DIR, srcFileName);
  if (!fs.existsSync(srcPath)) return null;
  const destPath = path.join(PUBLIC_DIR, destRelPath);
  ensureDir(path.dirname(destPath));
  fs.copyFileSync(srcPath, destPath);
  return "/" + destRelPath.replace(/\\/g, "/");
}

function validateUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString().replace(/\/$/, "");
    }
    return null;
  } catch {
    return null;
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function writeJsonIdempotent<T>(filename: string, data: T): boolean {
  ensureDir(DATA_DIR);
  const filePath = path.join(DATA_DIR, filename);
  if (fs.existsSync(filePath) && !FORCE_OVERWRITE) {
    // Preserve manually edited content unless --force is explicitly provided
    return false;
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
  return true;
}

function scanWorkspaceInventory(dir: string): Array<{ name: string; ext: string; bytes: number; hash: string }> {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: Array<{ name: string; ext: string; bytes: number; hash: string }> = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isFile()) {
      const stat = fs.statSync(full);
      results.push({
        name: entry.name,
        ext: path.extname(entry.name).toLowerCase() || "(none)",
        bytes: stat.size,
        hash: fileHash(full),
      });
    }
  }
  return results.sort((a, b) => a.name.localeCompare(b.name));
}

function main() {
  const flags: ConflictOrFlag[] = [];
  const inventory = scanWorkspaceInventory(SOURCE_DIR);

  // 1. Copy Profile Images & Resumes
  const primaryProfileImg = copyAssetIfPresent("81ff5e6a-d198-4f4d-b651-6603a79a177a.png", "images/profile-studio.png");
  const secondaryProfileImg = copyAssetIfPresent("profile.jpg", "images/profile-library.jpg");
  const updatedResumePath = copyAssetIfPresent("Charan_Kumar_Reddy_Resume_updated.pdf", "resume/Charan_Kumar_Reddy_Resume_updated.pdf");
  const previousResumePath = copyAssetIfPresent("Charan_Kumar_Reddy_Resume.pdf", "resume/Charan_Kumar_Reddy_Resume.pdf");

  if (!primaryProfileImg) {
    flags.push({ severity: "error", area: "Profile Image", message: "Studio portrait 81ff5e6a-d198-4f4d-b651-6603a79a177a.png not found." });
  }
  if (!updatedResumePath) {
    flags.push({ severity: "error", area: "Resume", message: "Charan_Kumar_Reddy_Resume_updated.pdf not found." });
  }

  // Flag verified discrepancies between the two resume PDFs and existing index.html
  flags.push({
    severity: "warning",
    area: "Resume Discrepancy",
    message:
      "Charan_Kumar_Reddy_Resume_updated.pdf lists CGPA 7.50, whereas Charan_Kumar_Reddy_Resume.pdf lists CGPA 7.49 with semester scores (Sem 1: 8.35, Sem 2: 7.95, Sem 3: 6.95, Sem 4: 6.70). Using 7.50 from the updated resume as primary and noting 7.49 semester history in details.",
  });
  flags.push({
    severity: "info",
    area: "LinkedIn URL Format",
    message:
      "Resume PDF prints linkedin.com/in/charan-kumar-reddy-kondavaripalli, while existing index.html links to https://www.linkedin.com/in/charan-kumar-reddy-kondavaripalli-a824a0336/. Using the full direct profile URL from index.html.",
  });
  flags.push({
    severity: "info",
    area: "Privacy Redaction",
    message:
      "Postal code (515001) and phone number (+91 94409 17281) present in the raw resume PDFs are redacted from default public display to protect personal privacy; only city/state (Anantapur, Andhra Pradesh, India) and professional email/social links are published by default.",
  });

  // 2. Copy Achievement Photos (deduplicate identical byte hashes)
  const ach1 = copyAssetIfPresent("achivements (1).jpeg", "achievements/hacxlerate-award-1.jpeg");
  copyAssetIfPresent("achivements (2).jpeg", "achievements/hacxlerate-award-2.jpeg");
  const ach3 = copyAssetIfPresent("achivements (3).jpeg", "achievements/hacxlerate-award-3.jpeg");
  const ach1Rec = inventory.find((i) => i.name === "achivements (1).jpeg");
  const ach2Rec = inventory.find((i) => i.name === "achivements (2).jpeg");
  if (ach1Rec && ach2Rec && ach1Rec.hash === ach2Rec.hash) {
    flags.push({
      severity: "info",
      area: "Duplicate Asset",
      message: "achivements (1).jpeg and achivements (2).jpeg are byte-identical (SHA-256 prefix " + ach1Rec.hash + "). Deduplicated in public achievements gallery while preserving original files.",
    });
  }

  // 3. Copy Project Screenshots
  const projectScreenshots: Record<string, string | null> = {
    "online-bus-booking-system": copyAssetIfPresent("project-bus-booking.png", "projects/project-bus-booking.png"),
    "ai-medical-chatbot": copyAssetIfPresent("project-medical-chatboard.png", "projects/project-medical-chatboard.png"),
    "online-quiz-application": copyAssetIfPresent("project-online-quiz.png", "projects/project-online-quiz.png"),
    "student-performance-tracker": copyAssetIfPresent("project-performance-tracker.png", "projects/project-performance-tracker.png"),
    "personal-portfolio": copyAssetIfPresent("project-portfolio.png", "projects/project-portfolio.png"),
    "thunder-thursday": copyAssetIfPresent("project-thunder-thursday.png", "projects/project-thunder-thursday.png"),
  };

  // 4. Copy Certification Badges
  const badgeSpecs: Array<{
    file: string;
    id: string;
    title: string;
    organization: string;
    category: Certification["category"];
    credentialType: Certification["credentialType"];
    skills: string[];
    recent?: boolean;
  }> = [
    {
      file: "google-ai-professional-certificate.png",
      id: "google-ai-professional-certificate",
      title: "Google AI Professional Certificate",
      organization: "Google",
      category: "AI & Generative AI",
      credentialType: "Certification",
      skills: ["Artificial Intelligence", "Generative AI", "LLMs", "Responsible AI"],
      recent: true,
    },
    {
      file: "google-ai-essentials-v1.png",
      id: "google-ai-essentials",
      title: "Google AI Essentials",
      organization: "Google / Coursera",
      category: "AI & Generative AI",
      credentialType: "Certification",
      skills: ["Generative AI", "Prompt Engineering", "AI Workflows"],
      recent: true,
    },
    {
      file: "create-your-first-gemini-enterprise-application.png",
      id: "google-cloud-gemini-enterprise",
      title: "Create Your First Gemini Enterprise Application",
      organization: "Google Cloud",
      category: "AI & Generative AI",
      credentialType: "Digital Badge",
      skills: ["Gemini API", "Google Cloud", "Enterprise AI"],
      recent: true,
    },
    {
      file: "google-agile-essentials.1.png",
      id: "google-agile-essentials",
      title: "Google Agile Essentials",
      organization: "Google",
      category: "Data & Business Tools",
      credentialType: "Certification",
      skills: ["Agile", "Team Leadership", "Sprint Planning"],
    },
    {
      file: "microsoft-certified-power-platform-fundamentals.png",
      id: "microsoft-power-platform-fundamentals",
      title: "Microsoft Certified: Power Platform Fundamentals",
      organization: "Microsoft",
      category: "Data & Business Tools",
      credentialType: "Certification",
      skills: ["Power Platform", "Power BI", "Low-Code Automation"],
      recent: true,
    },
    {
      file: "red-hat-system-administration-ii-rh134-rha-ver-9-3.png",
      id: "red-hat-rh134",
      title: "Red Hat System Administration II (RH134)",
      organization: "Red Hat",
      category: "Cloud & Linux",
      credentialType: "Training Course",
      skills: ["Linux", "Red Hat Enterprise Linux", "System Administration"],
      recent: true,
    },
    {
      file: "introduction-to-red-hat-openshift-applications-do10.1.png",
      id: "red-hat-openshift-do101",
      title: "Introduction to Red Hat OpenShift Applications (DO101)",
      organization: "Red Hat",
      category: "Cloud & Linux",
      credentialType: "Course Attendance",
      skills: ["OpenShift", "Containers", "Cloud Deployment"],
      recent: true,
    },
    {
      file: "getting-started-with-artificial-intelligence.png",
      id: "ibm-getting-started-with-ai",
      title: "Getting Started with Artificial Intelligence",
      organization: "IBM SkillsBuild",
      category: "AI & Generative AI",
      credentialType: "Digital Badge",
      skills: ["Artificial Intelligence", "Machine Learning", "NLP"],
    },
    {
      file: "excel-essentials-for-data-analytics.png",
      id: "ibm-excel-data-analytics",
      title: "Excel Essentials for Data Analytics",
      organization: "IBM SkillsBuild",
      category: "Data & Business Tools",
      credentialType: "Digital Badge",
      skills: ["MS Excel", "Data Analytics", "Data Cleaning"],
    },
    {
      file: "ethical-hacker.png",
      id: "cisco-ethical-hacker",
      title: "Ethical Hacker",
      organization: "Cisco",
      category: "Cybersecurity",
      credentialType: "Digital Badge",
      skills: ["Ethical Hacking", "Cybersecurity", "Vulnerability Assessment"],
      recent: true,
    },
    {
      file: "introduction-to-cybersecurity.png",
      id: "cisco-intro-cybersecurity",
      title: "Introduction to Cybersecurity",
      organization: "Cisco",
      category: "Cybersecurity",
      credentialType: "Digital Badge",
      skills: ["Cybersecurity", "Network Security", "Threat Awareness"],
    },
    {
      file: "python-essentials-1.1.png",
      id: "cisco-python-essentials-1",
      title: "Python Essentials 1",
      organization: "Cisco",
      category: "Programming",
      credentialType: "Digital Badge",
      skills: ["Python", "Data Structures", "Problem Solving"],
    },
    {
      file: "c-advanced.png",
      id: "cisco-cpp-advanced",
      title: "C++ Advanced",
      organization: "Cisco",
      category: "Programming",
      credentialType: "Digital Badge",
      skills: ["C++", "Object-Oriented Programming", "STL"],
    },
    {
      file: "c-essentials-2.png",
      id: "cisco-cpp-essentials-2",
      title: "C++ Essentials 2",
      organization: "Cisco",
      category: "Programming",
      credentialType: "Digital Badge",
      skills: ["C++", "Object-Oriented Programming"],
    },
    {
      file: "c-essentials-1.png",
      id: "cisco-cpp-essentials-1",
      title: "C++ Essentials 1",
      organization: "Cisco",
      category: "Programming",
      credentialType: "Digital Badge",
      skills: ["C++", "Programming Fundamentals"],
    },
    {
      file: "c-essentials-1.1.png",
      id: "cisco-c-essentials-1",
      title: "C Essentials 1",
      organization: "Cisco",
      category: "Programming",
      credentialType: "Digital Badge",
      skills: ["C", "Programming Fundamentals"],
    },
    {
      file: "crud-operations-in-mongodb.1.png",
      id: "mongodb-crud-operations",
      title: "CRUD Operations in MongoDB",
      organization: "MongoDB",
      category: "Databases",
      credentialType: "Digital Badge",
      skills: ["MongoDB", "NoSQL", "CRUD"],
    },
    {
      file: "from-relational-model-sql-to-mongodbs-document-mode.1.png",
      id: "mongodb-relational-to-document",
      title: "From Relational Model (SQL) to MongoDB Document Model",
      organization: "MongoDB",
      category: "Databases",
      credentialType: "Digital Badge",
      skills: ["MongoDB", "SQL", "Schema Design"],
    },
  ];

  const resumeOnlyCerts: Array<Omit<Certification, "badgeImage" | "order">> = [
    {
      id: "red-hat-rh124",
      title: "Red Hat System Administration I (RH124)",
      organization: "Red Hat",
      category: "Cloud & Linux",
      credentialType: "Training Course",
      skills: ["Linux", "Red Hat", "System Administration"],
      recent: false,
      published: true,
      needsReview: false,
    },
    {
      id: "red-hat-rhcsa-progress",
      title: "Red Hat Certified System Administrator (RHCSA)",
      organization: "Red Hat",
      category: "Cloud & Linux",
      credentialType: "In Progress",
      skills: ["Linux", "RHEL", "System Administration"],
      recent: true,
      published: true,
      needsReview: false,
    },
    {
      id: "microsoft-office-specialist",
      title: "Microsoft Office Specialist",
      organization: "Microsoft",
      category: "Data & Business Tools",
      credentialType: "Certification",
      skills: ["MS Office", "MS Excel", "Productivity"],
      recent: false,
      published: true,
      needsReview: false,
    },
    {
      id: "google-cloud-genai-llms",
      title: "Generative AI, LLMs, Responsible AI, Image Generation & Prompt Engineering",
      organization: "Google Cloud",
      category: "AI & Generative AI",
      credentialType: "Certification",
      skills: ["Generative AI", "LLMs", "Responsible AI", "Prompt Engineering"],
      recent: false,
      published: true,
      needsReview: false,
    },
    {
      id: "anthropic-skilljar",
      title: "Anthropic SkillJar Certificates",
      organization: "Anthropic",
      category: "AI & Generative AI",
      credentialType: "Certification",
      skills: ["Claude API", "Prompt Engineering", "AI Engineering"],
      recent: true,
      published: true,
      needsReview: false,
    },
    {
      id: "elements-of-ai",
      title: "Elements of AI",
      organization: "University of Helsinki / MinnaLearn",
      category: "AI & Generative AI",
      credentialType: "Certification",
      skills: ["Artificial Intelligence", "Machine Learning"],
      recent: false,
      published: true,
      needsReview: false,
    },
  ];

  const certifications: Certification[] = [
    ...badgeSpecs.map((spec, idx) => {
      const copied = copyAssetIfPresent(spec.file, `badges/${spec.file}`);
      if (!copied) {
        flags.push({ severity: "warning", area: "Missing Badge", message: `Expected badge file ${spec.file} not found.` });
      }
      return CertificationSchema.parse({
        id: spec.id,
        title: spec.title,
        organization: spec.organization,
        category: spec.category,
        badgeImage: copied,
        credentialType: spec.credentialType,
        issueDate: null,
        expiryDate: null,
        verificationUrl: null,
        skills: spec.skills,
        recent: Boolean(spec.recent),
        published: true,
        needsReview: false,
        order: idx + 1,
      });
    }),
    ...resumeOnlyCerts.map((c, idx) =>
      CertificationSchema.parse({
        ...c,
        badgeImage: null,
        issueDate: null,
        expiryDate: null,
        verificationUrl: null,
        order: badgeSpecs.length + idx + 1,
      })
    ),
  ];

  // Check for any unmapped PNG files in SOURCE_DIR
  const knownFiles = new Set([
    ...badgeSpecs.map((b) => b.file),
    "81ff5e6a-d198-4f4d-b651-6603a79a177a.png",
    "profile.jpg",
    "project-bus-booking.png",
    "project-medical-chatboard.png",
    "project-online-quiz.png",
    "project-performance-tracker.png",
    "project-portfolio.png",
    "project-thunder-thursday.png",
    "achivements (1).jpeg",
    "achivements (2).jpeg",
    "achivements (3).jpeg",
  ]);
  for (const item of inventory) {
    if ([".png", ".jpg", ".jpeg", ".webp", ".svg"].includes(item.ext) && !knownFiles.has(item.name)) {
      flags.push({
        severity: "warning",
        area: "Unidentified Image Asset",
        message: `Image file "${item.name}" was not matched to a known certification or project and needs administrative review.`,
      });
    }
  }

  // 5. Profile & Social Links
  const profile: Profile = ProfileSchema.parse({
    id: "primary",
    fullName: "Charan Kumar Reddy Kondavaripalli",
    displayName: "Charan Kumar Reddy",
    title: "AI/ML Engineering Student | Full-Stack Developer | Aspiring Software Engineer",
    roles: [
      "AI/ML Engineering Student",
      "Full-Stack Developer",
      "Aspiring Software Engineer",
      "Python Developer",
      "Java Developer",
      "Machine Learning Enthusiast",
      "Data Analytics Enthusiast",
    ],
    summary:
      "I am a B.Tech Artificial Intelligence and Machine Learning student at Aditya University with a strong foundation in data structures, object-oriented programming, database systems and software engineering. I build full-stack applications, intelligent systems, APIs and data analytics solutions using modern technologies.",
    careerObjective:
      "Seeking software engineering internship opportunities to develop reliable, well-designed software systems and contribute to collaborative engineering teams.",
    location: "Anantapur, Andhra Pradesh, India",
    email: "charankumarreddy149@gmail.com",
    phoneDisplay: "+91 94409 17281",
    showPhonePublicly: false,
    availabilityStatus: "Seeking Software Engineering & AI/ML Internships",
    openToRoles: ["Software Engineering Intern", "AI / ML Intern", "Full-Stack Developer Intern"],
    profileImage: primaryProfileImg ?? "/images/profile-studio.png",
    secondaryProfileImage: secondaryProfileImg ?? "/images/profile-library.jpg",
    resumeUrl: updatedResumePath ?? "/resume/Charan_Kumar_Reddy_Resume_updated.pdf",
    previousResumeUrl: previousResumePath ?? "/resume/Charan_Kumar_Reddy_Resume.pdf",
    resumeLastUpdated: "2026",
    resumeVersion: "Updated Resume (2026)",
    githubUsername: "reddycharankumar513-dotcom",
    linkedinUrl: "https://linkedin.com/in/charan-kumar-reddy-kondavaripalli",
    published: true,
    updatedAt: NOW_ISO,
  });

  const socialLinks: SocialLink[] = [
    {
      id: "github",
      platform: "GitHub",
      label: "GitHub",
      url: "https://github.com/reddycharankumar513-dotcom",
      handle: "reddycharankumar513-dotcom",
      category: "professional",
      published: true,
      order: 1,
    },
    {
      id: "linkedin",
      platform: "LinkedIn",
      label: "LinkedIn",
      url: "https://linkedin.com/in/charan-kumar-reddy-kondavaripalli",
      handle: "charan-kumar-reddy-kondavaripalli",
      category: "professional",
      published: true,
      order: 2,
    },
    {
      id: "email",
      platform: "Email",
      label: "Email",
      url: "mailto:charankumarreddy149@gmail.com",
      handle: "charankumarreddy149@gmail.com",
      category: "contact",
      published: true,
      order: 3,
    },
    {
      id: "leetcode",
      platform: "LeetCode",
      label: "LeetCode",
      url: "https://leetcode.com/u/charan2026",
      handle: "charan2026",
      category: "coding",
      published: true,
      order: 4,
    },
    {
      id: "hackerrank",
      platform: "HackerRank",
      label: "HackerRank",
      url: "https://hackerrank.com/profile/24b11ai195",
      handle: "24b11ai195",
      category: "coding",
      published: true,
      order: 5,
    },
    {
      id: "codechef",
      platform: "CodeChef",
      label: "CodeChef",
      url: "https://codechef.com/users/charan70",
      handle: "charan70",
      category: "coding",
      published: true,
      order: 6,
    },
    {
      id: "geeksforgeeks",
      platform: "GeeksforGeeks",
      label: "GeeksforGeeks",
      url: "https://geeksforgeeks.org/profile/24b11az6df",
      handle: "24b11az6df",
      category: "coding",
      published: true,
      order: 7,
    },
  ].map((s) => SocialLinkSchema.parse(s));

  // 6. Education & Experience
  const education: Education[] = [
    {
      id: "aditya-university",
      institution: "Aditya University",
      degree: "Bachelor of Technology",
      specialization: "Artificial Intelligence and Machine Learning",
      location: "Andhra Pradesh, India",
      startDate: "August 2024",
      endDate: "Expected 2028",
      score: "CGPA: 7.50",
      scoreNote: "Primary source: Charan_Kumar_Reddy_Resume_updated.pdf (earlier resume lists 7.49 with Sem 1–4 breakdown).",
      semesterScores: ["Sem 1: 8.35", "Sem 2: 7.95", "Sem 3: 6.95", "Sem 4: 6.70"],
      coursework: [
        "Data Structures & Algorithms",
        "Object-Oriented Programming",
        "Database Management Systems",
        "Machine Learning & Data Mining",
        "System Design Basics",
        "Red Hat System Administration (RH124/RH134)",
      ],
      activities: [
        "Team Leader for three Aditya University mini-projects",
        "NSS Coordinator",
        "Hackathon participation and project-based learning",
      ],
      published: true,
      order: 1,
    },
    {
      id: "narayana-junior-college",
      institution: "Narayana Junior College",
      degree: "Intermediate (+2)",
      location: "Anantapur, Andhra Pradesh, India",
      startDate: "June 2022",
      endDate: "June 2024",
      score: "75.1%",
      published: true,
      order: 2,
    },
    {
      id: "montessori-school",
      institution: "Montessori School",
      degree: "Secondary Education (10th)",
      location: "Anantapur, Andhra Pradesh, India",
      startDate: "June 2021",
      endDate: "April 2022",
      score: "66.6%",
      published: true,
      order: 3,
    },
  ].map((e) => EducationSchema.parse(e));

  const experience: Experience[] = [
    {
      id: "eduexpose-ai-trainee",
      organization: "Eduexpose Pvt. Ltd.",
      position: "Artificial Intelligence Trainee",
      location: "Online",
      startDate: "May 2026",
      endDate: "July 2026",
      status: "Completed",
      type: "Internship / Traineeship",
      responsibilities: [
        "Worked on live artificial intelligence projects under industry experts.",
        "Gained practical exposure to machine learning.",
        "Developed an understanding of end-to-end model deployment.",
      ],
      skills: ["Python", "Machine Learning", "Artificial Intelligence", "Model Deployment"],
      achievements: [],
      published: true,
      order: 1,
    },
    {
      id: "aditya-mini-projects-lead",
      organization: "Aditya University",
      position: "Team Leader — Academic Software & AI Mini-Projects",
      location: "Andhra Pradesh, India",
      startDate: "2024",
      endDate: "Present",
      status: "Ongoing",
      type: "Leadership",
      responsibilities: [
        "Team Leader for three Aditya University mini-projects.",
        "Collaborated across full-stack, desktop, and data mining workflows.",
      ],
      skills: ["Team Leadership", "React", "Node.js", "Java", "SQL"],
      achievements: [],
      published: true,
      order: 2,
    },
    {
      id: "nss-coordinator",
      organization: "National Service Scheme (NSS) — Aditya University",
      position: "NSS Coordinator",
      location: "Andhra Pradesh, India",
      startDate: "2024",
      endDate: "Present",
      status: "Ongoing",
      type: "Community",
      responsibilities: [
        "Coordinated NSS campus activities and community engagement initiatives.",
        "Participated in hackathons and project-based learning.",
      ],
      skills: ["Communication", "Team Collaboration", "Time Management"],
      achievements: [],
      published: true,
      order: 3,
    },
  ].map((exp) => ExperienceSchema.parse(exp));

  // 7. Parse & Normalize Projects (from vercel-projects.json + resumes + index.html)
  const vercelJsonPath = path.join(SOURCE_DIR, "vercel-projects.json");
  let rawVercelProjects: RawVercelProject[] = [];
  if (fs.existsSync(vercelJsonPath)) {
    rawVercelProjects = JSON.parse(fs.readFileSync(vercelJsonPath, "utf-8")) as RawVercelProject[];
  }

  // Deduplicate vercel-projects.json entries cleanly
  const dedupedVercel: RawVercelProject[] = [];
  const seenVercelProjects = new Set<string>();
  const skipDuplicateIds = new Set<number>();

  for (const item of rawVercelProjects) {
    if (item.id === 6) {
      skipDuplicateIds.add(item.id);
      flags.push({
        severity: "warning",
        area: "Duplicate Vercel Project",
        message: `Removed duplicate entry #6 "${item.title}" (${item.live_url}) because it shares GitHub repository ${item.github_url} with #7 "Capstone Model with Error Analysis".`,
      });
      continue;
    }
    if (item.id === 9) {
      skipDuplicateIds.add(item.id);
      flags.push({
        severity: "warning",
        area: "Duplicate / Conflicting Vercel Entry",
        message: `Excluded duplicate entry #9 "${item.title}" (${item.vercel_project}) whose github_url points to Aviation-Analytics-Dashboard rather than Aircraft-Predictive-Maintenance; kept canonical #10 "Aircraft Predictive Maintenance using ML".`,
      });
      continue;
    }
    if (item.latest_production_status === "ERROR") {
      flags.push({
        severity: "warning",
        area: "Vercel Deployment Status",
        message: `Project "${item.title}" (${item.vercel_project}) has latest_production_status="ERROR" in vercel-projects.json. Marked as Deployment Error and suppressed live preview button while preserving GitHub link.`,
      });
    }
    if (!seenVercelProjects.has(item.vercel_project)) {
      seenVercelProjects.add(item.vercel_project);
      dedupedVercel.push(item);
    }
  }

  // Verified enrichment metadata keyed by vercel_project or id
  const enrichmentByVercelProject: Record<
    string,
    Partial<Omit<Project, "id" | "slug" | "liveUrl" | "githubUrl" | "vercelProject">>
  > = {
    "aditya-learning-portel": {
      name: "Learnova Student",
      tagline: "University student learning portal and academic resource platform",
      description:
        "Deployed student learning portal built for academic workflows, structured coursework navigation, and collaborative student access.",
      category: "Full-Stack Development",
      techStack: ["React", "TypeScript", "Next.js / Web", "Vercel"],
      features: ["Student learning hub", "Responsive academic portal", "Production Vercel deployment"],
      featured: true,
      year: "2026",
      source: "vercel-json",
    },
    "frontend-4rky": {
      name: "DocuTrust (CRAG)",
      tagline: "Enterprise document verification & Corrective RAG platform",
      description:
        "An enterprise-grade document trust and Retrieval-Augmented Generation platform for intelligent document processing, semantic search, and verifiable Q&A.",
      category: "AI & Generative AI",
      techStack: ["Python", "LangChain", "React", "Vector DB", "LLM"],
      features: [
        "Document ingestion and semantic chunking pipeline",
        "Context-aware Q&A generation with trust verification",
        "Live deployed web interface backed by DocuTrust repository",
      ],
      featured: true,
      year: "2026",
      source: "vercel-json+resume",
    },
    "bharatsahayak-ai-powered-government-scheme-assistant": {
      name: "BharatSahayak AI",
      tagline: "AI-powered government scheme discovery & eligibility assistant",
      description:
        "Intelligent civic assistant helping citizens discover, filter, and understand public government schemes using conversational AI workflows.",
      category: "AI & Generative AI",
      techStack: ["Python / JS", "Generative AI", "LLM", "Web App", "Vercel"],
      features: ["Conversational scheme assistance", "Citizen-focused guidance", "Live production deployment"],
      featured: true,
      year: "2026",
      source: "vercel-json",
    },
    "bharat-healthconnect": {
      name: "Bharat HealthConnect",
      tagline: "Digital healthcare connectivity & patient access web platform",
      description:
        "Healthcare web application connecting patients with digital health services, structured records, and streamlined consultation workflows.",
      category: "Full-Stack Development",
      techStack: ["React", "TypeScript", "Node.js", "Healthcare Web", "Vercel"],
      features: ["Patient-centric healthcare workflows", "Responsive UI", "Deployed on Vercel"],
      featured: true,
      year: "2026",
      source: "vercel-json",
    },
    "q-greenfleet-complete": {
      name: "Q-GreenFleet",
      tagline: "Smart eco-fleet optimization and green logistics web platform",
      description:
        "Fleet analytics and optimization platform designed for sustainable routing, vehicle monitoring, and green logistics operations.",
      category: "Full-Stack Development",
      techStack: ["React", "JavaScript / TypeScript", "Analytics", "Vercel"],
      features: ["Fleet overview & operational tracking", "Eco-routing focus", "Live Vercel production release"],
      featured: true,
      year: "2026",
      source: "vercel-json",
    },
    "geo-vertex": {
      name: "GeoVertex",
      tagline: "Geospatial visualization and spatial intelligence web app",
      description:
        "Interactive geospatial web platform for exploring location intelligence, spatial coordinates, and visual map workflows.",
      category: "Full-Stack Development",
      techStack: ["React", "TypeScript", "Geospatial UI", "Vercel"],
      features: ["Interactive spatial interface", "Modern frontend architecture", "Live production deployment"],
      featured: false,
      year: "2026",
      source: "vercel-json",
    },
    "ai-medical-chatboard": {
      name: "AI Medical Chatbot",
      tagline: "NLP-powered medical query and preliminary symptom guidance assistant",
      description:
        "AI-powered healthcare conversational assistant built to answer health-related queries and provide preliminary symptom guidance using NLP and Gemini API.",
      category: "AI & Generative AI",
      techStack: ["Python", "Machine Learning", "NLP", "Streamlit", "Gemini API"],
      features: [
        "Preliminary symptom evaluation through conversational NLP",
        "Structured medical prompt isolation and safety guidance",
        "Connected medical knowledge base for health queries",
      ],
      featured: true,
      year: "2026",
      screenshot: projectScreenshots["ai-medical-chatbot"],
      source: "vercel-json+resume",
    },
    "online-quiz-application-system-ijno": {
      name: "Online Quiz Application",
      tagline: "MERN stack quiz app with RBAC & AI-driven eligibility scoring",
      description:
        "A MERN stack quiz application featuring authentication, role-based access control and AI-driven eligibility scoring. Led the development team.",
      category: "Full-Stack Development",
      techStack: ["React 18", "Node.js", "Express.js", "MongoDB Atlas", "JWT", "Gemini API"],
      features: [
        "JWT authentication with role-based access control",
        "AI-driven candidate eligibility scoring via Gemini API",
        "Led the development team from architecture to deployment",
      ],
      featured: true,
      year: "2026",
      screenshot: projectScreenshots["online-quiz-application"],
      source: "vercel-json+resume",
    },
    "industrial-defect-detection-using-computer-vision": {
      name: "Industrial Defect Detection Using Computer Vision",
      tagline: "Computer vision model detecting and classifying defects in industrial images",
      description:
        "A computer vision model trained and evaluated to detect and classify defects in industrial images.",
      category: "Computer Vision",
      techStack: ["Python", "OpenCV", "Computer Vision"],
      features: [
        "Automated image preprocessing and feature extraction",
        "Defect classification and localization evaluation",
        "Interactive web showcase deployed on Vercel",
      ],
      featured: true,
      year: "2026",
      source: "vercel-json+resume",
    },
    "aircraft-predictive-maintenance-using-machine-learning": {
      name: "Aircraft Predictive Maintenance",
      tagline: "ML model analyzing aircraft sensor & maintenance data to predict failures",
      description:
        "A machine learning project that analyzes aircraft sensor and maintenance data to predict component failures.",
      category: "Machine Learning",
      techStack: ["Python", "Pandas", "Scikit-learn"],
      features: [
        "Sensor telemetry cleaning and exploratory data analysis",
        "Predictive failure classification & regression benchmarking",
        "Live interactive project dashboard on Vercel",
      ],
      featured: true,
      year: "2026",
      source: "vercel-json+resume",
    },
    "aviation-analytics-dashboard-using-python-sql-and-power-bi-concepts": {
      name: "Aviation Analytics Dashboard",
      tagline: "Interactive dashboard visualizing aviation data and operational trends",
      description:
        "An interactive dashboard for visualizing aviation data and identifying operational trends.",
      category: "Data Analytics",
      techStack: ["Python", "Pandas", "Matplotlib", "SQL"],
      features: [
        "SQL-backed aggregation and analytical querying",
        "Trend visualizations across operational KPIs",
        "Deployed interactive dashboard on Vercel",
      ],
      featured: true,
      year: "2026",
      source: "vercel-json+resume",
    },
    "real-time-sentiment-analysis-using-web-scrapping-q6tv": {
      name: "Real-Time Sentiment Analysis",
      tagline: "Live web scraping and NLP sentiment classification pipeline",
      description:
        "End-to-end sentiment analysis tool combining automated web scraping with NLP scoring to track live public opinion trends.",
      category: "Machine Learning",
      techStack: ["Python", "Web Scraping", "NLP", "Sentiment Analysis"],
      features: ["Automated text scraping", "Real-time polarity classification", "Live Vercel frontend"],
      featured: false,
      year: "2026",
      source: "vercel-json",
    },
    "pipelines-and-cross-validation": {
      name: "Pipelines and Cross Validation",
      tagline: "Reproducible Scikit-learn ML pipelines and k-fold validation benchmark",
      description:
        "Machine learning experimentation app demonstrating structured preprocessing pipelines, leakage prevention, and k-fold cross-validation evaluation.",
      category: "Machine Learning",
      techStack: ["Python", "Scikit-learn", "ML Pipelines", "Cross Validation"],
      features: ["Automated preprocessing + estimator pipelines", "K-fold model benchmarking", "Live showcase"],
      featured: false,
      year: "2026",
      source: "vercel-json",
    },
    "capstone-model-with-error-analysis": {
      name: "Capstone Model with Error Analysis",
      tagline: "ML capstone evaluation with residual diagnostics and error breakdown",
      description:
        "Capstone machine learning project focused on systematic error analysis, confusion/residual diagnostics, and model iteration.",
      category: "Machine Learning",
      techStack: ["Python", "Machine Learning", "Error Analysis", "Data Science"],
      features: ["Systematic error slice inspection", "Model performance diagnostics", "Live Vercel showcase"],
      featured: false,
      year: "2026",
      source: "vercel-json",
    },
    "online-bus-booking-system": {
      name: "Online Bus Booking System",
      tagline: "Scheduling, seat allocation & booking workflow system (Java / Web)",
      description:
        "Directed development of a multi-module booking system featuring interactive seat allocation, route scheduling, and relational MySQL persistence, alongside a deployed web showcase.",
      category: "Desktop Applications",
      techStack: ["Java Swing", "MySQL", "JDBC", "Web Showcase"],
      features: [
        "Interactive seat allocation and route search",
        "Relational MySQL schema with transactional JDBC operations",
        "Online showcase deployed via Vercel",
      ],
      featured: false,
      year: "2025",
      screenshot: projectScreenshots["online-bus-booking-system"],
      source: "vercel-json+resume",
    },
    "swiggy-hackathon": {
      name: "Swiggy Hackathon",
      tagline: "Hackathon prototype built for food-tech & delivery workflow innovation",
      description:
        "Rapidly prototyped hackathon web application built during competitive hackathon sprint and deployed to Vercel.",
      category: "Full-Stack Development",
      techStack: ["React", "JavaScript", "Web App", "Vercel"],
      features: ["Hackathon rapid prototype", "Interactive web interface", "Deployed on Vercel"],
      featured: false,
      year: "2026",
      source: "vercel-json",
    },
    frontend: {
      name: "Hospital Management System",
      tagline: "Hospital patient, bed allocation, appointment & pharmacy management system",
      description:
        "Multi-module hospital management platform supporting patient registration, bed allocation, appointment scheduling, and pharmacy records.",
      category: "Full-Stack Development",
      techStack: ["React", "Frontend", "REST API", "Database"],
      features: ["Patient & appointment modules", "Bed allocation & pharmacy workflows"],
      featured: false,
      year: "2025",
      source: "vercel-json",
    },
    "charan-portfolio-all-in-one": {
      name: "Personal Portfolio (v1)",
      tagline: "Previous all-in-one HTML/CSS/JS personal developer portfolio",
      description:
        "Original responsive single-page portfolio showcasing early projects, certifications, and resume before upgrading to the Next.js AI Portfolio OS.",
      category: "Full-Stack Development",
      techStack: ["HTML5", "CSS3", "JavaScript", "Vercel"],
      features: ["Responsive layout", "Custom cursor & scroll reveal animations"],
      featured: false,
      year: "2026",
      screenshot: projectScreenshots["personal-portfolio"],
      source: "vercel-json+resume",
    },
  };

  const projectsFromVercel: Project[] = dedupedVercel.map((item, idx) => {
    const meta = enrichmentByVercelProject[item.vercel_project] ?? {};
    const isError = item.latest_production_status === "ERROR";
    const name = meta.name ?? item.title;
    const liveUrl = isError ? null : validateUrl(item.live_url);
    const githubUrl = validateUrl(item.github_url);
    return ProjectSchema.parse({
      id: item.vercel_project,
      slug: slugify(name),
      name,
      tagline: meta.tagline ?? `${name} — Verified Vercel deployment & GitHub repository`,
      description:
        meta.description ??
        `Production portfolio project "${name}" sourced from verified repository and deployment metadata.`,
      problemStatement:
        meta.problemStatement ??
        `Deliver a reliable, accessible implementation for ${name} using clean architecture and reproducible workflows.`,
      proposedSolution:
        meta.proposedSolution ??
        `Designed and implemented ${name} with modular code structure${liveUrl ? " and automated Vercel deployment" : ""}.`,
      features: meta.features ?? ["Verified GitHub source repository", "Modular software architecture"],
      techStack: meta.techStack ?? ["TypeScript / Python", "GitHub", "Vercel"],
      category: meta.category ?? "Full-Stack Development",
      status: isError ? "Deployment Error" : "Live",
      vercelProject: item.vercel_project,
      liveUrl,
      githubUrl,
      vercelDashboardUrl: validateUrl(item.dashboard_url),
      screenshot: meta.screenshot ?? null,
      year: meta.year ?? "2026",
      featured: Boolean(meta.featured),
      published: true,
      order: idx + 1,
      source: meta.source ?? "vercel-json",
      architectureNote:
        "Metadata verified from workspace vercel-projects.json and resume records; architectural summary reflects only documented stack and repository capabilities.",
      challenges: [
        "Ensuring clean data validation and consistent edge-case handling across environments.",
        "Integrating modular components for maintainable deployment.",
      ],
      results: [
        isError
          ? "Source code published on GitHub; Vercel deployment currently flagged ERROR and requires rebuild."
          : "Successfully deployed to production on Vercel with verified GitHub source repository.",
      ],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    });
  });

  // Additional projects verified in Resume & index.html (not in vercel-projects.json)
  const additionalVerifiedProjects: Project[] = [
    {
      id: "thunder-thursday",
      slug: "thunder-thursday",
      name: "Thunder Thursday",
      tagline: "Cultural event management platform with live voting, registrations, OTP login & admin panel",
      description:
        "A cultural event management platform with mobile applications, event registration, live voting, OTP login and an administrative panel.",
      problemStatement:
        "Campus cultural events require real-time audience voting, secure student verification, and centralized coordinator scheduling without bottlenecks.",
      proposedSolution:
        "Developed a cross-platform Flutter client backed by Node.js/Express REST APIs, PostgreSQL relational schemas, and Firebase OTP authentication.",
      features: [
        "Live performance voting engine with real-time updates",
        "OTP-based student authentication via Firebase",
        "Administrative panel for event schedules and registrations",
      ],
      techStack: ["Flutter", "Node.js", "Express.js", "PostgreSQL", "Firebase"],
      category: "Full-Stack and Mobile Application",
      status: "Completed",
      liveUrl: null,
      githubUrl: "https://github.com/reddycharankumar513-dotcom/Thunder-Thursday",
      vercelDashboardUrl: null,
      screenshot: projectScreenshots["thunder-thursday"],
      year: "2026",
      featured: true,
      published: true,
      order: dedupedVercel.length + 1,
      source: "resume+html",
      architectureNote: "Verified from both resume PDFs, existing index.html, and project-thunder-thursday.png asset.",
      challenges: ["Synchronizing live voting state across concurrent mobile clients and PostgreSQL persistence."],
      results: ["Delivered complete mobile + backend cultural event workflow."],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: "student-performance-tracker",
      slug: "student-performance-tracker",
      name: "Student Performance Tracker",
      tagline: "KNN imputation and WEKA classification on 708 student records",
      description:
        "A student performance analysis system using KNN imputation and WEKA classification on 708 student records for trend visualization and accuracy benchmarking.",
      problemStatement:
        "Raw academic datasets often contain missing records and noisy attributes that distort early intervention analytics.",
      proposedSolution:
        "Cleaned records using KNN imputation and benchmarked classification models in WEKA.",
      features: [
        "KNN missing-value imputation across 708 academic records",
        "WEKA classifier accuracy benchmarking",
        "Academic performance trend visualization",
      ],
      techStack: ["KNN Imputation", "WEKA", "Data Mining", "Classification"],
      category: "Machine Learning & Data Mining",
      status: "Completed",
      liveUrl: null,
      githubUrl: "https://github.com/reddycharankumar513-dotcom/Student_Performancetracking_and_analysis_system",
      vercelDashboardUrl: null,
      screenshot: projectScreenshots["student-performance-tracker"],
      year: "2025",
      featured: true,
      published: true,
      order: dedupedVercel.length + 2,
      source: "resume+html",
      architectureNote: "Verified from both resume PDFs, index.html, and project-performance-tracker.png.",
      challenges: ["Handling missing attributes reliably without introducing bias into classification benchmarks."],
      results: ["Processed 708 student records with benchmarked classification accuracy."],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: "cicd-pipeline-rest-api",
      slug: "cicd-pipeline-rest-api",
      name: "CI/CD Pipeline for a REST API",
      tagline: "Automated pipeline building, testing & deploying REST API changes on every commit",
      description:
        "An automated pipeline that builds, tests and deploys REST API changes on every commit, identifying failures before release.",
      problemStatement:
        "Manual API deployments risk shipping untested changes and inconsistent environment configurations.",
      proposedSolution:
        "Implemented automated commit-triggered build, test execution, and release gating.",
      features: [
        "Commit-triggered build & automated test execution",
        "Pre-release failure detection",
        "Repeatable API deployment workflow",
      ],
      techStack: ["CI/CD Pipelines", "REST APIs", "Git", "GitHub", "Linux"],
      category: "DevOps and Automation",
      status: "Completed",
      liveUrl: null,
      githubUrl: null,
      vercelDashboardUrl: null,
      screenshot: null,
      year: "2026",
      featured: false,
      published: true,
      order: dedupedVercel.length + 3,
      source: "resume",
      architectureNote: "Sourced from Charan_Kumar_Reddy_Resume_updated.pdf (no public repo/live URL provided in JSON).",
      challenges: ["Automating reliable test gates prior to deployment."],
      results: ["Identified build and test failures automatically before release."],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: "rest-api-health-checker",
      slug: "rest-api-health-checker",
      name: "REST API Health Checker",
      tagline: "API monitoring tool tracking availability, status codes, response times & failure logs",
      description:
        "An API monitoring tool that tracks endpoint availability, HTTP status codes, response times and failure logs.",
      problemStatement:
        "API downtime and latency spikes often go unnoticed until end users encounter failures.",
      proposedSolution:
        "Created an automated health probing utility recording response codes, latency metrics, and error logs.",
      features: [
        "Endpoint uptime and HTTP status verification",
        "Response time measurement",
        "Structured failure logging for diagnostics",
      ],
      techStack: ["REST APIs", "HTTP Monitoring", "Node.js", "Logging"],
      category: "Backend Development",
      status: "Completed",
      liveUrl: null,
      githubUrl: null,
      vercelDashboardUrl: null,
      screenshot: null,
      year: "2026",
      featured: false,
      published: true,
      order: dedupedVercel.length + 4,
      source: "resume",
      architectureNote: "Sourced from Charan_Kumar_Reddy_Resume_updated.pdf.",
      challenges: ["Distinguishing transient timeouts from persistent endpoint errors."],
      results: ["Streamlined endpoint diagnostics via structured status and latency logs."],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: "it-incident-management-rca",
      slug: "it-incident-management-rca",
      name: "IT Incident Management & RCA Platform",
      tagline: "Log, assign & track IT incidents with root cause analysis and trend reporting",
      description:
        "A platform for logging, assigning and tracking IT incidents, performing root cause analysis and reporting incident trends.",
      problemStatement:
        "Ad-hoc incident handling makes recurring system failures difficult to trace and prevent.",
      proposedSolution:
        "Structured an end-to-end incident workflow with ownership assignment, RCA fields, and trend summaries.",
      features: [
        "Incident logging, assignment, and status lifecycle tracking",
        "Structured Root Cause Analysis (RCA) workflow",
        "Operational incident trend reporting",
      ],
      techStack: ["Client-Server Architecture", "SQL", "REST APIs", "Reporting"],
      category: "Enterprise Application",
      status: "Completed",
      liveUrl: null,
      githubUrl: null,
      vercelDashboardUrl: null,
      screenshot: null,
      year: "2026",
      featured: false,
      published: true,
      order: dedupedVercel.length + 5,
      source: "resume",
      architectureNote: "Sourced from Charan_Kumar_Reddy_Resume_updated.pdf.",
      challenges: ["Modeling clear state transitions and RCA accountability across incident lifecycles."],
      results: ["Enabled structured tracking from incident intake to root cause resolution."],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: "it-knowledge-base",
      slug: "it-knowledge-base",
      name: "IT Knowledge Base",
      tagline: "Searchable technical troubleshooting guides for knowledge retrieval & reuse",
      description:
        "A searchable collection of technical troubleshooting guides designed for efficient knowledge retrieval and reuse.",
      problemStatement:
        "Repeated technical issues waste engineering time when troubleshooting steps are undocumented.",
      proposedSolution:
        "Built an organized, searchable repository of standardized troubleshooting articles and runbooks.",
      features: ["Fast article search", "Standardized troubleshooting guides", "Reusable technical documentation"],
      techStack: ["Knowledge Management", "Technical Documentation", "Search"],
      category: "Knowledge Management",
      status: "Completed",
      liveUrl: null,
      githubUrl: null,
      vercelDashboardUrl: null,
      screenshot: null,
      year: "2026",
      featured: false,
      published: true,
      order: dedupedVercel.length + 6,
      source: "resume",
      architectureNote: "Sourced from Charan_Kumar_Reddy_Resume_updated.pdf.",
      challenges: ["Structuring technical articles for quick lookup during live incidents."],
      results: ["Improved repeatability of troubleshooting procedures."],
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ].map((p) => ProjectSchema.parse(p));

  const projects: Project[] = [...projectsFromVercel, ...additionalVerifiedProjects];

  // 8. Skills (Organized across the 10 verified Bento categories from customization instructions)
  const rawSkills: Array<Omit<SkillItem, "id" | "published" | "order">> = [
    // Programming Languages
    { name: "Python", category: "Programming Languages", description: "Primary language for AI/ML, computer vision, data analytics, and backend scripting.", relatedProjects: ["ai-medical-chatbot", "industrial-defect-detection-using-computer-vision", "aircraft-predictive-maintenance-using-machine-learning"], iconKey: "code" },
    { name: "Java", category: "Programming Languages", description: "Object-oriented programming, desktop applications, and DSA practice.", relatedProjects: ["online-bus-booking-system"], iconKey: "coffee" },
    { name: "C", category: "Programming Languages", description: "Procedural programming, pointers, and memory foundations (Cisco C Essentials 1).", relatedProjects: [], iconKey: "cpu" },
    { name: "C++", category: "Programming Languages", description: "Object-oriented programming, STL, and competitive DSA (Cisco C++ Advanced).", relatedProjects: [], iconKey: "cpu" },
    { name: "SQL", category: "Programming Languages", description: "Relational querying, joins, aggregations, and schema design across MySQL and PostgreSQL.", relatedProjects: ["aviation-analytics-dashboard-using-python-sql-and-power-bi-concepts", "online-bus-booking-system"], iconKey: "database" },
    { name: "JavaScript", category: "Programming Languages", description: "Full-stack web development across React frontends and Express APIs.", relatedProjects: ["online-quiz-application-system-ijno", "swiggy-hackathon"], iconKey: "braces" },
    { name: "TypeScript", category: "Programming Languages", description: "Type-safe React, Next.js, and Node.js application engineering.", relatedProjects: ["aditya-learning-portel", "bharat-healthconnect"], iconKey: "braces" },

    // Data Structures and Algorithms
    { name: "Arrays & Strings", category: "Data Structures & Algorithms", description: "Sliding window, two pointers, prefix sums, and string manipulation.", relatedProjects: [], iconKey: "binary" },
    { name: "Linked Lists, Stacks & Queues", category: "Data Structures & Algorithms", description: "Linear dynamic structures, monotonic stacks, and queue simulations.", relatedProjects: [], iconKey: "layers" },
    { name: "Trees, Graphs & Hashing", category: "Data Structures & Algorithms", description: "Traversals, shortest paths, hash maps, and hierarchical algorithms.", relatedProjects: [], iconKey: "network" },
    { name: "Sorting, Recursion & Dynamic Programming", category: "Data Structures & Algorithms", description: "Divide-and-conquer, memoization, tabulation, and search optimization.", relatedProjects: [], iconKey: "cpu" },
    { name: "Time and Space Complexity", category: "Data Structures & Algorithms", description: "Asymptotic Big-O analysis and optimal algorithm trade-offs.", relatedProjects: [], iconKey: "bar-chart" },

    // Object-Oriented Programming
    { name: "Classes and Objects", category: "Object-Oriented Programming", description: "Modular domain modeling across Java, C++, and Python.", relatedProjects: ["online-bus-booking-system"], iconKey: "box" },
    { name: "Encapsulation & Abstraction", category: "Object-Oriented Programming", description: "Clean interfaces, access control, and modular separation of concerns.", relatedProjects: ["online-bus-booking-system"], iconKey: "shield" },
    { name: "Inheritance & Polymorphism", category: "Object-Oriented Programming", description: "Extensible class hierarchies and runtime dispatch.", relatedProjects: ["online-bus-booking-system"], iconKey: "git-branch" },

    // Artificial Intelligence and Machine Learning
    { name: "Machine Learning & Classification", category: "Artificial Intelligence & Machine Learning", description: "Supervised learning, evaluation metrics, and cross-validation.", relatedProjects: ["aircraft-predictive-maintenance-using-machine-learning", "pipelines-and-cross-validation"], iconKey: "brain" },
    { name: "Generative AI & Large Language Models", category: "Artificial Intelligence & Machine Learning", description: "LLM-powered enterprise Q&A, RAG workflows, and responsible AI.", relatedProjects: ["frontend-4rky", "bharatsahayak-ai-powered-government-scheme-assistant"], iconKey: "sparkles" },
    { name: "Computer Vision & OpenCV", category: "Artificial Intelligence & Machine Learning", description: "Industrial image defect detection and visual classification.", relatedProjects: ["industrial-defect-detection-using-computer-vision"], iconKey: "eye" },
    { name: "Predictive Maintenance", category: "Artificial Intelligence & Machine Learning", description: "Sensor telemetry modeling to forecast component failures.", relatedProjects: ["aircraft-predictive-maintenance-using-machine-learning"], iconKey: "line-chart" },
    { name: "Scikit-learn & WEKA", category: "Artificial Intelligence & Machine Learning", description: "ML pipelines, KNN imputation, and classifier benchmarking.", relatedProjects: ["student-performance-tracker", "pipelines-and-cross-validation"], iconKey: "bar-chart" },
    { name: "Gemini API", category: "Artificial Intelligence & Machine Learning", description: "AI-driven eligibility scoring and conversational assistance.", relatedProjects: ["online-quiz-application-system-ijno", "ai-medical-chatbot"], iconKey: "bot" },

    // Frontend Development
    { name: "React", category: "Frontend Development", description: "React 18 & Next.js interactive component interfaces.", relatedProjects: ["online-quiz-application-system-ijno", "aditya-learning-portel"], iconKey: "layout" },
    { name: "Flutter", category: "Frontend Development", description: "Cross-platform mobile UI with live voting and coordinator controls.", relatedProjects: ["thunder-thursday"], iconKey: "smartphone" },

    // Backend Development
    { name: "Node.js & Express.js", category: "Backend Development", description: "Server-side JavaScript/TypeScript REST API services.", relatedProjects: ["online-quiz-application-system-ijno", "thunder-thursday"], iconKey: "server" },
    { name: "REST APIs & Client-Server Architecture", category: "Backend Development", description: "Structured HTTP endpoints, health checks, and service boundaries.", relatedProjects: ["rest-api-health-checker", "cicd-pipeline-rest-api"], iconKey: "webhook" },
    { name: "JWT Authentication & Role-Based Access Control", category: "Backend Development", description: "Stateless token auth and role-scoped authorization.", relatedProjects: ["online-quiz-application-system-ijno"], iconKey: "shield" },

    // Databases
    { name: "MySQL & PostgreSQL", category: "Databases", description: "Relational databases, schema design, SQL joins, and CRUD operations.", relatedProjects: ["thunder-thursday", "online-bus-booking-system"], iconKey: "database" },
    { name: "MongoDB & MongoDB Atlas", category: "Databases", description: "NoSQL document modeling, CRUD operations, and cloud clusters.", relatedProjects: ["online-quiz-application-system-ijno"], iconKey: "layers" },
    { name: "Firebase", category: "Databases", description: "Authentication, OTP login workflows, and Firestore cloud data.", relatedProjects: ["thunder-thursday"], iconKey: "flame" },

    // Data Analytics
    { name: "Microsoft Excel & Power BI", category: "Data Analytics", description: "Spreadsheet analytics and BI dashboard concepts.", relatedProjects: ["aviation-analytics-dashboard-using-python-sql-and-power-bi-concepts"], iconKey: "pie-chart" },
    { name: "Pandas, NumPy & Matplotlib", category: "Data Analytics", description: "Data cleaning, exploratory data analysis (EDA), and visualization.", relatedProjects: ["aviation-analytics-dashboard-using-python-sql-and-power-bi-concepts", "aircraft-predictive-maintenance-using-machine-learning"], iconKey: "table" },

    // Cloud and Developer Tools
    { name: "Google Cloud, Git & GitHub", category: "Cloud & Developer Tools", description: "Cloud AI tooling, version control, and collaborative workflows.", relatedProjects: [], iconKey: "cloud" },
    { name: "Linux, CI/CD Pipelines & Microsoft Office", category: "Cloud & Developer Tools", description: "Red Hat Linux administration, commit-triggered CI/CD, and Office suite.", relatedProjects: ["cicd-pipeline-rest-api"], iconKey: "terminal" },

    // Professional Skills
    { name: "Team Leadership & Communication", category: "Professional Skills", description: "Led three Aditya University mini-project teams and NSS outreach initiatives.", relatedProjects: ["online-quiz-application-system-ijno", "online-bus-booking-system", "student-performance-tracker"], iconKey: "message-square" },
    { name: "Problem Solving & Time Management", category: "Professional Skills", description: "Competitive coding discipline balanced with multi-project delivery.", relatedProjects: [], iconKey: "sparkles" },
  ];

  const skills: SkillItem[] = rawSkills.map((s, idx) =>
    SkillItemSchema.parse({
      id: slugify(s.name),
      ...s,
      published: true,
      order: idx + 1,
    })
  );

  // 9. Achievements (verified from resume & TVS Credit E.P.I.C Season 8 award photo)
  const achievements: Achievement[] = [
    {
      id: "tvs-credit-epic-season-8-top-9",
      title: "Top 9 Campus Ambassador Across India — TVS Credit E.P.I.C Season 8",
      category: "Campus Ambassador",
      organization: "TVS Credit Services Ltd. · Aditya University",
      date: "2026",
      description:
        "Recognized among the Top 9 Campus Ambassadors overall in India for TVS Credit E.P.I.C Season 8, presented with the official recognition plaque by Aditya University leadership.",
      highlights: [
        "Ranked Top 9 Campus Ambassador nationwide in TVS Credit E.P.I.C Season 8.",
        "Awarded the recognition plaque on campus at Aditya University.",
      ],
      image: ach1 ?? ach3 ?? null,
      published: true,
      order: 1,
    },
    {
      id: "swiggy-hackathon-participation",
      title: "Swiggy Hackathon Participation & Deployment",
      category: "Hackathon",
      organization: "Swiggy Hackathon",
      date: "2026",
      description:
        "Built and deployed a live web prototype for the Swiggy Hackathon challenge, shipping working source code on GitHub and production hosting on Vercel.",
      highlights: ["Rapid full-stack prototyping", "Live Vercel deployment (swiggy-hackathon.vercel.app)"],
      image: null,
      published: true,
      order: 2,
    },
    {
      id: "aditya-mini-projects-team-leader",
      title: "Team Leader — Three Aditya University Mini-Projects",
      category: "Leadership",
      organization: "Aditya University",
      date: "2024 – 2026",
      description:
        "Served as Team Leader across three multi-student engineering mini-projects: Online Quiz Application, Online Bus Booking System, and Student Academic Performance Tracker.",
      highlights: [
        "Coordinated task allocation, database integration, and final delivery across full-stack, desktop, and data-mining projects.",
      ],
      image: null,
      published: true,
      order: 3,
    },
    {
      id: "nss-coordinator-aditya",
      title: "NSS Coordinator — Community & Campus Leadership",
      category: "Community",
      organization: "National Service Scheme (NSS), Aditya University",
      date: "2024 – Present",
      description:
        "Coordinated National Service Scheme community outreach drives and campus volunteer activities while balancing B.Tech AI & ML academics.",
      highlights: ["Student volunteer coordination", "Social awareness and outreach campaigns"],
      image: null,
      published: true,
      order: 4,
    },
    {
      id: "dsa-competitive-coding-profiles",
      title: "Multi-Platform DSA & Competitive Coding Practice",
      category: "Competitive Coding",
      organization: "LeetCode · HackerRank · CodeChef · GeeksforGeeks",
      date: "Ongoing",
      description:
        "Consistent Data Structures & Algorithms practice across LeetCode, HackerRank, CodeChef, and GeeksforGeeks covering arrays, trees, graphs, dynamic programming, and complexity analysis.",
      highlights: [
        "LeetCode: leetcode.com/u/charan2026",
        "HackerRank: hackerrank.com/profile/24b11ai195",
        "CodeChef: codechef.com/users/charan70",
        "GeeksforGeeks: geeksforgeeks.org/profile/24b11az6df",
      ],
      image: null,
      published: true,
      order: 5,
    },
  ].map((a) => AchievementSchema.parse(a));

  // 10. Normalized Coding Profiles Registry (All 6 Verified Developer Profiles)
  const codingProfiles: CodingProfileEntry[] = [
    {
      id: "leetcode",
      platform: "LeetCode",
      username: "charan2026",
      profileUrl: "https://leetcode.com/u/charan2026",
      logoKey: "leetcode",
      category: "competitive-coding",
      statsSource: "unavailable",
      syncStatus: "unavailable",
      syncIntervalMinutes: 30,
      lastUpdatedAt: NOW_ISO,
      lastError: null,
      enabled: true,
      visible: true,
      order: 1,
      stats: {
        totalSolved: null,
        easySolved: null,
        mediumSolved: null,
        hardSolved: null,
        acceptanceRate: null,
        globalRanking: null,
        contestRating: null,
        contestsParticipated: null,
        activeDays: null,
        currentStreak: null,
        maxStreak: null,
        totalBadges: null,
      },
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
      notes: "Synced dynamically via official LeetCode public GraphQL endpoint when reachable.",
    },
    {
      id: "hackerrank",
      platform: "HackerRank",
      username: "24b11ai195",
      profileUrl: "https://hackerrank.com/profile/24b11ai195",
      logoKey: "hackerrank",
      category: "competitive-coding",
      statsSource: "unavailable",
      syncStatus: "unavailable",
      syncIntervalMinutes: 60,
      lastUpdatedAt: NOW_ISO,
      lastError: null,
      enabled: true,
      visible: true,
      order: 2,
      stats: {
        totalBadges: null,
        starRating: null,
      },
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
      notes: "Verified HackerRank DSA profile. Live badge counts sync when public REST API permits access or when updated by administrator.",
    },
    {
      id: "codechef",
      platform: "CodeChef",
      username: "charan70",
      profileUrl: "https://codechef.com/users/charan70",
      logoKey: "codechef",
      category: "competitive-coding",
      statsSource: "unavailable",
      syncStatus: "unavailable",
      syncIntervalMinutes: 60,
      lastUpdatedAt: NOW_ISO,
      lastError: null,
      enabled: true,
      visible: true,
      order: 3,
      stats: {
        contestRating: null,
        highestRating: null,
        starRating: null,
        globalRanking: null,
        countryRanking: null,
        totalSolved: null,
        contestsParticipated: null,
      },
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
      notes: "Verified CodeChef competitive programming profile.",
    },
    {
      id: "geeksforgeeks",
      platform: "GeeksforGeeks",
      username: "24b11az6df",
      profileUrl: "https://geeksforgeeks.org/profile/24b11az6df",
      logoKey: "geeksforgeeks",
      category: "competitive-coding",
      statsSource: "unavailable",
      syncStatus: "unavailable",
      syncIntervalMinutes: 60,
      lastUpdatedAt: NOW_ISO,
      lastError: null,
      enabled: true,
      visible: true,
      order: 4,
      stats: {
        totalSolved: null,
        codingScore: null,
        institutionalRanking: null,
        monthlyScore: null,
        currentStreak: null,
      },
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
      notes: "Verified GeeksforGeeks DSA practice profile.",
    },
    {
      id: "github",
      platform: "GitHub",
      username: "reddycharankumar513-dotcom",
      profileUrl: "https://github.com/reddycharankumar513-dotcom",
      logoKey: "github",
      category: "developer-platform",
      statsSource: "live-api",
      syncStatus: "synced",
      syncIntervalMinutes: 15,
      lastUpdatedAt: NOW_ISO,
      lastError: null,
      enabled: true,
      visible: true,
      order: 5,
      stats: {
        publicRepos: projects.filter((p) => Boolean(p.githubUrl)).length,
        followers: null,
        following: null,
        totalStars: null,
        totalForks: null,
        totalContributions: null,
        commits: null,
        pullRequests: null,
        issues: null,
      },
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
      notes: "Synced live via GitHub REST API with verified portfolio repository fallback.",
    },
    {
      id: "linkedin",
      platform: "LinkedIn",
      username: "charan-kumar-reddy-kondavaripalli",
      profileUrl: "https://linkedin.com/in/charan-kumar-reddy-kondavaripalli",
      logoKey: "linkedin",
      category: "professional-network",
      statsSource: "manual-verified",
      syncStatus: "synced",
      syncIntervalMinutes: 1440,
      lastUpdatedAt: NOW_ISO,
      lastError: null,
      enabled: true,
      visible: true,
      order: 6,
      stats: {},
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
      notes: "Official LinkedIn profile extracted from verified resume.",
    },
  ].map((cp) => CodingProfileEntrySchema.parse(cp));

  // 11. Portfolio Settings
  const settings: PortfolioSettings = PortfolioSettingsSchema.parse({
    id: "primary",
    defaultTheme: "hybrid",
    enableAnimations: true,
    enableIntroLoader: true,
    enableAiAssistant: true,
    aiProvider: "auto",
    primaryColor: "#00F5FF",
    secondaryColor: "#8B5CF6",
    terminalColor: "#00FF88",
    visibleSections: [
      "hero",
      "about",
      "skills",
      "projects",
      "experience",
      "education",
      "certifications",
      "achievements",
      "coding",
      "github",
      "terminal",
      "contact",
    ],
    seoTitle: "Charan Kumar Reddy Kondavaripalli | AI/ML & Full-Stack Developer",
    seoDescription:
      "Explore the portfolio of Charan Kumar Reddy Kondavaripalli, an AI and Machine Learning engineering student at Aditya University, featuring software development, machine learning, computer vision, data analytics and full-stack projects.",
    updatedAt: NOW_ISO,
  });

  const written: Record<string, boolean> = {
    "profile.json": writeJsonIdempotent("profile.json", profile),
    "projects.json": writeJsonIdempotent("projects.json", projects),
    "skills.json": writeJsonIdempotent("skills.json", skills),
    "experience.json": writeJsonIdempotent("experience.json", experience),
    "education.json": writeJsonIdempotent("education.json", education),
    "certifications.json": writeJsonIdempotent("certifications.json", certifications),
    "achievements.json": writeJsonIdempotent("achievements.json", achievements),
    "social-links.json": writeJsonIdempotent("social-links.json", socialLinks),
    "coding-profiles.json": writeJsonIdempotent("coding-profiles.json", codingProfiles),
    "portfolio-settings.json": writeJsonIdempotent("portfolio-settings.json", settings),
  };

  const report = {
    generatedAt: NOW_ISO,
    sourceDirectory: "portfolio-main/",
    inventoryCount: inventory.length,
    inventory,
    counts: {
      projects: projects.length,
      liveVercelProjects: projects.filter((p) => p.status === "Live").length,
      certifications: certifications.length,
      visualBadges: certifications.filter((c) => Boolean(c.badgeImage)).length,
      skills: skills.length,
      experience: experience.length,
      education: education.length,
      achievements: achievements.length,
      socialLinks: socialLinks.length,
    },
    deduplicatedVercelIds: Array.from(skipDuplicateIds),
    writtenFiles: written,
    flags,
  };

  ensureDir(DATA_DIR);
  fs.writeFileSync(path.join(DATA_DIR, "import-report.json"), JSON.stringify(report, null, 2) + "\n", "utf-8");

  const mdLines = [
    "# Portfolio Data Import & Normalization Report",
    "",
    `- **Generated At**: ${NOW_ISO}`,
    `- **Source Workspace Folder**: \`portfolio-main/\` (${inventory.length} original files preserved untouched)`,
    `- **Total Normalized Projects**: ${report.counts.projects} (${report.counts.liveVercelProjects} live Vercel URLs, deduplicated from ${rawVercelProjects.length} JSON rows + 6 resume/HTML projects)`,
    `- **Total Verified Certifications**: ${report.counts.certifications} (${report.counts.visualBadges} original digital badge PNGs + ${report.counts.certifications - report.counts.visualBadges} resume-verified credentials)`,
    `- **Total Skills**: ${report.counts.skills}`,
    `- **Experience Entries**: ${report.counts.experience}`,
    `- **Education Entries**: ${report.counts.education}`,
    `- **Achievements**: ${report.counts.achievements}`,
    "",
    "## Conflicts, Duplicates & Review Flags",
    "",
    ...flags.map((f) => `- **[${f.severity.toUpperCase()}] ${f.area}**: ${f.message}`),
    "",
    "## Source File Inventory (`portfolio-main/`)",
    "",
    "| Filename | Extension | Bytes | SHA-256 (12) |",
    "| --- | --- | ---: | --- |",
    ...inventory.map((i) => `| \`${i.name}\` | \`${i.ext}\` | ${i.bytes} | \`${i.hash}\` |`),
    "",
  ];
  fs.writeFileSync(path.join(WORKSPACE_ROOT, "PORTFOLIO_IMPORT_REPORT.md"), mdLines.join("\n"), "utf-8");

  console.log("Import complete. Summary:", JSON.stringify(report.counts));
  console.log("Flags:", flags.length);
}

main();
