import type { Metadata } from "next";
import { getCertifications } from "@/lib/portfolio-data";
import { CertificationsGallerySection } from "@/components/sections/CertificationsGallerySection";

export const metadata: Metadata = {
  title: "Certifications & Digital Badges",
  description: "Verified certifications and digital badges from Google, Microsoft, Red Hat, IBM, Cisco, and MongoDB.",
};

export default async function CertificationsPage() {
  const certifications = await getCertifications(false);
  return (
    <div className="pt-6">
      <CertificationsGallerySection certifications={certifications} />
    </div>
  );
}
