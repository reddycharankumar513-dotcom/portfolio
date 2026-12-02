import type { Metadata } from "next";
import { getProjects } from "@/lib/portfolio-data";
import { ProjectsShowcaseSection } from "@/components/sections/ProjectsShowcaseSection";

export const metadata: Metadata = {
  title: "Projects",
  description: "All verified AI/ML, Computer Vision, Full-Stack Web, Mobile, and DevOps projects by Charan Kumar Reddy.",
};

export default async function ProjectsPage() {
  const projects = await getProjects(false);
  return (
    <div className="pt-6">
      <ProjectsShowcaseSection projects={projects} />
    </div>
  );
}
