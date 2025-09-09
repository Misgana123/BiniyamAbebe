"use client"

import { useState, useEffect, ChangeEvent, FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram, Loader2, Upload } from "lucide-react"
import Image from "next/image"
import { useToast } from "@/components/ui/use-toast"
import Loading from "./loading"

// Define interfaces for our settings objects
interface SiteIdentity { brandName: string; slogan: string; logoUrl?: string; faviconUrl?: string; }
interface ContactInfo { address: { street: string }; phone: { numbers: string[] }; email: { addresses: string[] }; hours: { schedule: string[] }; mapSrc: string; }
interface SocialSettings { facebook: string; twitter: string; linkedin: string; instagram: string; sharingEnabled: boolean; }
interface SeoSettings { metaTitle: string; metaDescription: string; keywords: string[]; canonicalUrl: string; allowIndex: boolean; allowFollow: boolean; analyticsId: string; verificationCode: string; }
interface AdvancedSettings { maintenanceMode: boolean; cacheTtl: number; cdnEnabled: boolean; customCss: string; customJs: string; robotsTxt: string; backupsEnabled: boolean; }

// Combined state type
interface AllSettings {
  site_identity: SiteIdentity;
  contact_information: ContactInfo;
  settings_social: SocialSettings;
  settings_seo: SeoSettings;
  settings_advanced: AdvancedSettings;
}

const SETTINGS_KEYS = ['site_identity', 'contact_information', 'settings_social', 'settings_seo', 'settings_advanced'];

export default function SettingsPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<Partial<AllSettings>>({})
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const responses = await Promise.all(SETTINGS_KEYS.map(key => fetch(`/api/site-content/${key}`)));
      const data = await Promise.all(responses.map(res => res.ok ? res.json() : null));

      const newSettingsState: Partial<AllSettings> = {};
      data.forEach((result, index) => {
        if (result && result.success) {
          newSettingsState[SETTINGS_KEYS[index] as keyof AllSettings] = result.data.content;
        }
      });
      setSettings(newSettingsState);
    } catch (err: any) {
      toast({ title: "Error", description: "Could not fetch settings data.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [toast]);

  const handleSettingChange = (key: keyof AllSettings, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        [field]: value
      }
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };
  
  const handleSave = async (key: keyof AllSettings) => {
    setIsSaving(true);
    let dataToSave = settings[key] ? { ...settings[key] } : {};

    try {
      if (key === 'site_identity' && logoFile) {
        const formData = new FormData();
        formData.append('file', logoFile);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        const uploadResult = await uploadRes.json();
        if (!uploadResult.success) throw new Error('Logo upload failed: ' + uploadResult.error);
        
        (dataToSave as SiteIdentity).logoUrl = uploadResult.url;
      }

      const res = await fetch(`/api/site-content/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          title: `Settings - ${key}`,
          content: dataToSave,
        }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error || `Failed to save ${key}`);
      
      toast({ title: "Success", description: "Your settings have been saved." });
      setLogoFile(null);
      setLogoPreview(null);
      fetchSettings();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your website settings and configurations.</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6">
          <Card>
            <CardHeader><CardTitle>General Settings</CardTitle><CardDescription>Manage your website's general information.</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2"><Label>Website Name</Label><Input value={settings.site_identity?.brandName || ''} onChange={(e) => handleSettingChange('site_identity', 'brandName', e.target.value)} /></div>
              <div className="space-y-2"><Label>Website Slogan/Description</Label><Textarea value={settings.site_identity?.slogan || ''} onChange={(e) => handleSettingChange('site_identity', 'slogan', e.target.value)} rows={3} /></div>
              
              <div className="space-y-2">
                <Label>Website Logo</Label>
                <div className="flex items-center gap-4">
                  <Image src={logoPreview || settings.site_identity?.logoUrl || "/placeholder.svg"} alt="Logo Preview" width={80} height={80} className="h-20 w-20 rounded-md border object-contain bg-muted p-1"/>
                  <div className="space-y-2">
                    <Label htmlFor="logo-upload" className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3">
                      <Upload className="mr-2 h-4 w-4" />
                      {logoFile ? "Change Logo" : "Upload Logo"}
                    </Label>
                    <Input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                    <p className="text-xs text-muted-foreground">Recommended: PNG or SVG format</p>
                    {logoFile && <p className="text-xs text-primary">New: {logoFile.name}</p>}
                  </div>
                </div>
              </div>

            </CardContent>
            <CardFooter><Button onClick={() => handleSave('site_identity')} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null} Save General</Button></CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="mt-6">
          <Card>
            <CardHeader><CardTitle>Contact Information</CardTitle><CardDescription>Manage your business contact details.</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2"><Label>Business Address</Label><Textarea value={settings.contact_information?.address?.street || ''} onChange={(e) => handleSettingChange('contact_information', 'address', { street: e.target.value })} rows={3}/></div>
              <div className="space-y-2"><Label>Phone Numbers (one per line)</Label><Textarea value={settings.contact_information?.phone?.numbers?.join('\n') || ''} onChange={(e) => handleSettingChange('contact_information', 'phone', { numbers: e.target.value.split('\n') })} rows={2}/></div>
              <div className="space-y-2"><Label>Email Addresses (one per line)</Label><Textarea value={settings.contact_information?.email?.addresses?.join('\n') || ''} onChange={(e) => handleSettingChange('contact_information', 'email', { addresses: e.target.value.split('\n') })} rows={3}/></div>
              <div className="space-y-2"><Label>Business Hours (one per line)</Label><Textarea value={settings.contact_information?.hours?.schedule?.join('\n') || ''} onChange={(e) => handleSettingChange('contact_information', 'hours', { schedule: e.target.value.split('\n') })} rows={3}/></div>
              <div className="space-y-2"><Label>Google Maps Embed URL</Label><Input value={settings.contact_information?.mapSrc || ''} onChange={(e) => handleSettingChange('contact_information', 'mapSrc', e.target.value)}/></div>
            </CardContent>
            <CardFooter><Button onClick={() => handleSave('contact_information')} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null} Save Contact</Button></CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="social" className="mt-6">
            <Card>
                <CardHeader><CardTitle>Social Media</CardTitle><CardDescription>Manage your social media profiles.</CardDescription></CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2"><Label>Facebook URL</Label><Input value={settings.settings_social?.facebook || ''} onChange={(e) => handleSettingChange('settings_social', 'facebook', e.target.value)} /></div>
                  <div className="space-y-2"><Label>Twitter URL</Label><Input value={settings.settings_social?.twitter || ''} onChange={(e) => handleSettingChange('settings_social', 'twitter', e.target.value)} /></div>
                  <div className="space-y-2"><Label>LinkedIn URL</Label><Input value={settings.settings_social?.linkedin || ''} onChange={(e) => handleSettingChange('settings_social', 'linkedin', e.target.value)} /></div>
                  <div className="space-y-2"><Label>Instagram URL</Label><Input value={settings.settings_social?.instagram || ''} onChange={(e) => handleSettingChange('settings_social', 'instagram', e.target.value)} /></div>
                  <Separator />
                  <div className="flex items-center justify-between"><Label>Enable Social Sharing</Label><Switch checked={settings.settings_social?.sharingEnabled || false} onCheckedChange={(checked) => handleSettingChange('settings_social', 'sharingEnabled', checked)} /></div>
                </CardContent>
                <CardFooter><Button onClick={() => handleSave('settings_social')} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null} Save Social</Button></CardFooter>
            </Card>
        </TabsContent>
        <TabsContent value="seo" className="mt-6">
            <Card>
                <CardHeader><CardTitle>SEO Settings</CardTitle><CardDescription>Optimize your website for search engines.</CardDescription></CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2"><Label>Default Meta Title</Label><Input value={settings.settings_seo?.metaTitle || ''} onChange={(e) => handleSettingChange('settings_seo', 'metaTitle', e.target.value)} /></div>
                  <div className="space-y-2"><Label>Default Meta Description</Label><Textarea value={settings.settings_seo?.metaDescription || ''} onChange={(e) => handleSettingChange('settings_seo', 'metaDescription', e.target.value)} rows={3}/></div>
                  <div className="space-y-2"><Label>Keywords (comma-separated)</Label><Textarea value={settings.settings_seo?.keywords?.join(', ') || ''} onChange={(e) => handleSettingChange('settings_seo', 'keywords', e.target.value.split(',').map(k => k.trim()))} rows={2}/></div>
                  <div className="space-y-2"><Label>Google Analytics ID</Label><Input value={settings.settings_seo?.analyticsId || ''} onChange={(e) => handleSettingChange('settings_seo', 'analyticsId', e.target.value)} placeholder="UA-XXXXXXXXX-X"/></div>
                  <div className="flex items-center justify-between"><Label>Allow Search Engines to Index Site</Label><Switch checked={settings.settings_seo?.allowIndex ?? true} onCheckedChange={(checked) => handleSettingChange('settings_seo', 'allowIndex', checked)} /></div>
                </CardContent>
                <CardFooter><Button onClick={() => handleSave('settings_seo')} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null} Save SEO</Button></CardFooter>
            </Card>
        </TabsContent>
        <TabsContent value="advanced" className="mt-6">
            <Card>
                <CardHeader><CardTitle>Advanced Settings</CardTitle><CardDescription>Configure advanced website settings.</CardDescription></CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between"><Label>Maintenance Mode</Label><Switch checked={settings.settings_advanced?.maintenanceMode || false} onCheckedChange={(checked) => handleSettingChange('settings_advanced', 'maintenanceMode', checked)} /></div>
                    <div className="space-y-2"><Label>Cache TTL (minutes)</Label><Input type="number" value={settings.settings_advanced?.cacheTtl || 60} onChange={(e) => handleSettingChange('settings_advanced', 'cacheTtl', Number(e.target.value))} /></div>
                    <div className="space-y-2"><Label>robots.txt Content</Label><Textarea value={settings.settings_advanced?.robotsTxt || ''} onChange={(e) => handleSettingChange('settings_advanced', 'robotsTxt', e.target.value)} rows={4}/></div>
                </CardContent>
                <CardFooter><Button onClick={() => handleSave('settings_advanced')} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null} Save Advanced</Button></CardFooter>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}