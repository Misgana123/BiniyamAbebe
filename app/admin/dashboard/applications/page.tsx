// app/admin/dashboard/applications/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Search, Eye, Trash, Loader2, FileSpreadsheet, Download, FileText, User, Mail, Phone, GraduationCap, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import type { IJobApplication } from "@/models/JobApplication";
import type { IJob } from "@/models/Job";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";

export default function JobApplicationsPage() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<IJobApplication[]>([]);
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [jobFilter, setJobFilter] = useState("All");
  const [isExporting, setIsExporting] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentApplication, setCurrentApplication] = useState<IJobApplication | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [appsRes, jobsRes] = await Promise.all([
          fetch("/api/job-applications"),
          fetch("/api/jobs")
        ]);

        if (!appsRes.ok) throw new Error("Failed to fetch applications");
        if (!jobsRes.ok) throw new Error("Failed to fetch jobs");

        const appsResult = await appsRes.json();
        const jobsResult = await jobsRes.json();

        if (!appsResult.success) throw new Error(appsResult.error || "Application fetch error");
        if (!jobsResult.success) throw new Error(jobsResult.error || "Jobs fetch error");
        
        setApplications(appsResult.data);
        setJobs(jobsResult.data);
      } catch (err: any) {
        toast({ title: "Error", description: `Could not fetch data: ${err.message}`, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  const filteredApplications = applications.filter((app) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      `${app.firstName} ${app.lastName}`.toLowerCase().includes(searchLower) ||
      app.email.toLowerCase().includes(searchLower) ||
      app.jobId.toLowerCase().includes(searchLower);
    const matchesJob = jobFilter === "All" || app.jobId === jobFilter;
    return matchesSearch && matchesJob;
  });

  const handleExport = () => {
    setIsExporting(true);
    try {
      const dataToExport = filteredApplications.map(app => ({
        "First Name": app.firstName,
        "Last Name": app.lastName,
        "Email": app.email,
        "Phone": app.phone,
        "Job ID": app.jobId,
        "Status": app.status,
        "Education": app.educationLevel,
        "Experience (Years)": app.yearsOfExperience,
        "Applied On": new Date(app.createdAt!).toLocaleDateString(),
        "Resume URL": app.resumeUrl,
        "Cover Letter URL": app.coverLetterUrl,
      }));
      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Job Applications");
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-g' });
      const fileName = `job-applications-${new Date().toISOString().split('T')[0]}.xlsx`;
      saveAs(blob, fileName);
      toast({ title: "Export Successful", description: "The Excel file has been downloaded." });
    } catch (error) {
      toast({ title: "Export Failed", description: "Could not generate the Excel file.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  const handleView = (app: IJobApplication) => {
    setCurrentApplication(app);
    setIsViewDialogOpen(true);
  };
  
  const handleDelete = (app: IJobApplication) => {
    setCurrentApplication(app);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!currentApplication) return;
    try {
        console.log("Deleting (demo):", currentApplication._id);
        setApplications(prev => prev.filter(app => app._id !== currentApplication._id));
        toast({ title: "Success", description: "Application deleted successfully." });
    } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
        setIsDeleteDialogOpen(false);
    }
  };

  const formatDate = (dateString: Date | string) => new Date(dateString).toLocaleString();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Job Applications</h1>
        <p className="text-muted-foreground">Review and manage all job applications.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <CardTitle>All Applications</CardTitle>
              <CardDescription>{filteredApplications.length} of {applications.length} applications showing.</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={jobFilter} onValueChange={setJobFilter}>
                <SelectTrigger className="w-full sm:w-[250px]">
                  <SelectValue placeholder="Filter by job..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Jobs</SelectItem>
                  {jobs.map(job => (
                    <SelectItem key={job.jobId} value={job.jobId}>{job.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="relative flex-grow sm:flex-grow-0"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input type="search" placeholder="Search by name, email..." className="pl-8 w-full md:w-[250px]" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
              <Button variant="outline" onClick={handleExport} disabled={isExporting || filteredApplications.length === 0}>
                {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileSpreadsheet className="mr-2 h-4 w-4" />}
                Export to Excel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Job Title</TableHead>
                <TableHead>Date Applied</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
              ) : filteredApplications.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No applications found.</TableCell></TableRow>
              ) : (
                filteredApplications.map((app) => (
                  <TableRow key={app._id}>
                    <TableCell>
                      <div className="font-medium">{`${app.firstName} ${app.lastName}`}</div>
                      <div className="text-sm text-muted-foreground">{app.email}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{jobs.find(j => j.jobId === app.jobId)?.title || app.jobId}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(app.createdAt!)}</TableCell>
                    <TableCell><Badge variant={app.status === 'New' ? 'default' : 'secondary'}>{app.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleView(app)}><Eye className="h-4 w-4" /><span className="sr-only">View Details</span></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(app)}><Trash className="h-4 w-4" /><span className="sr-only">Delete</span></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {currentApplication && (
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Application Details</DialogTitle>
              <DialogDescription>For Job: {jobs.find(j => j.jobId === currentApplication.jobId)?.title || currentApplication.jobId}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3"><User className="h-5 w-5 text-muted-foreground mt-1" /><div><p className="font-medium">{`${currentApplication.firstName} ${currentApplication.lastName}`}</p><p className="text-sm text-muted-foreground">Applicant Name</p></div></div>
                <div className="flex items-start gap-3"><Badge className="mt-1">{currentApplication.status}</Badge><div><p className="font-medium">Status</p></div></div>
              </div>
              <div className="flex items-start gap-3"><Mail className="h-5 w-5 text-muted-foreground mt-1" /><div><p>{currentApplication.email}</p><p className="text-sm text-muted-foreground">Email Address</p></div></div>
              <div className="flex items-start gap-3"><Phone className="h-5 w-5 text-muted-foreground mt-1" /><div><p>{currentApplication.phone}</p><p className="text-sm text-muted-foreground">Phone Number</p></div></div>
              <div className="flex items-start gap-3"><GraduationCap className="h-5 w-5 text-muted-foreground mt-1" /><div><p>{currentApplication.educationLevel}</p><p className="text-sm text-muted-foreground">Education</p></div></div>
              <div className="flex items-start gap-3"><Briefcase className="h-5 w-5 text-muted-foreground mt-1" /><div><p>{currentApplication.yearsOfExperience} years</p><p className="text-sm text-muted-foreground">Experience</p></div></div>
              {currentApplication.additionalInfo && <div className="flex items-start gap-3"><FileText className="h-5 w-5 text-muted-foreground mt-1" /><div><p className="whitespace-pre-wrap">{currentApplication.additionalInfo}</p><p className="text-sm text-muted-foreground">Additional Information</p></div></div>}
              <div className="flex gap-4 pt-4">
                <Button variant="outline" asChild className="w-full"><a href={currentApplication.resumeUrl} target="_blank" rel="noopener noreferrer"><Download className="mr-2 h-4 w-4" /> View Resume</a></Button>
                {currentApplication.coverLetterUrl && <Button variant="outline" asChild className="w-full"><a href={currentApplication.coverLetterUrl} target="_blank" rel="noopener noreferrer"><Download className="mr-2 h-4 w-4" />View Cover Letter</a></Button>}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <ConfirmDeleteDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        itemName={`application from ${currentApplication?.firstName} ${currentApplication?.lastName}`}
      />
    </div>
  );
}