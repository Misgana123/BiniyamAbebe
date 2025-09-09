"use client"

import { useState, useEffect, FormEvent, ChangeEvent } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { MoreHorizontal, Search, Edit, Trash, UserPlus, Eye, Loader2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/use-toast"
import type { IAdminUser } from "@/models/AdminUser"
import { useDialogState } from "@/hooks/use-dialog-state"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import { PageHeader } from "@/components/admin/page-header"
import Image from "next/image"

export default function UsersPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState<IAdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  // State for file upload
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState("")

  const {
    isAddDialogOpen,
    isEditDialogOpen,
    isViewDialogOpen,
    isDeleteDialogOpen,
    currentItem: currentUser,
    setCurrentItem: setCurrentUser,
    openAddDialog: baseOpenAddDialog,
    openEditDialog: baseOpenEditDialog,
    openViewDialog,
    openDeleteDialog,
    closeAllDialogs: baseCloseAllDialogs,
  } = useDialogState<IAdminUser>()
  
  const resetFileState = () => {
    setImageFile(null);
    setImagePreview(null);
  };
  const closeAllDialogs = () => { resetFileState(); baseCloseAllDialogs(); };
  const openAddDialog = () => { resetFileState(); baseOpenAddDialog(); };
  const openEditDialog = (item: IAdminUser) => { resetFileState(); baseOpenEditDialog(item); };
  
  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/users")
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      setUsers(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
  
  const handleSaveUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsSaving(true);
    let userDataToSave = { ...currentUser };

    try {
        if (imageFile) {
            const formData = new FormData();
            formData.append("file", imageFile);
            formData.append("purpose", "generateThumbnail"); // Tell API to resize

            const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
            const uploadResult = await uploadRes.json();
            if (!uploadResult.success) throw new Error("Avatar upload failed: " + uploadResult.error);
            
            userDataToSave.avatar = uploadResult.url; // Save the resized thumbnail URL
        }

        const isEditing = !!userDataToSave._id;
        if (!isEditing && !userDataToSave.password) {
            throw new Error("Password is required for new users.");
        }

        const url = isEditing ? `/api/users/${userDataToSave._id}` : `/api/users`;
        const method = isEditing ? 'PUT' : 'POST';
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userDataToSave)
        });
        const result = await res.json();
        if (!result.success) throw new Error(result.error);
        
        toast({ title: `User ${isEditing ? 'Updated' : 'Added'}`, description: `${userDataToSave.username} has been saved.` });
        fetchUsers();
        closeAllDialogs();
    } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
        setIsSaving(false);
    }
  }
  
  const confirmDeleteUser = async () => {
    if (!currentUser?._id) return;
    try {
        const res = await fetch(`/api/users/${currentUser._id}`, { method: 'DELETE' });
        const result = await res.json();
        if (!result.success) throw new Error(result.error);
        
        toast({ title: "User Deleted", description: `${currentUser.username} has been deleted.` });
        fetchUsers();
    } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
        closeAllDialogs();
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage user accounts and permissions."
        action={{
          label: "Add User",
          icon: <UserPlus className="mr-2 h-4 w-4" />,
          onClick: openAddDialog,
        }}
      />

      <Card>
        <CardHeader>
           <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div><CardTitle>User Management</CardTitle><CardDescription>View and manage all user accounts.</CardDescription></div>
            <div className="relative w-full md:w-64"><Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Search users..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} /></div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Avatar</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></TableCell></TableRow>
              ) : filteredUsers.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.username} />
                      <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{user.username}</TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${user.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {user.status}
                    </span>
                  </TableCell>
                  <TableCell>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewDialog(user)}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(user)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600" onClick={() => openDeleteDialog(user)}><Trash className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{isEditDialogOpen ? 'Edit User' : 'Add New User'}</DialogTitle>
                <DialogDescription>
                    {isEditDialogOpen ? 'Update user information and permissions.' : 'Create a new user account.'}
                </DialogDescription>
            </DialogHeader>
            {currentUser && (
                <form onSubmit={handleSaveUser}>
                    <div className="grid gap-4 py-4 pr-4">
                        <div className="space-y-2">
                            <Label>Avatar</Label>
                            <div className="flex items-center gap-4">
                                <Image src={imagePreview || currentUser.avatar || "/placeholder.svg"} alt="Avatar Preview" width={80} height={80} className="h-20 w-20 rounded-full border object-cover bg-muted"/>
                                <Input id="avatar-upload" type="file" accept="image/*" onChange={handleFileChange} className="max-w-xs"/>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="username">Username *</Label>
                            <Input id="username" value={currentUser.username || ''} onChange={(e) => setCurrentUser({...currentUser, username: e.target.value})} required/>
                        </div>
                        {!isEditDialogOpen && (
                            <div className="space-y-2">
                                <Label htmlFor="password">Password *</Label>
                                <Input id="password" type="password" onChange={(e) => setCurrentUser({...currentUser, password: e.target.value})} required/>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Select value={currentUser.role} onValueChange={(value) => setCurrentUser({ ...currentUser, role: value as any })}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Admin">Admin</SelectItem>
                                    <SelectItem value="Editor">Editor</SelectItem>
                                    <SelectItem value="Viewer">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select value={currentUser.status} onValueChange={(value) => setCurrentUser({ ...currentUser, status: value as any })}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Active">Active</SelectItem>
                                    <SelectItem value="Inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" type="button" onClick={closeAllDialogs} disabled={isSaving}>Cancel</Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : "Save User"}
                        </Button>
                    </DialogFooter>
                </form>
            )}
        </DialogContent>
      </Dialog>

       <Dialog open={isViewDialogOpen} onOpenChange={closeAllDialogs}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>Viewing information for {currentUser?.username}</DialogDescription>
          </DialogHeader>
          {currentUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={currentUser.avatar || "/placeholder.svg"} alt={currentUser.username} />
                  <AvatarFallback className="text-2xl">{currentUser.username?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-medium">{currentUser.username}</h3>
                  <p className="text-muted-foreground">{currentUser.role}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium">Status</h4>
                  <p>{currentUser.status}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium">Last Login</h4>
                  <p>{currentUser.lastLogin ? new Date(currentUser.lastLogin).toLocaleString() : 'Never'}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={closeAllDialogs}>Close</Button>
            <Button onClick={() => openEditDialog(currentUser as IAdminUser, true)}>Edit User</Button>
          </DialogFooter>
        </DialogContent>
       </Dialog>
       
       <ConfirmDeleteDialog
         isOpen={isDeleteDialogOpen}
         onOpenChange={closeAllDialogs}
         onConfirm={confirmDeleteUser}
         itemName={currentUser?.username}
       />
    </div>
  )
}