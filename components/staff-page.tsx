"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mail, Linkedin, Loader2 } from "lucide-react"
import type { IStaffMember } from "@/models/StaffMember"

// Define interfaces for the data we will fetch
interface StaffCategory {
  id: string;
  title: string;
  description: string;
  members: IStaffMember[];
}
interface TeamSummary {
  title: string;
  description: string;
}

export default function StaffPage() {
  const [staffCategories, setStaffCategories] = useState<StaffCategory[]>([])
  const [teamSummary, setTeamSummary] = useState<TeamSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        // Fetch both staff members and the page summary concurrently
        const [staffRes, summaryRes] = await Promise.all([
          fetch("/api/staff"),
          fetch("/api/site-content/staff_page_summary"),
        ])

        // Process staff data
        const staffResult = await staffRes.json()
        if (!staffResult.success) throw new Error("Failed to load staff members")
        const allStaff: IStaffMember[] = staffResult.data

        const categories: StaffCategory[] = [
          { id: "executive-leadership", title: "Executive Leadership", description: "Meet our executive leaders", members: allStaff.filter(m => m.category === "Executive Leadership") },
          { id: "management", title: "Management", description: "Meet our management team", members: allStaff.filter(m => m.category === "Management") },
          { id: "departments", title: "Departments", description: "Meet our department staff", members: allStaff.filter(m => m.category === "Departments") },
        ].filter(c => c.members.length > 0); // Only show categories with members
        setStaffCategories(categories)

        // Process summary data
        if (summaryRes.ok) {
          const summaryResult = await summaryRes.json()
          if (summaryResult.success) {
            setTeamSummary(summaryResult.data.content)
          }
        }
      } catch (err: any) {
        setError(err.message)
        console.error("Error fetching staff page data:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="container py-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Our Team...</p>
      </div>
    )
  }

  if (error) {
    return <div className="container py-8 text-center text-destructive">Error: {error}</div>
  }

  return (
    <div className="container px-4 md:px-6 py-8">
      <div className="flex flex-col items-center text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Our Staff</h1>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed max-w-[700px]">
          Meet our team of professionals across executive leadership, management, and departments.
        </p>
      </div>

      {staffCategories.length > 0 ? (
        <Tabs defaultValue={staffCategories[0].id} className="w-full">
          <TabsList className={`grid grid-cols-1 md:grid-cols-${staffCategories.length} mb-8`}>
            {staffCategories.map((category) => (
              <TabsTrigger key={category.id} value={category.id}>{category.title}</TabsTrigger>
            ))}
          </TabsList>
          {staffCategories.map((category) => (
            <TabsContent key={category.id} value={category.id}>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {category.members.map((member) => (
                  <Card key={member._id} className="bg-card">
                    <CardHeader><CardTitle>{member.name}</CardTitle><CardDescription>{member.position}</CardDescription></CardHeader>
                    <CardContent>
                      <div className="relative w-full h-64 rounded-md overflow-hidden">
                        <Image src={member.image || "/placeholder.svg"} alt={member.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                      </div>
                      <p className="mt-4 text-sm text-muted-foreground">{member.bio}</p>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <Button asChild variant="ghost"><a href={`mailto:${member.email}`} className="flex items-center space-x-2"><Mail className="h-4 w-4" /><span>Email</span></a></Button>
                      {member.linkedin && (
                        <Button asChild variant="ghost"><a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2"><Linkedin className="h-4 w-4" /><span>LinkedIn</span></a></Button>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <p className="text-center text-muted-foreground">No staff members have been added yet.</p>
      )}
    </div>
  )
}