import type { Metadata } from "next";
import { getAllPublicPortfolioData } from "@/lib/portfolio-data";
import { ContactSection } from "@/components/sections/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Charan Kumar Reddy Kondavaripalli for internships, jobs, and AI/ML collaborations.",
};

export default async function ContactPage() {
  const data = await getAllPublicPortfolioData();
  return (
    <div className="pt-6">
      <ContactSection profile={data.profile} socialLinks={data.socialLinks} />
    </div>
  );
}
