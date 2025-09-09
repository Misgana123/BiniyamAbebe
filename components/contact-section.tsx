"use client"

import { useState, FormEvent, ChangeEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, MapPin, Phone, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"


export default function ContactSection() {
  const { toast } = useToast();

  // --- Form State Management ---
  const initialFormState = { name: '', email: '', subject: '', message: '' };
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Form Handlers ---
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to send message. Please try again.');
      }

      toast({
        title: "Message Sent!",
        description: "Thank you! We have received your message.",
      });
      setFormData(initialFormState);

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="container px-4 md:px-6 py-8" id="contact">
      <div className="flex flex-col items-center text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Contact Us</h2>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed max-w-[700px]">
          Get in touch with our team for inquiries, partnerships, or more information
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
      <Card>
          <CardContent className="p-6">
            {/* UPDATE THE FORM TO USE THE NEW HANDLERS AND STATE */}
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="Your name" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="Your email address" value={formData.email} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="Subject of your message" value={formData.subject} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Your message" className="min-h-[150px]" value={formData.message} onChange={handleInputChange} required />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Static contact info display (no changes needed) */}
        <div className="flex flex-col gap-6">
          <div className="aspect-[4/3] relative rounded-lg overflow-hidden">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126766.39636892315!2d38.6868808!3d9.010793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85cef5ab402d%3A0x8467b6b037a24d49!2sAddis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2sus!4v1651234567890!5m2!1sen!2sus"
              width="100%" height="100%" style={{ border: 0 }}
              allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              title="Company Location" className="absolute inset-0"
            ></iframe>
          </div>
          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 mt-0.5 text-primary" /><h3 className="font-medium">Address</h3><p className="text-sm text-muted-foreground">123 Business Avenue, Addis Ababa, Ethiopia</p>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 mt-0.5 text-primary" /><h3 className="font-medium">Phone</h3><p className="text-sm text-muted-foreground">+251 123 456 789</p>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 mt-0.5 text-primary" /><h3 className="font-medium">Email</h3><p className="text-sm text-muted-foreground">info@importexportgroup.com</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}