// app/admin/dashboard/companies/page.tsx
"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, PlusCircle, Eye, Edit, Trash } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

// Import your custom hook and modal content components
import { useDialogState } from "@/hooks/use-dialog-state";
import CompanyDetailModalContent from "@/components/CompanyDetailModalContent";

import type { ICompany } from "@/models/Company";

type CompanyData = ICompany;

// This is the default state for a new company form
const defaultCompanyState: Partial<CompanyData> = {
  name: "",
  companyId: "",
  slug: "",
  shortDescription: "",
  fullDescription: "",
  founded: new Date().getFullYear(),
  sectorIds: [],
};

export default function CompaniesPage() {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<CompanyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // This state will hold the data for the form fields
  const [formData, setFormData] = useState<Partial<CompanyData>>(defaultCompanyState);

  // Use your powerful custom hook to manage all dialog states
  const {
    isViewDialogOpen,
    isEditDialogOpen,
    isAddDialogOpen,
    isDeleteDialogOpen,
    currentItem,
    openViewDialog,
    openAddDialog,
    openEditDialog,
    openDeleteDialog,
    closeAllDialogs,
  } = useDialogState<CompanyData>();

  // Populate form data when the edit dialog is opened
  useEffect(() => {
    if (isEditDialogOpen && currentItem) {
      setFormData(currentItem);
    } else if (isAddDialogOpen) {
      setFormData(defaultCompanyState);
    }
  }, [isEditDialogOpen, isAddDialogOpen, currentItem]);

  // Centralized function to fetch companies from the API
  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/companies");
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to fetch companies");
      }
      setCompanies(result.data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);
  
  // Handler for saving a company (handles both Add and Edit)
  const handleSaveCompany = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const isEditing = !!formData._id;
    const url = isEditing ? `/api/companies/${formData.companyId}` : "/api/companies";
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || `Failed to ${isEditing ? 'update' : 'create'} company`);
      }
      toast({ title: "Success", description: `Company successfully ${isEditing ? 'updated' : 'created'}.` });
      closeAllDialogs();
      fetchCompanies(); // Refresh the list
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  // Handler for confirming deletion
  const handleConfirmDelete = async () => {
    if (!currentItem) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/companies/${currentItem.companyId}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to delete company");
      }
      toast({ title: "Success", description: "Company has been deleted." });
      closeAllDialogs();
      fetchCompanies(); // Refresh the list
    } catch (err: any) {
       toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Companies</h1>
          <p className="text-muted-foreground">Manage the companies in your business group.</p>
        </div>
        <Button onClick={() => openAddDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Company
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company List</CardTitle>
          <CardDescription>A list of all registered companies.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead>Sectors</TableHead>
                <TableHead>Founded</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
              ) : companies.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No companies found. Add one to get started.</TableCell></TableRow>
              ) : (
                companies.map((company) => (
                  <TableRow key={company._id}>
                    <TableCell className="font-medium">{company.name}</TableCell>
                    <TableCell className="text-muted-foreground">{company.sectorIds.join(", ")}</TableCell>
                    <TableCell className="text-muted-foreground">{company.founded}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openViewDialog(company)}><Eye className="mr-2 h-4 w-4" /></Button>
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(company)}><Edit className="mr-2 h-4 w-4" /></Button>
                        <Button variant="destructive" size="sm" onClick={() => openDeleteDialog(company)}><Trash className="mr-2 h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* --- Dialog for Viewing Company Details --- */}
      <Dialog open={isViewDialogOpen} onOpenChange={(isOpen) => !isOpen && closeAllDialogs()}>
        <DialogContent className="sm:max-w-3xl md:max-w-4xl lg:max-w-5xl p-0 overflow-hidden max-h-[90vh]">
          <DialogHeader className="p-6 pb-0"><DialogTitle>{currentItem ? `${currentItem.name} Details` : "Company Details"}</DialogTitle></DialogHeader>
          {currentItem && <CompanyDetailModalContent company={currentItem as CompanyData} />}
        </DialogContent>
      </Dialog>

      {/* --- Dialog for ADDING or EDITING a Company --- */}
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={(isOpen) => !isOpen && closeAllDialogs()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{formData._id ? "Edit Company" : "Add New Company"}</DialogTitle>
            <DialogDescription>{formData._id ? "Make changes to the company details here." : "Fill out the form to add a new company."}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveCompany} className="space-y-4 py-4">
            <div className="space-y-2"><Label htmlFor="name">Company Name</Label><Input id="name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required /></div>
            <div className="space-y-2"><Label htmlFor="companyId">Company ID (slug)</Label><Input id="companyId" placeholder="e.g., biniyam-abebe" value={formData.companyId} onChange={(e) => setFormData({...formData, companyId: e.target.value, slug: e.target.value})} required disabled={!!formData._id}/></div>
            <div className="space-y-2"><Label htmlFor="founded">Founded Year</Label><Input id="founded" type="number" value={formData.founded} onChange={(e) => setFormData({...formData, founded: parseInt(e.target.value)})} /></div>
            <div className="space-y-2"><Label htmlFor="sectorIds">Sector IDs (comma-separated)</Label><Input id="sectorIds" placeholder="e.g., import,export" value={formData.sectorIds?.join(",")} onChange={(e) => setFormData({...formData, sectorIds: e.target.value.split(',').map(s => s.trim())})} /></div>
            <div className="space-y-2"><Label htmlFor="shortDescription">Short Description</Label><Textarea id="shortDescription" value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} /></div>
            <div className="space-y-2"><Label htmlFor="fullDescription">Full Description</Label><Textarea id="fullDescription" value={formData.fullDescription} onChange={(e) => setFormData({...formData, fullDescription: e.target.value})} rows={5} /></div>
            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={closeAllDialogs}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* --- Dialog for Confirming Deletion --- */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={(isOpen) => !isOpen && closeAllDialogs()}>
         <DialogContent>
            <DialogHeader>
                <DialogTitle>Are you absolutely sure?</DialogTitle>
                <DialogDescription>
                    This action cannot be undone. This will permanently delete the company
                    <strong> &quot;{currentItem?.name}&quot;</strong> and all associated data.
                </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                <Button variant="destructive" onClick={handleConfirmDelete} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Confirm Delete"}</Button>
            </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}