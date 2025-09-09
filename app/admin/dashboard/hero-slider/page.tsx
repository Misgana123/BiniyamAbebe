"use client"

import { useState, useEffect, FormEvent, ChangeEvent } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { PageHeader } from "@/components/admin/page-header"
import { DataTable } from "@/components/admin/data-table"
import { SimpleActionButtons } from "@/components/admin/action-buttons"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import { useDialogState } from "@/hooks/use-dialog-state"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Loader2 } from "lucide-react"
import type { IHeroSlide } from "@/models/HeroSlide"

export default function HeroSliderPage() {
  const { toast } = useToast()
  const [slides, setSlides] = useState<IHeroSlide[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const {
    isAddDialogOpen, isEditDialogOpen, isDeleteDialogOpen,
    currentItem: currentSlide, setCurrentItem: setCurrentSlide,
    openAddDialog: baseOpenAddDialog, openEditDialog: baseOpenEditDialog,
    openDeleteDialog, closeAllDialogs: baseCloseAllDialogs,
  } = useDialogState<IHeroSlide>()

  const resetFileState = () => { setImageFile(null); setImagePreview(null); }
  const closeAllDialogs = () => { resetFileState(); baseCloseAllDialogs(); }
  const openAddDialog = () => { resetFileState(); baseOpenAddDialog({ order: (slides.length + 1) }); }
  const openEditDialog = (item: IHeroSlide) => { resetFileState(); baseOpenEditDialog(item); }

  const fetchSlides = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/hero-slides")
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      setSlides(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSlides() }, [])
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
  }

  // --- CORRECTED SAVE LOGIC ---
  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentSlide) return;
    setIsSaving(true);
    let slideData = { ...currentSlide };

    try {
      // Step 1: Upload a new image ONLY if one has been selected in the file input.
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("purpose", "generateHero");

        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadResult = await uploadRes.json();
        if (!uploadResult.success) throw new Error("Image upload failed: " + uploadResult.error);
        
        slideData.image = uploadResult.url;
      }
      
      // Step 2: Validate that an image exists.
      // This is true if an old image was already there OR if a new one was just uploaded.
      if (!slideData.image) {
        throw new Error("An image is required. Please upload one.");
      }

      // Step 3: Save the slide data to the database.
      const isEditing = !!slideData._id;
      const url = isEditing ? `/api/hero-slides/${slideData.slideId}` : "/api/hero-slides";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(slideData) });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      
      toast({ title: "Success", description: `Slide "${slideData.title}" has been saved.` });
      fetchSlides();
      closeAllDialogs();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  const confirmDelete = async () => {
    if (!currentSlide?.slideId) return;
    try {
      const res = await fetch(`/api/hero-slides/${currentSlide.slideId}`, { method: 'DELETE' });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      toast({ title: 'Slide Deleted', description: `"${currentSlide.title}" has been deleted.` });
      fetchSlides();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      closeAllDialogs();
    }
  };

  const columns = [
    { header: "Image", accessorKey: (slide: IHeroSlide) => (<Image src={slide.image} alt={slide.title} width={100} height={56} className="h-14 w-24 rounded-md object-cover bg-muted" />) },
    { header: "Order", accessorKey: "order" },
    { header: "Title", accessorKey: "title", cell: (slide: IHeroSlide) => <div className="font-medium">{slide.title}</div> },
    { header: "CTA", accessorKey: "cta" },
    { header: "Link", accessorKey: "link" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Hero Slider Management" description="Manage the slides appearing on your homepage banner." action={{ label: "Add Slide", icon: <Plus className="mr-2 h-4 w-4" />, onClick: openAddDialog }} />
      <DataTable data={slides} columns={columns} isLoading={loading} searchPlaceholder="Search slides..." title="Homepage Slides"
        renderActions={(slide: IHeroSlide) => (<SimpleActionButtons onEdit={() => openEditDialog(slide)} onDelete={() => openDeleteDialog(slide)} />)}
      />
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isEditDialogOpen ? "Edit" : "Add New"} Slide</DialogTitle></DialogHeader>
          {currentSlide && (
            <form onSubmit={handleSave}>
              <div className="grid gap-4 py-4 pr-4">
                <div className="space-y-2"><Label>Image</Label>
                  <div className="flex items-center gap-4">
                    <Image src={imagePreview || currentSlide.image || "/placeholder.svg"} alt="Preview" width={160} height={90} className="h-24 w-40 rounded-md border object-cover bg-muted"/>
                    <Input id="image-upload" type="file" accept="image/*" onChange={handleFileChange} className="max-w-xs"/>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Title *</Label><Input value={currentSlide.title || ''} onChange={(e) => setCurrentSlide({ ...currentSlide, title: e.target.value })} required /></div>
                  <div className="space-y-2"><Label>Order</Label><Input type="number" value={currentSlide.order || 0} onChange={(e) => setCurrentSlide({ ...currentSlide, order: Number(e.target.value) })} /></div>
                </div>
                <div className="space-y-2"><Label>Description *</Label><Textarea value={currentSlide.description || ''} onChange={(e) => setCurrentSlide({ ...currentSlide, description: e.target.value })} required /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>CTA Button Text *</Label><Input value={currentSlide.cta || ''} onChange={(e) => setCurrentSlide({ ...currentSlide, cta: e.target.value })} required /></div>
                  <div className="space-y-2"><Label>Button Link *</Label><Input value={currentSlide.link || ''} onChange={(e) => setCurrentSlide({ ...currentSlide, link: e.target.value })} placeholder="/sectors/import" required /></div>
                </div>
                 <div className="space-y-2"><Label>Slide ID (unique slug) *</Label><Input value={currentSlide.slideId || ''} onChange={(e) => setCurrentSlide({ ...currentSlide, slideId: e.target.value })} required /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>{isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : "Save Slide"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={confirmDelete} itemName={currentSlide?.title} />
    </div>
  )
}