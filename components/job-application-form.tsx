// components/job-application-form.tsx

"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, Upload, Loader2 } from "lucide-react"

// Define the shape of our form data
interface FormData {
  jobId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  educationLevel: string;
  yearsOfExperience: string;
  resumeUrl: string;
  coverLetterUrl: string;
  additionalInfo: string;
}

export default function JobApplicationForm({ job }: { job: any }) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const initialFormState: FormData = {
    jobId: job.id.toString(), // Important: Link the application to the job
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    educationLevel: "",
    yearsOfExperience: "",
    resumeUrl: "",
    coverLetterUrl: "",
    additionalInfo: "",
  }

  const [formData, setFormData] = useState<FormData>(initialFormState);
  
  // Generic handler for text inputs
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  // Specific handlers for shadcn components
  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, educationLevel: value }));
  };

  const handleRadioChange = (value: string) => {
    setFormData(prev => ({ ...prev, yearsOfExperience: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fieldName = e.target.id === "resume-upload" ? "resumeUrl" : "coverLetterUrl";
      // Storing filename for display. In a real app, you'd start the upload process here.
      setFormData(prev => ({ ...prev, [fieldName]: e.target.files![0].name }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // NOTE: Real-world file handling is more complex. You would typically:
    // 1. Create a `FormData` object.
    // 2. Append files and other form fields to it.
    // 3. Send a multipart/form-data request to an endpoint that uploads files to cloud storage (like S3).
    // 4. That endpoint would return the file URLs, which you then save to your database.
    // For simplicity, we are just sending the filenames as strings.

    try {
      const response = await fetch('/api/job-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit application.");
      }

      toast({
        title: "Application Submitted",
        description: "Thank you! Your application has been received.",
      });
      setFormData(initialFormState); // Reset form on success

    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container px-4 md:px-6 py-8">
      {/* ... (Header and back link remain the same) ... */}
      <div className="mb-6">
        <Link href="/jobs" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Job Listings
        </Link>
      </div>
      <div className="flex flex-col items-center text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Apply for {job.title}</h1>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-[700px]">
          Submit your application for the {job.title} position at {job.company}
        </p>
      </div>
      
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Job Application Form</CardTitle>
          <CardDescription>
            Please fill out the form below. Required fields are marked with an asterisk (*).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input id="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="Enter your first name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input id="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="Enter your last name" required />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="Enter your email address" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" value={formData.phone} onChange={handleInputChange} placeholder="Enter your phone number" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={formData.address} onChange={handleInputChange} placeholder="Enter your address" />
              </div>

              <div className="space-y-2">
                <Label>Education Level *</Label>
                <Select onValueChange={handleSelectChange} value={formData.educationLevel} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your highest education level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High School">High School</SelectItem>
                    <SelectItem value="Diploma">Diploma</SelectItem>
                    <SelectItem value="Bachelor's Degree">Bachelor's Degree</SelectItem>
                    <SelectItem value="Master's Degree">Master's Degree</SelectItem>
                    <SelectItem value="PhD">PhD</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Years of Experience *</Label>
                <RadioGroup onValueChange={handleRadioChange} value={formData.yearsOfExperience} required>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2"><RadioGroupItem value="0-1" id="exp-0-1" /><Label htmlFor="exp-0-1">0-1 years</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="1-3" id="exp-1-3" /><Label htmlFor="exp-1-3">1-3 years</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="3-5" id="exp-3-5" /><Label htmlFor="exp-3-5">3-5 years</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="5+" id="exp-5+" /><Label htmlFor="exp-5+">5+ years</Label></div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resume-upload">Resume/CV *</Label>
                <div className="flex items-center gap-4">
                  <Label htmlFor="resume-upload" className="flex items-center gap-2 cursor-pointer border rounded-md px-4 py-2 hover:bg-muted">
                    <Upload className="h-4 w-4" />
                    <span>Upload Resume</span>
                  </Label>
                  <Input id="resume-upload" type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileChange} required />
                  {formData.resumeUrl && <span className="text-sm text-muted-foreground">{formData.resumeUrl}</span>}
                </div>
                <p className="text-xs text-muted-foreground">Accepted formats: PDF, DOC, DOCX. Max size: 5MB</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cover-letter-upload">Cover Letter (Optional)</Label>
                <div className="flex items-center gap-4">
                  <Label htmlFor="cover-letter-upload" className="flex items-center gap-2 cursor-pointer border rounded-md px-4 py-2 hover:bg-muted">
                    <Upload className="h-4 w-4" />
                    <span>Upload Cover Letter</span>
                  </Label>
                  <Input id="cover-letter-upload" type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileChange} />
                  {formData.coverLetterUrl && <span className="text-sm text-muted-foreground">{formData.coverLetterUrl}</span>}
                </div>
                <p className="text-xs text-muted-foreground">Accepted formats: PDF, DOC, DOCX. Max size: 5MB</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="additionalInfo">Additional Information</Label>
                <Textarea id="additionalInfo" value={formData.additionalInfo} onChange={handleInputChange} placeholder="Share anything else you'd like us to know." className="min-h-[100px]" />
              </div>

              <div className="flex items-start space-x-2 pt-2">
                <Checkbox id="terms" required />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="terms" className="text-sm font-normal leading-snug text-muted-foreground">
                    I agree to the{" "}<Link href="#" className="text-primary underline">terms and conditions</Link> and{" "}<Link href="#" className="text-primary underline">privacy policy</Link>.
                  </Label>
                </div>
              </div>
            </div>

            <CardFooter className="flex justify-between px-0">
              <Button variant="outline" type="button" asChild>
                <Link href="/jobs">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : "Submit Application"}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}