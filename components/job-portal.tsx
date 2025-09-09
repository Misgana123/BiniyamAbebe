"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { getAllJobs } from "@/lib/constants"

export default function JobPortal() {
  const jobs = getAllJobs()
  const [currentPage, setCurrentPage] = useState(0)
  const jobsPerPage = 4
  const totalPages = Math.ceil(jobs.length / jobsPerPage)

  const visibleJobs = jobs.slice(currentPage * jobsPerPage, (currentPage + 1) * jobsPerPage)

  const nextPage = () => {
    setCurrentPage((prev) => (prev === totalPages - 1 ? 0 : prev + 1))
  }

  const prevPage = () => {
    setCurrentPage((prev) => (prev === 0 ? totalPages - 1 : prev - 1))
  }

  return (
    <div className="container px-4 md:px-6 py-8">
      <div className="flex flex-col items-center text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Job Portal</h1>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-[700px]">
          Explore career opportunities with our business group across various sectors
        </p>
      </div>

      <div className="grid gap-6">
        {visibleJobs.map((job) => (
          <Card key={job.id}>
            <CardHeader>
              <CardTitle>{job.title}</CardTitle>
              <CardDescription>
                {job.company} • {job.location} • {job.type}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mb-4">
                <div>Posted: {job.postDate}</div>
                <div>•</div>
                <div>Deadline: {job.deadline}</div>
              </div>
              <p className="line-clamp-2 text-sm">{job.description.substring(0, 200)}...</p>
            </CardContent>
            <CardFooter className="flex flex-wrap gap-3">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">View Details</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{job.title}</DialogTitle>
                    <DialogDescription>
                      {job.company} • {job.location} • {job.type}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mb-4">
                    <div>Posted: {job.postDate}</div>
                    <div>•</div>
                    <div>Deadline: {job.deadline}</div>
                  </div>
                  <div className="whitespace-pre-line text-sm">{job.description}</div>
                  <div className="mt-6">
                    <Button className="w-full" asChild>
                      <Link href={`/jobs/apply/${job.id}`}>Apply Now</Link>
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Button asChild>
                <Link href={`/jobs/apply/${job.id}`}>Apply Now</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-8 gap-2">
          <Button variant="outline" size="icon" onClick={prevPage} className="rounded-full">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous page</span>
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, index) => (
              <Button
                key={index}
                variant={currentPage === index ? "default" : "outline"}
                size="icon"
                className="w-8 h-8"
                onClick={() => setCurrentPage(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
          <Button variant="outline" size="icon" onClick={nextPage} className="rounded-full">
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Next page</span>
          </Button>
        </div>
      )}
    </div>
  )
}
