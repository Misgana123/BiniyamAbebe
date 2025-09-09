// app/admin/dashboard/blog/page.tsx
"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { MoreHorizontal, Search, Edit, Trash, Eye, FilePlus, Loader2, Upload } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { IBlogPost } from "@/models/BlogPost";
import Loading from "./loading";
import { useDialogState } from "@/hooks/use-dialog-state";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import { RichTextEditor } from "./_components/RichTextEditor"; // Import the new editor

export default function BlogPage() {
  const { toast } = useToast();
  const [posts, setPosts] = useState<IBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    isAddDialogOpen, isEditDialogOpen, isDeleteDialogOpen, isViewDialogOpen, setIsViewDialogOpen,
    currentItem: currentPost, setCurrentItem: setCurrentPost,
    openAddDialog: baseOpenAddDialog, openEditDialog: baseOpenEditDialog,
    openDeleteDialog, openViewDialog, closeAllDialogs: baseCloseAllDialogs
  } = useDialogState<IBlogPost>();

  const resetFileState = () => { setImageFile(null); setImagePreview(null); };
  const closeAllDialogs = () => { resetFileState(); baseCloseAllDialogs(); };
  const openAddDialog = () => { resetFileState(); baseOpenAddDialog({ status: "Draft", date: new Date(), content: "" }); };
  const openEditDialog = (post: IBlogPost) => { resetFileState(); baseOpenEditDialog(post); };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/blog");
      const result = await res.json();
      if (!result.success) throw new Error(result.error || "Failed to fetch posts");
      setPosts(result.data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPost) return;
    setIsSaving(true);
    let postDataToSave = { ...currentPost };

    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("purpose", "generateThumbnailOnly");

        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadResult = await uploadRes.json();
        if (!uploadResult.success) throw new Error("Image upload failed: " + uploadResult.error);
        
        postDataToSave.image = uploadResult.url;
      }

      const isEditing = !!postDataToSave._id;
      const url = isEditing ? `/api/blog/${postDataToSave.postId}` : "/api/blog";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...postDataToSave, date: new Date(postDataToSave.date || Date.now()).toISOString() }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);

      toast({ title: "Success", description: `Post "${postDataToSave.title}" has been saved.` });
      fetchPosts();
      closeAllDialogs();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePost = async () => {
    if (!currentPost?.postId) return;
    try {
      const res = await fetch(`/api/blog/${currentPost.postId}`, { method: "DELETE" });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);

      toast({ title: "Post Deleted", description: `"${currentPost.title}" has been deleted.` });
      fetchPosts();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      closeAllDialogs();
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const filteredPosts = posts.filter(
    (post) =>
      (activeTab === "all" || (post.status && post.status.toLowerCase() === activeTab)) &&
      (post.title.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  
  if (loading && posts.length === 0) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blog Posts</h1>
          <p className="text-muted-foreground">Manage your blog content and publications.</p>
        </div>
        <Button onClick={openAddDialog} className="flex items-center gap-1"><FilePlus className="h-4 w-4" /><span>New Post</span></Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div><CardTitle>Blog Management</CardTitle><CardDescription>View and manage all blog posts.</CardDescription></div>
            <div className="relative w-full md:w-64"><Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Search posts..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} /></div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" value={activeTab} onValueChange={(value) => setActiveTab(value === 'drafts' ? 'draft' : value)} className="mb-6">
            <TabsList><TabsTrigger value="all">All Posts</TabsTrigger><TabsTrigger value="published">Published</TabsTrigger><TabsTrigger value="drafts">Drafts</TabsTrigger></TabsList>
          </Tabs>

          <Table>
            <TableHeader><TableRow><TableHead>Image</TableHead><TableHead>Title</TableHead><TableHead>Category ID</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> :
              filteredPosts.map((post) => (
                <TableRow key={post._id}>
                  <TableCell><div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted"><Image src={post.image || "/placeholder.svg"} alt={post.title} fill className="object-cover" /></div></TableCell>
                  <TableCell className="font-medium">{post.title}</TableCell>
                  <TableCell className="text-muted-foreground">{post.categoryId}</TableCell>
                  <TableCell><span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${post.status === "Published" ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300"}`}>{post.status}</span></TableCell>
                  <TableCell className="text-muted-foreground">{new Date(post.date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewDialog(post)}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(post)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => openDeleteDialog(post)} className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/40"><Trash className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader><DialogTitle>{isEditDialogOpen ? 'Edit' : 'Create New'} Blog Post</DialogTitle></DialogHeader>
          {currentPost && (
            <form onSubmit={handleSavePost} className="flex-1 flex flex-col overflow-hidden">
              <div className="grid gap-4 py-4 pr-4 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="postId">Post ID (unique slug)</Label><Input id="postId" value={currentPost.postId || ''} onChange={e => setCurrentPost({...currentPost, postId: e.target.value.toLowerCase().replace(/\s+/g, '-')})} required disabled={isEditDialogOpen}/></div>
                  <div className="space-y-2"><Label htmlFor="title">Post Title</Label><Input id="title" value={currentPost.title || ''} onChange={e => setCurrentPost({...currentPost, title: e.target.value})} required/></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="categoryId">Category ID</Label><Input id="categoryId" value={currentPost.categoryId || ''} onChange={e => setCurrentPost({...currentPost, categoryId: e.target.value})} required /></div>
                  <div className="space-y-2"><Label htmlFor="authorId">Author ID</Label><Input id="authorId" value={currentPost.authorId || ''} onChange={e => setCurrentPost({...currentPost, authorId: e.target.value})} required /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="status">Status</Label>
                  <Select name="status" value={currentPost.status} onValueChange={value => setCurrentPost({...currentPost, status: value as any})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent><SelectItem value="Published">Published</SelectItem><SelectItem value="Draft">Draft</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label htmlFor="snippet">Snippet (Short Excerpt)</Label><Textarea id="snippet" value={currentPost.snippet || ''} onChange={e => setCurrentPost({...currentPost, snippet: e.target.value})} rows={2} required/></div>
                
                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <RichTextEditor
                    content={currentPost.content || ''}
                    onChange={(newContent) => setCurrentPost({ ...currentPost, content: newContent })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Featured Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-24 rounded-md overflow-hidden border bg-muted">
                        <Image src={imagePreview || currentPost.image || "/placeholder.svg"} alt="Post image preview" fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                        <Label htmlFor="image-upload" className="flex items-center gap-2 cursor-pointer border rounded-md px-4 py-2 hover:bg-muted justify-center">
                            <Upload className="h-4 w-4" /><span>{imageFile ? "Change Image" : "Upload Image"}</span>
                        </Label>
                        <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                        {imageFile && <p className="text-xs text-muted-foreground mt-2">New: {imageFile.name}</p>}
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t mt-auto">
                <Button type="button" variant="outline" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>{isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : "Save Post"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={closeAllDialogs} onConfirm={handleDeletePost} itemName={currentPost?.title} />
      
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{currentPost?.title}</DialogTitle>
            <DialogDescription>
              By {currentPost?.authorId} on {currentPost && new Date(currentPost.date!).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          {currentPost && (
            <div className="space-y-6 py-4 pr-4">
              {currentPost.image && (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                  <Image src={currentPost.image} alt={currentPost.title!} fill className="object-cover" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold mb-2">Snippet</h3>
                <p className="text-muted-foreground italic">{currentPost.snippet}</p>
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <h3 className="text-lg font-semibold mb-2">Full Content</h3>
                <div dangerouslySetInnerHTML={{ __html: currentPost.content }} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}