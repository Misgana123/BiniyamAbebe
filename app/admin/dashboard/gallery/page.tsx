"use client"

import React, { useState, useEffect, FormEvent, ChangeEvent } from "react"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Search, Trash, Edit, ImagePlus, Play, Loader2, MoreHorizontal } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import type { IGalleryItem } from "@/models/GalleryItem"
import Loading from "./loading"
import { useDialogState } from "@/hooks/use-dialog-state"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"

export default function GalleryPage() {
  const { toast } = useToast()
  const [galleryItems, setGalleryItems] = useState<IGalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Separate file states for clarity
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailForVideoFile, setThumbnailForVideoFile] = useState<File | null>(null);
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [thumbnailForVideoPreview, setThumbnailForVideoPreview] = useState<string | null>(null);

  // This state is managed locally, not by the hook, as it's a special case.
  const [isDeleteSelectedDialogOpen, setIsDeleteSelectedDialogOpen] = useState(false);

  const {
    isAddDialogOpen, isEditDialogOpen, isDeleteDialogOpen,
    currentItem, setCurrentItem,
    openAddDialog: baseOpenAddDialog, openEditDialog: baseOpenEditDialog,
    openDeleteDialog, closeAllDialogs: baseCloseAllDialogs
  } = useDialogState<IGalleryItem>()

  const resetFileState = () => {
    setImageFile(null); setVideoFile(null); setThumbnailForVideoFile(null);
    setImagePreview(null); setThumbnailForVideoPreview(null);
  }
  const closeAllDialogs = () => { resetFileState(); baseCloseAllDialogs(); }
  
  // Initialize the "Add New" dialog with a default type to show the correct fields
  const openAddDialog = () => { 
    resetFileState(); 
    baseOpenAddDialog({ type: 'image' }); 
  }
  const openEditDialog = (item: IGalleryItem) => { resetFileState(); baseOpenEditDialog(item); }

  const fetchGalleryItems = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/gallery")
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      setGalleryItems(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGalleryItems()
  }, [])

  const uploadFile = async (file: File, purpose?: string): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    if (purpose) formData.append("purpose", purpose);
    
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const result = await res.json();
    if (!result.success) throw new Error(result.error || "File upload failed");
    return result;
  }

  const handleSaveMedia = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;
    setIsSaving(true);
    let itemData = { ...currentItem };

    try {
      if (itemData.type === 'image') {
        if (imageFile) {
          const result = await uploadFile(imageFile, 'generateThumbnail');
          itemData.fullSize = result.fullSizeUrl;
          itemData.thumbnail = result.thumbnailUrl;
        }
      } else if (itemData.type === 'video') {
        if (videoFile) {
          const result = await uploadFile(videoFile);
          itemData.videoUrl = result.url;
        }
        if (thumbnailForVideoFile) {
          const result = await uploadFile(thumbnailForVideoFile);
          itemData.thumbnail = result.url;
        }
      }
      
      if (!itemData.galleryItemId || !itemData.title) throw new Error("Item ID and Title are required.");
      if (!itemData.thumbnail) throw new Error("A thumbnail is required.");
      if (itemData.type === 'video' && !itemData.videoUrl) throw new Error("A video file/URL is required.");
      if (itemData.type === 'image' && !itemData.fullSize) throw new Error("An image file/URL is required.");

      const isEditing = !!itemData._id;
      const url = isEditing ? `/api/gallery/${itemData.galleryItemId}` : "/api/gallery";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(itemData) });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      
      toast({ title: "Success", description: `Media item "${itemData.title}" has been saved.` });
      fetchGalleryItems();
      closeAllDialogs();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  const handleDeleteMedia = async () => {
    if (!currentItem?.galleryItemId) return;
    try {
        const res = await fetch(`/api/gallery/${currentItem.galleryItemId}`, { method: 'DELETE' });
        const result = await res.json();
        if (!result.success) throw new Error(result.error);
        toast({ title: 'Media Deleted', description: `"${currentItem.title}" has been deleted.` });
        fetchGalleryItems();
    } catch (err: any) {
        toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
        closeAllDialogs();
    }
  };

  const handleDeleteSelected = async () => {
    const itemsToDelete = galleryItems.filter(item => selectedItems.includes(item._id));
    
    try {
      const deletePromises = itemsToDelete.map(item => fetch(`/api/gallery/${item.galleryItemId}`, { method: 'DELETE' }).then(res => res.json()));
      const results = await Promise.all(deletePromises);
      const failed = results.filter(r => !r.success);
      if (failed.length > 0) throw new Error(`${failed.length} items failed to delete.`);

      toast({ title: "Success", description: `${selectedItems.length} items deleted.` });
      fetchGalleryItems();
    } catch (err: any) {
      toast({ title: "Error", description: `Failed to delete some items: ${err.message}`, variant: "destructive" });
    } finally {
      setSelectedItems([]);
      setIsDeleteSelectedDialogOpen(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const filteredItems = galleryItems.filter(item => (activeTab === "all" || item.type === activeTab) && item.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const toggleItemSelection = (id: string) => setSelectedItems(prev => prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]);
  const selectAllItems = () => setSelectedItems(prev => prev.length === filteredItems.length ? [] : filteredItems.map(item => item._id));

  if (loading && galleryItems.length === 0) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div><h1 className="text-3xl font-bold tracking-tight">Media Gallery</h1><p className="text-muted-foreground">Manage your images and videos for the website.</p></div>
        <Button onClick={openAddDialog} className="flex items-center gap-1"><ImagePlus className="h-4 w-4" /><span>Add Media</span></Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div><CardTitle>Gallery Management</CardTitle><CardDescription>View and manage all media files.</CardDescription></div>
            <div className="relative w-full md:w-64"><Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Search media..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} /></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
              <TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="image">Images</TabsTrigger><TabsTrigger value="video">Videos</TabsTrigger></TabsList>
            </Tabs>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={selectAllItems}>{selectedItems.length === filteredItems.length ? "Deselect All" : "Select All"}</Button>
              {selectedItems.length > 0 && (<Button variant="destructive" size="sm" onClick={() => setIsDeleteSelectedDialogOpen(true)}>Delete Selected ({selectedItems.length})</Button>)}
            </div>
          </div>
          
          {loading ? <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredItems.map((item) => (
              <div key={item._id} className={`relative group rounded-lg overflow-hidden border ${selectedItems.includes(item._id) ? "ring-2 ring-primary" : ""}`}>
                <div className="aspect-square relative">
                  <Image src={item.thumbnail || "/placeholder.svg"} alt={item.title} fill className="object-cover" />
                  {item.type === "video" && <div className="absolute inset-0 flex items-center justify-center bg-black/30"><Play className="h-10 w-10 text-white/80" /></div>}
                  <div className="absolute top-2 right-2 z-10">
                    <Checkbox checked={selectedItems.includes(item._id)} onCheckedChange={() => toggleItemSelection(item._id)} className="bg-white/80 border-gray-400" />
                  </div>
                </div>
                <div className="p-2 bg-card"><h3 className="font-medium text-sm truncate">{item.title}</h3></div>
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                  <Button variant="outline" size="icon" className="h-8 w-8 bg-white/80" onClick={() => openEditDialog(item)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="outline" size="icon" className="h-8 w-8 bg-white/80" onClick={() => openDeleteDialog(item)}><Trash className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isEditDialogOpen ? 'Edit' : 'Add New'} Media</DialogTitle></DialogHeader>
          {currentItem && (
            <form onSubmit={handleSaveMedia}>
              <div className="grid gap-6 py-4 pr-4">
                <div className="space-y-2"><Label>Gallery Item ID (slug)</Label><Input value={currentItem.galleryItemId || ''} onChange={e => setCurrentItem({...currentItem, galleryItemId: e.target.value})} required/></div>
                <div className="space-y-2"><Label>Title</Label><Input value={currentItem.title || ''} onChange={e => setCurrentItem({...currentItem, title: e.target.value})} required/></div>
                <div className="space-y-2"><Label>Type</Label><Select value={currentItem.type || 'image'} onValueChange={value => setCurrentItem({...currentItem, type: value as any})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="image">Image</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent></Select></div>

                {currentItem.type === 'image' && (
                  <div className="space-y-2">
                    <Label>Image File*</Label>
                    <div className="flex items-center gap-4">
                      <Image src={imagePreview || currentItem.thumbnail || "/placeholder.svg"} alt="Preview" width={96} height={96} className="h-24 w-24 rounded-md border object-cover"/>
                      <Input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }}} className="max-w-xs"/>
                    </div>
                    {isEditDialogOpen && !imageFile && <p className="text-xs text-muted-foreground">Upload a new image to replace the existing one and its thumbnail.</p>}
                  </div>
                )}

                {currentItem.type === 'video' && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label>Video File*</Label>
                      <Input type="file" accept="video/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) setVideoFile(file); }} className="max-w-xs"/>
                      {isEditDialogOpen && !videoFile && <p className="text-xs text-muted-foreground">Current video: {currentItem.videoUrl}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Custom Thumbnail Image*</Label>
                       <div className="flex items-center gap-4">
                          <Image src={thumbnailForVideoPreview || currentItem.thumbnail || "/placeholder.svg"} alt="Thumbnail Preview" width={96} height={96} className="h-24 w-24 rounded-md border object-cover"/>
                          <Input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setThumbnailForVideoFile(file); setThumbnailForVideoPreview(URL.createObjectURL(file)); }}} className="max-w-xs"/>
                       </div>
                       {isEditDialogOpen && !thumbnailForVideoFile && <p className="text-xs text-muted-foreground">Upload to replace existing thumbnail.</p>}
                    </div>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>{isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : "Save Media"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={handleDeleteMedia} itemName={currentItem?.title}/>
      <ConfirmDeleteDialog isOpen={isDeleteSelectedDialogOpen} onOpenChange={setIsDeleteSelectedDialogOpen} onConfirm={handleDeleteSelected} itemName={`${selectedItems.length} items`}/>
    </div>
  )
}