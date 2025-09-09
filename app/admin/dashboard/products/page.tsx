// app/admin/dashboard/products/page.tsx
"use client"

import React, { useState, useEffect, FormEvent, ChangeEvent } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { PackagePlus, Loader2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/admin/page-header"
import { DataTable } from "@/components/admin/data-table"
import { SimpleActionButtons } from "@/components/admin/action-buttons"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import { useDialogState } from "@/hooks/use-dialog-state"
import type { IProduct } from "@/models/Product"
import type { ISector } from "@/models/Sector"
// --- NEW IMPORT ---
import type { ICompany } from "@/models/Company"

export default function ProductsPage() {
  const { toast } = useToast()
  const [products, setProducts] = useState<IProduct[]>([])
  const [sectors, setSectors] = useState<ISector[]>([])
  // --- NEW STATE ---
  const [companies, setCompanies] = useState<ICompany[]>([])

  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const {
    isAddDialogOpen, isEditDialogOpen, isDeleteDialogOpen,
    currentItem: currentProduct, setCurrentItem: setCurrentProduct,
    openAddDialog: baseOpenAddDialog, openEditDialog: baseOpenEditDialog,
    openDeleteDialog, closeAllDialogs: baseCloseAllDialogs,
  } = useDialogState<IProduct>()

  const resetFileState = () => { setImageFile(null); setImagePreview(null); }
  const closeAllDialogs = () => { resetFileState(); baseCloseAllDialogs(); }
  const openAddDialog = () => { resetFileState(); baseOpenAddDialog(); }
  const openEditDialog = (item: IProduct) => { resetFileState(); baseOpenEditDialog(item); }

  const fetchData = async () => {
    try {
      setLoading(true)
      // --- MODIFIED: Fetch companies as well ---
      const [productsRes, sectorsRes, companiesRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/sectors"),
        fetch("/api/companies"),
      ])
      const productsResult = await productsRes.json()
      const sectorsResult = await sectorsRes.json()
      const companiesResult = await companiesRes.json()

      if (!productsResult.success) throw new Error(productsResult.error)
      if (!sectorsResult.success) throw new Error(sectorsResult.error)
      if (!companiesResult.success) throw new Error(companiesResult.error)
      
      setProducts(productsResult.data)
      setSectors(sectorsResult.data)
      setCompanies(companiesResult.data) // <-- Set companies state
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
  }

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentProduct) return;
    setIsSaving(true);
    let productData = { ...currentProduct };

    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("purpose", "generateThumbnailOnly");

        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadResult = await uploadRes.json();
        if (!uploadResult.success) throw new Error("Image upload failed: " + uploadResult.error);
        productData.image = uploadResult.url;
      }

      if (!productData.image && !isEditDialogOpen) throw new Error("An image is required for new products.");

      const isEditing = !!productData._id;
      const url = isEditing ? `/api/products/${productData.productId}` : "/api/products";
      const method = isEditing ? "PUT" : "POST";

      const saveRes = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(productData) });
      const saveResult = await saveRes.json();
      if (!saveResult.success) throw new Error(saveResult.error);

      toast({ title: "Success", description: `Product "${productData.name}" has been saved.` });
      fetchData();
      closeAllDialogs();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  const handleDeleteProduct = async () => {
    if (!currentProduct?.productId) return
    try {
      const res = await fetch(`/api/products/${currentProduct.productId}`, { method: "DELETE" })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)

      toast({ title: "Product Deleted", description: `"${currentProduct.name}" has been deleted.` })
      fetchData()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      closeAllDialogs()
    }
  }

  const searchFunction = (product: IProduct, searchTerm: string) => {
    const term = searchTerm.toLowerCase()
    return (
      product.name.toLowerCase().includes(term) ||
      product.companyId.toLowerCase().includes(term) ||
      product.primaryCategory.toLowerCase().includes(term)
    )
  }
  
  // --- MODIFIED: Columns now display names instead of IDs ---
  const columns = [
    { header: "Image", accessorKey: (product: IProduct) => (
        <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted">
          <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
        </div>
      ),
    },
    { header: "Name", accessorKey: "name", cell: (product: IProduct) => <div className="font-medium">{product.name}</div> },
    { header: "Company", cell: (product: IProduct) => companies.find(c => c.companyId === product.companyId)?.name || product.companyId },
    { header: "Category", cell: (product: IProduct) => sectors.find(s => s.sectorId === product.primaryCategory)?.name || product.primaryCategory },
    { header: "Description", accessorKey: "description", cell: (product: IProduct) => <div className="max-w-xs truncate">{product.description}</div> },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products & Services"
        description="Manage your products and services across all sectors."
        action={{ label: "Add Product", icon: <PackagePlus className="mr-2 h-4 w-4" />, onClick: openAddDialog }}
      />

      <DataTable
        data={products}
        columns={columns}
        isLoading={loading}
        searchPlaceholder="Search products..."
        searchFunction={searchFunction}
        title="Product Inventory"
        renderActions={(product: IProduct) => (
          <SimpleActionButtons
            onEdit={() => openEditDialog(product)}
            onDelete={() => openDeleteDialog(product)}
          />
        )}
      />

      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isEditDialogOpen ? "Edit" : "Add New"} Product</DialogTitle></DialogHeader>
          {currentProduct && (
            <form onSubmit={handleSaveProduct}>
              <div className="grid gap-4 py-4 pr-4">
                <div className="space-y-2"><Label>Product ID (unique slug)</Label><Input value={currentProduct.productId || ''} onChange={e => setCurrentProduct({ ...currentProduct, productId: e.target.value.toLowerCase().replace(/\s+/g, '-')})} required disabled={isEditDialogOpen} /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Product Name</Label><Input value={currentProduct.name || ''} onChange={e => setCurrentProduct({ ...currentProduct, name: e.target.value })} required/></div>
                  
                  {/* --- MODIFIED: Company ID Input to Dropdown --- */}
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Select value={currentProduct.companyId} onValueChange={value => setCurrentProduct({ ...currentProduct, companyId: value })} required>
                      <SelectTrigger><SelectValue placeholder="Select a company" /></SelectTrigger>
                      <SelectContent>
                        {companies.map(company => <SelectItem key={company.companyId} value={company.companyId}>{company.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* --- MODIFIED: Primary Category Input to Dropdown --- */}
                  <div className="space-y-2">
                    <Label>Primary Category</Label>
                    <Select value={currentProduct.primaryCategory} onValueChange={value => setCurrentProduct({ ...currentProduct, primaryCategory: value })} required>
                      <SelectTrigger><SelectValue placeholder="Select a primary category" /></SelectTrigger>
                      <SelectContent>
                        {sectors.map(sector => <SelectItem key={sector.sectorId} value={sector.sectorId}>{sector.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2"><Label>Related Sector (Optional)</Label>
                    <Select value={currentProduct.relatedSectorId} onValueChange={value => setCurrentProduct({ ...currentProduct, relatedSectorId: value })}>
                      <SelectTrigger><SelectValue placeholder="Select a related sector" /></SelectTrigger>
                      <SelectContent>
                        {sectors.map(sector => <SelectItem key={sector.sectorId} value={sector.sectorId}>{sector.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2"><Label>Short Description</Label><Textarea value={currentProduct.description || ''} onChange={e => setCurrentProduct({ ...currentProduct, description: e.target.value })} rows={2} required/></div>
                <div className="space-y-2"><Label>Detailed Information</Label><Textarea value={currentProduct.details || ''} onChange={e => setCurrentProduct({ ...currentProduct, details: e.target.value })} rows={4} required/></div>
                
                <div className="space-y-2">
                  <Label>Product Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-24 rounded-md overflow-hidden border bg-muted">
                      <Image 
                        src={imagePreview || currentProduct.image || "/placeholder.svg"} 
                        alt="Product preview" 
                        fill 
                        className="object-cover" 
                      />
                    </div>
                    <Input id="image-upload" type="file" accept="image/*" onChange={handleFileChange} className="max-w-xs" />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : "Save Product"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={handleDeleteProduct} itemName={currentProduct?.name} />
    </div>
  )
}