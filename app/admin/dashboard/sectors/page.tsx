"use client"

import { useState, useEffect, FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Globe, Edit, Trash, Plus, Search, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { PageHeader } from "@/components/admin/page-header"
import { DataTable } from "@/components/admin/data-table"
import { SimpleActionButtons } from "@/components/admin/action-buttons"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import { useDialogState } from "@/hooks/use-dialog-state"
import type { ISector } from "@/models/Sector"
import { ICON_MAP } from "@/lib/constants"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function SectorsPage() {
  const { toast } = useToast()
  const [sectors, setSectors] = useState<ISector[]>([])
  const [loading, setLoading] = useState(true)

  const {
    isAddDialogOpen,
    isEditDialogOpen,
    isDeleteDialogOpen,
    currentItem: currentSector,
    setCurrentItem: setCurrentSector,
    openAddDialog,
    openEditDialog,
    openDeleteDialog,
    closeAllDialogs,
  } = useDialogState<ISector>()

  const fetchSectors = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/sectors")
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      setSectors(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSectors()
  }, [])

  const handleSaveSector = async (e: FormEvent) => {
    e.preventDefault()
    if (!currentSector) return

    const isEditing = !!currentSector._id
    try {
      const url = isEditing ? `/api/sectors/${currentSector.sectorId}` : "/api/sectors"
      const method = isEditing ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentSector),
      })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      
      toast({ title: "Success", description: `Sector "${currentSector.name}" has been saved.` })
      fetchSectors()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      closeAllDialogs()
    }
  }

  const handleDeleteSector = async () => {
    if (!currentSector?.sectorId) return
    try {
      const res = await fetch(`/api/sectors/${currentSector.sectorId}`, { method: "DELETE" })
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      
      toast({ title: "Sector Deleted", description: `"${currentSector.name}" has been deleted.` })
      fetchSectors()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      closeAllDialogs()
    }
  }

  const handleStatChange = (index: number, field: 'label' | 'value', value: string) => {
    if (!currentSector) return
    const newStats = [...(currentSector.stats || [])]
    newStats[index] = { ...newStats[index], [field]: value }
    setCurrentSector({ ...currentSector, stats: newStats })
  }

  const addStat = () => {
    if (!currentSector) return
    const newStats = [...(currentSector.stats || []), { label: '', value: '' }]
    setCurrentSector({ ...currentSector, stats: newStats })
  }
  
  const removeStat = (index: number) => {
    if (!currentSector) return
    const newStats = (currentSector.stats || []).filter((_, i) => i !== index)
    setCurrentSector({ ...currentSector, stats: newStats })
  }

  const searchFunction = (sector: ISector, searchTerm: string) => sector.name.toLowerCase().includes(searchTerm.toLowerCase())

  const columns = [
    { header: "Icon", accessorKey: (sector: ISector) => {
        const IconComponent = ICON_MAP[sector.iconName]
        return IconComponent ? <IconComponent className="h-6 w-6" /> : <Globe className="h-6 w-6 text-muted-foreground" />
      }
    },
    { header: "Name", accessorKey: "name", cell: (sector: ISector) => <div className="font-medium">{sector.name}</div> },
    { header: "Sector ID", accessorKey: "sectorId" },
    { header: "Stats", accessorKey: (sector: ISector) => (sector.stats || []).length },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Business Sectors" description="Manage your business sectors and categories." action={{ label: "Add Sector", icon: <Plus className="mr-2 h-4 w-4" />, onClick: openAddDialog }} />
      <DataTable data={sectors} columns={columns} isLoading={loading} searchPlaceholder="Search sectors..." searchFunction={searchFunction} title="Business Sectors"
        renderActions={(sector: ISector) => (
          <SimpleActionButtons onEdit={() => openEditDialog(sector)} onDelete={() => openDeleteDialog(sector)} />
        )}
      />

      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          {/* 
            THIS IS THE CORRECTED LINE. 
            It now uses `isEditDialogOpen` which is correctly defined by the hook.
          */}
          <DialogHeader><DialogTitle>{isEditDialogOpen ? "Edit" : "Add New"} Sector</DialogTitle></DialogHeader>
          {currentSector && (
            <form onSubmit={handleSaveSector}>
              <div className="grid gap-4 py-4 pr-4">
                <div className="space-y-2"><Label>Sector ID (unique slug)</Label><Input value={currentSector.sectorId || ''} onChange={(e) => setCurrentSector({ ...currentSector, sectorId: e.target.value.toLowerCase().replace(/\s+/g, '-')})} required /></div>
                <div className="space-y-2"><Label>Sector Name</Label><Input value={currentSector.name || ''} onChange={(e) => setCurrentSector({ ...currentSector, name: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={currentSector.description || ''} onChange={(e) => setCurrentSector({ ...currentSector, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Icon Name</Label>
                    <Select value={currentSector.iconName} onValueChange={value => setCurrentSector({ ...currentSector, iconName: value })}>
                        <SelectTrigger><SelectValue placeholder="Select an icon"/></SelectTrigger>
                        <SelectContent>{Object.keys(ICON_MAP).map(iconName => <SelectItem key={iconName} value={iconName}>{iconName}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Color Class</Label><Input value={currentSector.color || ''} onChange={(e) => setCurrentSector({ ...currentSector, color: e.target.value })} placeholder="e.g., from-blue-500/20" /></div>
                </div>
                
                <div className="space-y-4 pt-4">
                    <Label>Stats</Label>
                    {(currentSector.stats || []).map((stat, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <Input placeholder="Label" value={stat.label} onChange={e => handleStatChange(index, 'label', e.target.value)} />
                            <Input placeholder="Value" value={String(stat.value)} onChange={e => handleStatChange(index, 'value', e.target.value)} />
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeStat(index)}><Trash className="h-4 w-4"/></Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={addStat}><Plus className="mr-2 h-4 w-4"/>Add Stat</Button>
                </div>
              </div>
              <DialogFooter><Button variant="outline" type="button" onClick={closeAllDialogs}>Cancel</Button><Button type="submit">Save Sector</Button></DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={handleDeleteSector} itemName={currentSector?.name} />
    </div>
  )
}