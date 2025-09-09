import type { Metadata } from "next"
import JobPortal from "@/components/job-portal"

export const metadata: Metadata = {
  title: "Job Portal | Import-Export Business Group",
  description: "Explore career opportunities with our business group across various sectors",
}

export default function JobPortalPage() {
  return <JobPortal />
}
