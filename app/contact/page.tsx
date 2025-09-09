import type { Metadata } from "next"
import ContactPage from "@/components/contact-page"

export const metadata: Metadata = {
  title: "Contact Us | Import-Export Business Group",
  description: "Get in touch with our team for inquiries, partnerships, or more information",
}

export default function ContactUsPage() {
  return <ContactPage />
}
