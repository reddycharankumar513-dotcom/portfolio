import type { Metadata } from "next";
import { getEducation } from "@/lib/portfolio-data";
import { EducationSection } from "@/components/sections/EducationSection";

export const metadata: Metadata = {
  title: "Education",
  description: "Academic qualifications at Aditya University, Narayana Junior College, and Montessori School.",
};

export default async function EducationPage() {
  const education = await getEducation(false);
  return (
    <div className="pt-6">
      <EducationSection education={education} />
    </div>
  );
}
