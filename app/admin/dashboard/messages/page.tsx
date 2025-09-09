"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Search, Trash, Eye, Mail, Calendar, User, Phone, Reply, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog"
import type { IContactMessage } from "@/models/ContactMessage"
import Loading from "./loading" // Assuming you have a loading skeleton here

export default function MessagesPage() {
  const { toast } = useToast()
  const [messages, setMessages] = useState<IContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentMessage, setCurrentMessage] = useState<IContactMessage | null>(null)
  
  // Note: Reply functionality is UI only, as sending email is a separate service.
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false)
  const [replyText, setReplyText] = useState("")

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/contact-messages")
      const result = await res.json()
      if (!result.success) throw new Error(result.error)
      setMessages(result.data)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMessages()
  }, [])

  const filteredMessages = messages.filter((msg) => {
    const matchesSearch =
      msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "All" || msg.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleView = async (message: IContactMessage) => {
    setCurrentMessage(message)
    setIsViewDialogOpen(true)
    // If the message is unread, update its status to "Read"
    if (message.status === "Unread") {
      try {
        const res = await fetch(`/api/contact-messages/${message._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Read' }),
        });
        const result = await res.json();
        if (!result.success) throw new Error(result.error);
        // Refresh the data to show the status change
        fetchMessages();
      } catch (err: any) {
        toast({ title: "Error", description: `Could not mark message as read: ${err.message}`, variant: "destructive" });
      }
    }
  }

  const handleDelete = (message: IContactMessage) => {
    setCurrentMessage(message)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!currentMessage) return
    try {
      const res = await fetch(`/api/contact-messages/${currentMessage._id}`, { method: 'DELETE' });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      
      toast({ title: "Message Deleted", description: "The message has been successfully deleted." });
      fetchMessages(); // Refresh list
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsDeleteDialogOpen(false)
    }
  }
  
  const handleReply = (message: IContactMessage) => {
    setCurrentMessage(message)
    setReplyText("")
    setIsReplyDialogOpen(true)
  }

  const handleSendReply = () => {
    alert(`This is a UI demo. In a real app, an email would be sent to ${currentMessage?.email}:\n\n${replyText}`)
    setIsReplyDialogOpen(false)
  }

  const formatDate = (dateString: Date | string) => new Date(dateString).toLocaleDateString()

  if (loading && messages.length === 0) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div><h1 className="text-3xl font-bold tracking-tight">Contact Messages</h1><p className="text-muted-foreground">Manage messages from the contact form.</p></div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-64 space-y-4">
          <Card>
            <CardHeader><CardTitle>Filter Messages</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted ${statusFilter === "All" && "bg-muted"}`} onClick={() => setStatusFilter("All")}><span>All</span><Badge>{messages.length}</Badge></div>
                <div className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted ${statusFilter === "Unread" && "bg-muted"}`} onClick={() => setStatusFilter("Unread")}><span>Unread</span><Badge variant="destructive">{messages.filter(m => m.status === 'Unread').length}</Badge></div>
                <div className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted ${statusFilter === "Read" && "bg-muted"}`} onClick={() => setStatusFilter("Read")}><span>Read</span><Badge variant="secondary">{messages.filter(m => m.status === 'Read').length}</Badge></div>
                <div className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted ${statusFilter === "Archived" && "bg-muted"}`} onClick={() => setStatusFilter("Archived")}><span>Archived</span><Badge variant="outline">{messages.filter(m => m.status === 'Archived').length}</Badge></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex-1">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <CardTitle>Messages</CardTitle>
                <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input type="search" placeholder="Search messages..." className="pl-8 w-full md:w-[300px]" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>From</TableHead><TableHead>Subject</TableHead><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {loading ? <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> :
                  filteredMessages.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No messages found.</TableCell></TableRow>
                  ) : (
                    filteredMessages.map((message) => (
                      <TableRow key={message._id} className={message.status === "Unread" ? "font-semibold bg-muted/50" : ""}>
                        <TableCell><div className="flex flex-col"><div>{message.name}</div><div className="text-sm text-muted-foreground">{message.email}</div></div></TableCell>
                        <TableCell><div className="truncate max-w-[200px]">{message.subject}</div></TableCell>
                        <TableCell>{formatDate(message.createdAt!)}</TableCell>
                        <TableCell><Badge variant={message.status === 'Unread' ? 'destructive' : 'secondary'}>{message.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleView(message)}><Eye className="h-4 w-4" /><span className="sr-only">View</span></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleReply(message)}><Reply className="h-4 w-4" /><span className="sr-only">Reply</span></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(message)}><Trash className="h-4 w-4" /><span className="sr-only">Delete</span></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {currentMessage && (
        <>
          <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader><DialogTitle>{currentMessage.subject}</DialogTitle><DialogDescription>Message from {currentMessage.name}</DialogDescription></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /><span className="font-medium">{currentMessage.name}</span></div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="h-4 w-4" /><span>{formatDate(currentMessage.createdAt!)}</span></div>
                </div>
                <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-muted-foreground" /><span>{currentMessage.email}</span></div>
                <div className="p-4 bg-muted rounded-md whitespace-pre-line">{currentMessage.message}</div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>Close</Button>
                  <Button onClick={() => { setIsViewDialogOpen(false); handleReply(currentMessage); }}><Reply className="mr-2 h-4 w-4" />Reply</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
            <DialogContent className="sm:max-w-[700px]">
                <DialogHeader><DialogTitle>Reply to {currentMessage.name}</DialogTitle><DialogDescription>Re: {currentMessage.subject}</DialogDescription></DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="p-4 bg-muted rounded-md text-sm text-muted-foreground"><div className="mb-2 font-medium">Original message:</div><div className="whitespace-pre-line truncate h-20">{currentMessage.message}</div></div>
                    <div className="space-y-2"><Label htmlFor="reply">Your Reply</Label><Textarea id="reply" value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={8} placeholder="Type your reply here..." /></div>
                    <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setIsReplyDialogOpen(false)}>Cancel</Button><Button onClick={handleSendReply} disabled={!replyText.trim()}>Send Reply</Button></div>
                </div>
            </DialogContent>
          </Dialog>
        </>
      )}
      
      <ConfirmDeleteDialog isOpen={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen} onConfirm={confirmDelete} itemName={`message from ${currentMessage?.name}`} />
    </div>
  )
}