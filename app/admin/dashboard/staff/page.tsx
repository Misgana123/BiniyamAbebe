"use client"

import { useState, useEffect, FormEvent, ChangeEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Edit, Trash, Plus, Search, Mail, Phone, Linkedin, Loader2, Upload } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { useDialogState } from "@/hooks/use-dialog-state"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import { PageHeader } from "@/components/admin/page-header"
import type { IStaffMember } from "@/models/StaffMember"
import Loading from "./loading"
import Image from "next/image"

const STAFF_CATEGORIES = ["Executive Leadership", "Management", "Departments"];

export default function StaffPage() {
  const { toast } = useToast()
  const [staff, setStaff] = useState<IStaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const {
    isAddDialogOpen, isEditDialogOpen, isDeleteDialogOpen,
    currentItem: currentStaff, setCurrentItem: setCurrentStaff,
    openAddDialog: baseOpenAddDialog, openEditDialog: baseOpenEditDialog,
    openDeleteDialog, closeAllDialogs: baseCloseAllDialogs,
  } = useDialogState<IStaffMember>()

  const resetFileState = () => {
    setImageFile(null);
    setImagePreview(null);
  };
  const closeAllDialogs = () => { resetFileState(); baseCloseAllDialogs(); };
  const openAddDialog = () => { resetFileState(); baseOpenAddDialog(); };
  const openEditDialog = (item: IStaffMember) => { resetFileState(); baseOpenEditDialog(item); };

  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("All")

  const fetchStaff = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/staff")
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      setStaff(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStaff()
  }, [])

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentStaff) return
    setIsSaving(true);
    let staffDataToSave = { ...currentStaff };

    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("purpose", "generateThumbnailOnly"); // Tell API to resize

        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadResult = await uploadRes.json();
        if (!uploadResult.success) throw new Error("Image upload failed: " + uploadResult.error);
        
        staffDataToSave.image = uploadResult.url; // Save the thumbnail URL
      }

      const isEditing = !!staffDataToSave._id
      const url = isEditing ? `/api/staff/${staffDataToSave.staffId}` : "/api/staff"
      const method = isEditing ? "PUT" : "POST"

      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(staffDataToSave) })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)

      toast({ title: "Success", description: `Staff member ${staffDataToSave.name} has been saved.` })
      fetchStaff()
      closeAllDialogs();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setIsSaving(false);
    }
  }

  const confirmDelete = async () => {
    if (!currentStaff?.staffId) return
    try {
      const res = await fetch(`/api/staff/${currentStaff.staffId}`, { method: "DELETE" })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)

      toast({ title: "Staff Member Deleted", description: `${currentStaff.name} has been removed.` })
      fetchStaff()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      closeAllDialogs()
    }
  }

  const departments = ["All", ...Array.from(new Set(staff.map((person) => person.department).filter(Boolean) as string[]))];
  const filteredStaff = staff.filter((person) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = person.name.toLowerCase().includes(searchLower) || person.position.toLowerCase().includes(searchLower);
    const matchesDepartment = departmentFilter === "All" || person.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  if (loading && staff.length === 0) return <Loading />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management"
        description="Manage your company's staff and team members."
        action={{ label: "Add Staff", icon: <Plus className="mr-2 h-4 w-4" />, onClick: openAddDialog }}
      />

      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-64 space-y-4">
          <Card>
            <CardHeader><CardTitle>Filter by Department</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {departments.map((dept) => (
                  <div key={dept} className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted ${departmentFilter === dept ? "bg-muted" : ""}`} onClick={() => setDepartmentFilter(dept)}>
                    <span>{dept}</span>
                    <span className="text-sm text-muted-foreground">{dept === "All" ? staff.length : staff.filter((p) => p.department === dept).length}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex-1">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <CardTitle>Staff Members</CardTitle>
                <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input type="search" placeholder="Search staff..." className="pl-8 w-full md:w-[300px]" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Position</TableHead><TableHead>Category</TableHead><TableHead>Contact</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loading && <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></TableCell></TableRow>}
                  {!loading && filteredStaff.map((person) => (
                    <TableRow key={person._id}>
                      <TableCell><div className="flex items-center gap-3"><Avatar className="h-10 w-10"><AvatarImage src={person.image || "/placeholder.svg"} /><AvatarFallback>{person.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar><div className="font-medium">{person.name}</div></div></TableCell>
                      <TableCell>{person.position}</TableCell>
                      <TableCell>{person.category}</TableCell>
                      <TableCell><div className="flex flex-col text-sm"><div className="flex items-center gap-1"><Mail className="h-3 w-3 text-muted-foreground" /><span className="truncate max-w-[150px]">{person.email}</span></div>{person.phone && <div className="flex items-center gap-1"><Phone className="h-3 w-3 text-muted-foreground" /><span>{person.phone}</span></div>}</div></TableCell>
                      <TableCell className="text-right"><div className="flex justify-end gap-2"><Button variant="ghost" size="icon" onClick={() => openEditDialog(person)}><Edit className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => openDeleteDialog(person)}><Trash className="h-4 w-4" /></Button></div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isAddDialogOpen ? "Add New" : "Edit"} Staff Member</DialogTitle></DialogHeader>
          {currentStaff && (
            <form onSubmit={handleSave}>
              <div className="grid gap-4 py-4 pr-4">
                <div className="space-y-2">
                  <Label>Profile Image</Label>
                  <div className="flex items-center gap-4">
                    <Image src={imagePreview || currentStaff.image || "/placeholder.svg"} alt="Staff Preview" width={96} height={96} className="h-24 w-24 rounded-full border object-cover bg-muted"/>
                    <Input id="image-upload" type="file" accept="image/*" onChange={handleFileChange} className="max-w-xs"/>
                  </div>
                </div>

                <div className="space-y-2"><Label>Staff ID (unique slug)</Label><Input value={currentStaff.staffId || ''} onChange={(e) => setCurrentItem({ ...currentStaff, staffId: e.target.value.toLowerCase().replace(/\s+/g, '-')})} required /></div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Full Name</Label><Input value={currentStaff.name || ''} onChange={(e) => setCurrentItem({ ...currentStaff, name: e.target.value })} required /></div>
                    <div className="space-y-2"><Label>Position</Label><Input value={currentStaff.position || ''} onChange={(e) => setCurrentItem({ ...currentStaff, position: e.target.value })} required /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Staff Category</Label>
                        <Select value={currentStaff.category} onValueChange={(value) => setCurrentItem({ ...currentStaff, category: value as any })}>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent>{STAFF_CATEGORIES.map((cat) => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2"><Label>Department</Label><Input value={currentStaff.department || ''} onChange={(e) => setCurrentItem({ ...currentStaff, department: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Email</Label><Input type="email" value={currentStaff.email || ''} onChange={(e) => setCurrentItem({ ...currentStaff, email: e.target.value })} required /></div>
                    <div className="space-y-2"><Label>Phone</Label><Input value={currentStaff.phone || ''} onChange={(e) => setCurrentItem({ ...currentStaff, phone: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label>LinkedIn Profile URL</Label><Input value={currentStaff.linkedin || ''} onChange={(e) => setCurrentItem({ ...currentStaff, linkedin: e.target.value })} /></div>
                <div className="space-y-2"><Label>Biography</Label><Textarea value={currentStaff.bio || ''} onChange={(e) => setCurrentItem({ ...currentStaff, bio: e.target.value })} rows={4} /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : "Save Staff Member"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={confirmDelete} itemName={currentStaff?.name} />
    </div>
  )
}