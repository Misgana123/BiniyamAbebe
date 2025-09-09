import type { Metadata } from "next"
import JobApplicationForm from "@/components/job-application-form"

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const jobId = Number.parseInt(params.id)
  const job = jobs.find((job) => job.id === jobId)

  if (!job) {
    return {
      title: "Job Not Found",
    }
  }

  return {
    title: `Apply for ${job.title} | Import-Export Business Group`,
    description: `Submit your application for the ${job.title} position at ${job.company}`,
  }
}

// This would typically come from a database or API
const jobs = [
  {
    id: 1,
    title: "Logistics Coordinator",
    company: "Four Abiyan Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "May 1, 2023",
    deadline: "May 30, 2023",
  },
  {
    id: 2,
    title: "Export Manager",
    company: "Biniyam Abebe Import and Export",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 25, 2023",
    deadline: "May 25, 2023",
  },
  {
    id: 3,
    title: "Agricultural Production Manager",
    company: "Yasbin Trading PLC",
    location: "Hawassa",
    type: "Full-time",
    postDate: "April 20, 2023",
    deadline: "May 20, 2023",
  },
  {
    id: 4,
    title: "Marketing Specialist",
    company: "Four Abiyan Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 15, 2023",
    deadline: "May 15, 2023",
  },
  {
    id: 5,
    title: "Financial Analyst",
    company: "Biniyam Abebe Import and Export",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 10, 2023",
    deadline: "May 10, 2023",
  },
  {
    id: 6,
    title: "Quality Control Specialist",
    company: "Yasbin Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 5, 2023",
    deadline: "May 5, 2023",
  },
  {
    id: 7,
    title: "Human Resources Manager",
    company: "Four Abiyan Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 1, 2023",
    deadline: "May 1, 2023",
  },
  {
    id: 8,
    title: "IT Systems Administrator",
    company: "Biniyam Abebe Import and Export",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "March 25, 2023",
    deadline: "April 25, 2023",
  },
]

export default function JobApplicationPage({ params }: { params: { id: string } }) {
  const jobId = Number.parseInt(params.id)
  const job = jobs.find((job) => job.id === jobId)

  if (!job) {
    return (
      <div className="container px-4 md:px-6 py-8">
        <h1 className="text-3xl font-bold">Job Not Found</h1>
        <p className="mt-4">The job you are looking for does not exist or has been removed.</p>
      </div>
    )
  }

  return <JobApplicationForm job={job} />
}
