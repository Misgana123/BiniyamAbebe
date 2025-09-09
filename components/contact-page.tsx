"use client"

import { useState, useEffect, FormEvent, ChangeEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Mail, MapPin, Phone, Loader2 } from "lucide-react"

interface ContactInfo {
  address: { title: string; street: string; };
  phone: { title: string; numbers: string[]; };
  email: { title: string; addresses: string[]; };
  hours: { title: string; schedule: string[]; };
  mapSrc: string;
}

export default function ContactPage() {
  const { toast } = useToast();
  
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);
  
  // --- Form State Management ---
  const initialFormState = { name: '', email: '', subject: '', message: '' };
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Fetch Contact Info (No changes needed here) ---
  useEffect(() => {
    async function fetchContactInfo() {
      try {
        setLoadingInfo(true);
        const res = await fetch('/api/site-content/contact_information');
        const result = await res.json();
        if (!res.ok || !result.success) throw new Error("Failed to load contact info");
        setContactInfo(result.data.content);
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingInfo(false);
      }
    }
    fetchContactInfo();
  }, []);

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
        // Use the error message from the API if available, otherwise use a generic one
        throw new Error(result.error || 'Failed to send message. Please try again.');
      }

      // Show success toast
      toast({
        title: "Message Sent!",
        description: "Thank you for contacting us. We will get back to you shortly.",
      });
      setFormData(initialFormState); // Reset form on success

    } catch (error: any) {
      // Show error toast
      toast({
        title: "Submission Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="container px-4 md:px-6 py-8">
      <div className="flex flex-col items-center text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Contact Us</h1>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed max-w-[700px]">
          Get in touch with our team for inquiries, partnerships, or more information
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader><CardTitle>Send Us a Message</CardTitle></CardHeader>
          <CardContent>
            {/* Form is now connected to state and submit handler */}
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

        <div className="flex flex-col gap-8">
          {loadingInfo ? (
            <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : contactInfo ? (
            <>
              <div className="aspect-[4/3] relative rounded-lg overflow-hidden">
                <iframe
                  src={contactInfo.mapSrc}
                  width="100%" height="100%" style={{ border: 0 }}
                  allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                  title="Company Location" className="absolute inset-0"
                ></iframe>
              </div>
              <Card>
                <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
                <CardContent className="grid gap-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 mt-0.5 text-primary" />
                    <div>
                      <h3 className="font-medium">{contactInfo.address.title}</h3>
                      <p className="text-sm text-muted-foreground">{contactInfo.address.street}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 mt-0.5 text-primary" />
                    <div>
                      <h3 className="font-medium">{contactInfo.phone.title}</h3>
                      {contactInfo.phone.numbers.map((num, i) => <p key={i} className="text-sm text-muted-foreground">{num}</p>)}
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 mt-0.5 text-primary" />
                    <div>
                      <h3 className="font-medium">{contactInfo.email.title}</h3>
                      {contactInfo.email.addresses.map((addr, i) => <p key={i} className="text-sm text-muted-foreground">{addr}</p>)}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-2">{contactInfo.hours.title}</h3>
                    {contactInfo.hours.schedule.map((line, i) => <p key={i} className="text-sm text-muted-foreground">{line}</p>)}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : <p>Contact information could not be loaded.</p>}
        </div>
      </div>
    </div>
  )
}