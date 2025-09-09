import type { Metadata } from "next"
import StaffPage from "@/components/staff-page"

export const metadata: Metadata = {
  title: "Our Staff | Import-Export Business Group",
  description: "Meet our team of professionals across executive leadership, management, and departments",
}

export default function OurStaffPage() {
  return <StaffPage />
}
