"use client"

import { useState, useEffect, FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Edit, Save, Plus, Trash2, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Loading from "./loading"
import { ICON_MAP } from "@/lib/constants"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useDialogState } from "@/hooks/use-dialog-state"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { DataTable } from "@/components/admin/data-table"
import { SimpleActionButtons } from "@/components/admin/action-buttons"

// --- CHANGE 1: Add a unique ID to the Achievement interface ---
interface Achievement {
  _id: string; // A unique client-side ID for reliable editing/deleting
  icon: keyof typeof ICON_MAP;
  title: string;
  description: string;
}
interface AboutSection {
  title: string;
  text: string;
}
interface AboutContent {
  about_us_overview?: AboutSection;
  about_us_mission?: AboutSection;
  about_us_vision?: AboutSection;
  about_us_achievements?: Achievement[];
}

const TEXT_CONTENT_KEYS: (keyof AboutContent)[] = ['about_us_overview', 'about_us_mission', 'about_us_vision'];

export default function AboutUsPage() {
  const { toast } = useToast()
  const [content, setContent] = useState<AboutContent>({})
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const {
    isAddDialogOpen, isEditDialogOpen, isDeleteDialogOpen,
    currentItem: currentAchievement, setCurrentItem: setCurrentAchievement,
    openAddDialog, openEditDialog, openDeleteDialog, closeAllDialogs,
  } = useDialogState<Achievement>()

  // --- CHANGE 2: Helper function to ensure achievements have unique IDs ---
  const ensureAchievementIds = (achievements: any[]): Achievement[] => {
    return achievements.map((ach, index) => ({
      ...ach,
      _id: ach._id || `temp-id-${Date.now()}-${index}` // Assign a temporary ID if it doesn't have one
    }));
  };

  const fetchContent = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/site-content?key_prefix=about_us")
      const result = await res.json()
      if (!result.success) throw new Error(result.error || "Failed to fetch content")
      
      const formattedContent = result.data.reduce((acc: any, item: any) => {
        // --- CHANGE 3: Process achievements right after fetching ---
        if (item.key === 'about_us_achievements' && Array.isArray(item.content)) {
          acc[item.key] = ensureAchievementIds(item.content);
        } else {
          acc[item.key] = item.content
        }
        return acc
      }, {});
      setContent(formattedContent)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchContent() }, [])

  const handleSaveAllTextSections = async () => {
    setIsSaving(true);
    try {
      const savePromises = TEXT_CONTENT_KEYS.map(key => {
        const contentToSave = content[key];
        if (!contentToSave) return Promise.resolve({ success: true });

        return fetch(`/api/site-content/${key}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, title: `About Us - ${key}`, content: contentToSave }),
        }).then(res => res.json());
      });

      const results = await Promise.all(savePromises);
      const firstError = results.find(res => !res.success);
      if (firstError) {
        throw new Error(firstError.error || "One or more sections failed to save.");
      }

      toast({ title: "Success", description: "All text sections have been updated." });
      setIsEditing(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleSaveAchievements = async () => {
    setIsSaving(true);
    try {
      // Before saving, remove the temporary client-side `_id` field
      const achievementsToSave = (content.about_us_achievements || []).map(({ _id, ...rest }) => rest);

      const res = await fetch(`/api/site-content/about_us_achievements`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            key: 'about_us_achievements', 
            title: "About Us Page - Key Achievements", 
            content: achievementsToSave 
        }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      toast({ title: "Success", description: "Achievements have been saved." });
      // Refetch to get fresh data with new IDs
      fetchContent();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  // --- CHANGE 4: Rewritten form submit logic to use unique ID ---
  const handleAchievementFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentAchievement?._id) return; // Guard against missing ID

    const allAchievements = content.about_us_achievements || [];
    let updatedAchievements;

    if (isEditDialogOpen) {
      // Find and update the item by its unique _id
      updatedAchievements = allAchievements.map(ach =>
        ach._id === currentAchievement._id ? currentAchievement : ach
      );
    } else {
      // Add the new item
      updatedAchievements = [...allAchievements, currentAchievement as Achievement];
    }

    setContent(prev => ({...prev, about_us_achievements: updatedAchievements}));
    closeAllDialogs();
  };
  
  // --- CHANGE 5: Rewritten delete logic to use unique ID ---
  const handleAchievementDelete = () => {
    if (!currentAchievement?._id) return; // Guard against missing ID

    const updatedAchievements = (content.about_us_achievements || []).filter(
      (ach) => ach._id !== currentAchievement._id
    );
    
    setContent(prev => ({...prev, about_us_achievements: updatedAchievements}));
    closeAllDialogs();
  };

  // --- CHANGE 6: Overwrite the base openAddDialog to inject a unique ID ---
  const handleOpenAddDialog = () => {
    openAddDialog({
      _id: `new-achievement-${Date.now()}`, // Create the unique ID here
      icon: 'Award',
      title: '',
      description: ''
    });
  };

  if (loading) return <Loading />;

  const achievementColumns = [
    { header: "Icon", accessorKey: (ach: Achievement) => { const Icon = ICON_MAP[ach.icon]; return Icon ? <Icon className="h-6 w-6 text-primary" /> : null } },
    { header: "Title", accessorKey: "title" },
    { header: "Description", accessorKey: "description" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">About Us Management</h1>
          <p className="text-muted-foreground">Manage the content of your company's About Us page.</p>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => { setIsEditing(false); fetchContent(); }}>Cancel</Button>
              <Button onClick={handleSaveAllTextSections} disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save Changes
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" /> Edit Text Sections
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="grid grid-cols-2 md:grid-cols-3 w-full">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="mission">Mission & Vision</TabsTrigger>
          <TabsTrigger value="achievements">Key Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
            {/* ... This section is correct, no changes needed ... */}
            <Card><CardHeader><CardTitle>Company Overview</CardTitle></CardHeader>
            <CardContent>
              {isEditing ? <Textarea value={content.about_us_overview?.text || ''} onChange={(e) => setContent(prev => ({...prev, about_us_overview: {...(prev.about_us_overview || { title: 'Company Overview'}), text: e.target.value}}))} rows={8} />
                : <p className="p-4 bg-muted rounded-md whitespace-pre-line">{content.about_us_overview?.text}</p>}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="mission">
          {/* ... This section is correct, no changes needed ... */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card><CardHeader><CardTitle>Mission Statement</CardTitle></CardHeader>
              <CardContent>
                {isEditing ? <Textarea value={content.about_us_mission?.text || ''} onChange={(e) => setContent(prev => ({...prev, about_us_mission: {...(prev.about_us_mission || { title: 'Mission Statement'}), text: e.target.value}}))} rows={4} />
                  : <p className="p-4 bg-muted rounded-md whitespace-pre-line">{content.about_us_mission?.text}</p>}
              </CardContent>
            </Card>
            <Card><CardHeader><CardTitle>Vision Statement</CardTitle></CardHeader>
              <CardContent>
                {isEditing ? <Textarea value={content.about_us_vision?.text || ''} onChange={(e) => setContent(prev => ({...prev, about_us_vision: {...(prev.about_us_vision || { title: 'Vision Statement'}), text: e.target.value}}))} rows={4} />
                  : <p className="p-4 bg-muted rounded-md whitespace-pre-line">{content.about_us_vision?.text}</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="achievements">
            <DataTable
              data={content.about_us_achievements || []} columns={achievementColumns}
              // --- CHANGE 7: Use our new Add Dialog handler ---
              headerAction={{ label: "Add Achievement", icon: <Plus className="mr-2 h-4 w-4" />, onClick: handleOpenAddDialog }}
              // --- CHANGE 8: No need to pass index anymore. This makes the code simpler and more robust. ---
              renderActions={(achievement: Achievement) => (
                <SimpleActionButtons
                  onEdit={() => openEditDialog(achievement)}
                  onDelete={() => openDeleteDialog(achievement)}
                />
              )}
            />
            <div className="flex justify-end mt-4">
              <Button onClick={handleSaveAchievements} disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
                Save All Achievements
              </Button>
            </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        {/* ... The Dialog JSX is correct, no changes needed ... */}
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle>{isEditDialogOpen ? "Edit" : "Add New"} Achievement</DialogTitle></DialogHeader>
          {currentAchievement && (
            <form onSubmit={handleAchievementFormSubmit}>
              <div className="grid gap-4 py-4 pr-4">
                <div className="space-y-2"><Label>Icon</Label><Select value={currentAchievement.icon} onValueChange={value => setCurrentAchievement({ ...currentAchievement, icon: value as any })}><SelectTrigger><SelectValue placeholder="Select an icon"/></SelectTrigger><SelectContent>{Object.keys(ICON_MAP).map(icon => <SelectItem key={icon} value={icon}>{icon}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label>Title</Label><Input value={currentAchievement.title || ''} onChange={(e) => setCurrentAchievement({ ...currentAchievement, title: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={currentAchievement.description || ''} onChange={(e) => setCurrentAchievement({ ...currentAchievement, description: e.target.value })} required /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={closeAllDialogs}>Cancel</Button>
                <Button type="submit">Confirm</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={handleAchievementDelete} itemName={currentAchievement?.title} />
    </div>
  )
}