"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Textarea } from "@/components/ui/textarea"
import { Edit, Trash, Plus, Search, Calendar, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { ADMIN_CONFIG } from "@/lib/constants"
import type { IJob } from "@/models/Job"
import Loading from "./loading"

export default function JobsPage() {
  const { toast } = useToast()
  const [jobs, setJobs] = useState<IJob[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentJob, setCurrentJob] = useState<Partial<IJob> | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/jobs")
      const result = await res.json()
      if (!result.success) throw new Error(result.error || "Failed to fetch jobs")
      setJobs(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.companyId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.type.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEdit = (job: IJob) => {
    setCurrentJob(job)
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const handleDelete = (job: IJob) => {
    setCurrentJob(job)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!currentJob?.jobId) return
    try {
      const res = await fetch(`/api/jobs/${currentJob.jobId}`, { method: "DELETE" })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)

      toast({ title: "Job Deleted", description: `${currentJob.title} has been deleted.` })
      fetchJobs()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setIsDeleteDialogOpen(false)
    }
  }

  const handleAddNew = () => {
    const today = new Date().toISOString().split("T")[0]
    const nextMonth = new Date()
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    
    setCurrentJob({
      title: "",
      companyId: "",
      location: "",
      type: "Full-time",
      description: "",
      postDate: new Date(today),
      deadline: nextMonth,
    })
    setIsEditing(false)
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!currentJob) return
    try {
      const url = isEditing ? `/api/jobs/${currentJob.jobId}` : "/api/jobs"
      const method = isEditing ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentJob),
      })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      
      toast({ title: "Success", description: `Job posting for "${currentJob.title}" has been saved.` })
      fetchJobs()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setIsDialogOpen(false)
    }
  }

  const formatDateForInput = (date: Date | string | undefined) => {
    if (!date) return ''
    return new Date(date).toISOString().split('T')[0]
  }

  if (loading && jobs.length === 0) return <Loading />

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Job Postings</h1>
          <p className="text-muted-foreground">Manage job openings across your business group.</p>
        </div>
        <Button onClick={handleAddNew}><Plus className="mr-2 h-4 w-4" /> Add Job</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <CardTitle>Job Listings</CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search jobs..." className="pl-8 w-full md:w-[300px]" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Position</TableHead><TableHead>Company</TableHead><TableHead>Location</TableHead><TableHead>Type</TableHead><TableHead>Posted</TableHead><TableHead>Deadline</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={7} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>}
              {!loading && filteredJobs.map((job) => (
                <TableRow key={job._id}>
                  <TableCell className="font-medium">{job.title}</TableCell>
                  <TableCell>{job.companyId}</TableCell>
                  <TableCell>{job.location}</TableCell>
                  <TableCell>{job.type}</TableCell>
                  <TableCell>{new Date(job.postDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(job.deadline).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(job)}><Edit className="h-4 w-4" /><span className="sr-only">Edit</span></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(job)}><Trash className="h-4 w-4" /><span className="sr-only">Delete</span></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isEditing ? "Edit" : "Add New"} Job Posting</DialogTitle></DialogHeader>
          {currentJob && (
            <div className="grid gap-4 py-4 pr-4">
              <div className="space-y-2"><Label htmlFor="jobId">Job ID (unique slug)</Label><Input id="jobId" value={currentJob.jobId || ''} onChange={(e) => setCurrentJob({ ...currentJob, jobId: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="title">Job Title</Label><Input id="title" value={currentJob.title || ''} onChange={(e) => setCurrentJob({ ...currentJob, title: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="companyId">Company ID</Label><Input id="companyId" value={currentJob.companyId || ''} onChange={(e) => setCurrentJob({ ...currentJob, companyId: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={currentJob.location || ''} onChange={(e) => setCurrentJob({ ...currentJob, location: e.target.value })} /></div>
                <div className="space-y-2"><Label htmlFor="type">Job Type</Label>
                  <Select value={currentJob.type} onValueChange={(value) => setCurrentJob({ ...currentJob, type: value as any })}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent><SelectItem value="Full-time">Full-time</SelectItem><SelectItem value="Part-time">Part-time</SelectItem><SelectItem value="Contract">Contract</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2"><Label htmlFor="description">Job Description</Label><Textarea id="description" value={currentJob.description || ''} onChange={(e) => setCurrentJob({ ...currentJob, description: e.target.value })} rows={5} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="postDate">Posted Date</Label><Input id="postDate" type="date" value={formatDateForInput(currentJob.postDate)} onChange={(e) => setCurrentJob({ ...currentJob, postDate: new Date(e.target.value) })} /></div>
                <div className="space-y-2"><Label htmlFor="deadline">Deadline Date</Label><Input id="deadline" type="date" value={formatDateForInput(currentJob.deadline)} onChange={(e) => setCurrentJob({ ...currentJob, deadline: new Date(e.target.value) })} /></div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{isEditing ? "Update" : "Add"} Job</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete Job Posting?</AlertDialogTitle><AlertDialogDescription>This will permanently delete the "{currentJob?.title}" job posting.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}