// components/about-us.tsx
"use client"

import { useState, useEffect, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Building, Building2, Users, Loader2 } from "lucide-react"
import { ICON_MAP } from "@/lib/constants"
import CompanyDetailModalContent from "./CompanyDetailModalContent"
import type { CompanyDetailData } from "./CompanyDetailModalContent"
import Image from "next/image"

// --- TYPE DEFINITIONS ---
interface CompanyListData extends CompanyDetailData {}

interface VisionMissionData {
  title: string;
  text: string;
}
interface AchievementData {
  icon: keyof typeof ICON_MAP;
  title: string;
  description: string;
}
interface AboutUsContent {
  vision: VisionMissionData | null;
  mission: VisionMissionData | null;
  achievements: AchievementData[];
}
interface SiteIdentity {
  brandName: string;
  slogan: string;
}

// MODIFIED: getCompanyLogoForCard now prioritizes an image URL
const getCompanyLogoForCard = (logoIdentifier?: string, companyId?: string): ReactNode => {
  // If logoIdentifier is a URL path, render an Image component
  if (logoIdentifier && (logoIdentifier.startsWith('/') || logoIdentifier.startsWith('http'))) {
    return <Image src={logoIdentifier} alt="Company Logo" width={48} height={48} className="object-contain" />;
  }

  // Fallback to original icon logic
  const id = logoIdentifier || companyId;
  switch (id) {
    case "biniyam-abebe":
    case "biniyam-abebe-logo":
      return <Building className="h-12 w-12 text-primary" />;
    case "yasbin-trading":
    case "yasbin-trading-logo":
      return <Building2 className="h-12 w-12 text-primary" />;
    case "four-abiyan":
    case "four-abiyan-logo":
      return <Users className="h-12 w-12 text-primary" />;
    default:
      return <Building className="h-12 w-12 text-muted-foreground" />;
  }
};

export default function AboutUsSection() {
  // --- UNIFIED STATE MANAGEMENT ---
  const [companies, setCompanies] = useState<CompanyListData[]>([]);
  const [aboutContent, setAboutContent] = useState<AboutUsContent>({
    vision: null,
    mission: null,
    achievements: [],
  });
  const [siteIdentity, setSiteIdentity] = useState<SiteIdentity | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [selectedCompanyForModal, setSelectedCompanyForModal] = useState<CompanyDetailData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- SINGLE DATA FETCHING HOOK ---
  useEffect(() => {
    async function fetchAllData() {
      try {
        setLoading(true);
        setError(null);

        const [companiesRes, aboutContentRes, identityRes] = await Promise.all([
          fetch('/api/companies'),
          fetch('/api/site-content?key_prefix=about_us'),
          fetch('/api/site-content/site_identity'),
        ]);

        // Process all responses
        const companiesResult = await companiesRes.json();
        if (!companiesRes.ok || !companiesResult.success) throw new Error(companiesResult.message || 'Failed to fetch companies');
        setCompanies(companiesResult.data || []);

        const aboutContentResult = await aboutContentRes.json();
        if (!aboutContentRes.ok || !aboutContentResult.success) throw new Error(aboutContentResult.message || 'Failed to fetch page content');
        
        const aboutContentRaw = aboutContentResult.data || [];
        const visionDoc = aboutContentRaw.find((doc: any) => doc.key === 'about_us_vision');
        const missionDoc = aboutContentRaw.find((doc: any) => doc.key === 'about_us_mission');
        const achievementsDoc = aboutContentRaw.find((doc: any) => doc.key === 'about_us_achievements');
        
        setAboutContent({
          vision: visionDoc ? visionDoc.content : null,
          mission: missionDoc ? missionDoc.content : null,
          achievements: achievementsDoc ? achievementsDoc.content : [],
        });
        
        const identityResult = await identityRes.json();
        if (!identityRes.ok || !identityResult.success) throw new Error(identityResult.message || 'Failed to fetch site identity');
        setSiteIdentity(identityResult.data.content || null);

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
        setError(errorMessage);
        console.error("Error fetching data for AboutUsSection:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAllData();
  }, []);

  const handleOpenCompanyModal = (company: CompanyListData) => {
    setSelectedCompanyForModal(company);
    setIsModalOpen(true);
  };

  // --- RENDER LOGIC ---
  return (
    <section className="py-16 relative overflow-hidden" id="about-us">
      <div className="absolute inset-0 -z-10 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-primary blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-primary blur-3xl"></div>
      </div>

      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-block px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-sm font-medium">Our Story</div>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4">About Our Business Group</h2>
          <div className="w-24 h-1 bg-primary rounded mb-6"></div>
          <p className="mt-4 text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-[800px]">
            {loading ? "Loading..." : siteIdentity?.slogan}
          </p>
        </div>

        {loading && (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="mt-2 text-muted-foreground">Loading information...</p>
          </div>
        )}
        
        {error && (
          <p className="text-center text-destructive py-8">Error loading content: {error}</p>
        )}

        {!loading && !error && (
          <>
            {aboutContent.vision && aboutContent.mission && (
              <div className="grid md:grid-cols-2 gap-8 mb-16">
                <div className="bg-card rounded-xl p-8 shadow-sm border border-border/50 scale-in">
                  <div className="flex items-center mb-4"><h3 className="text-2xl font-bold">{aboutContent.vision.title}</h3></div>
                  <p className="text-muted-foreground">{aboutContent.vision.text}</p>
                </div>
                <div className="bg-card rounded-xl p-8 shadow-sm border border-border/50 scale-in">
                  <div className="flex items-center mb-4"><h3 className="text-2xl font-bold">{aboutContent.mission.title}</h3></div>
                  <p className="text-muted-foreground">{aboutContent.mission.text}</p>
                </div>
              </div>
            )}

            {aboutContent.achievements.length > 0 && (
              <div className="mb-16">
                <h3 className="text-2xl font-bold text-center mb-10">Key Achievements</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                  {aboutContent.achievements.map((achievement, index) => {
                    const IconComponent = ICON_MAP[achievement.icon];
                    return (
                      <div key={index} className="flex flex-col items-center text-center p-6 bg-card rounded-xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
                        <div className="mb-4 float-animation">
                          {IconComponent && <IconComponent className="h-10 w-10 text-primary" />}
                        </div>
                        <h4 className="text-xl font-semibold mb-2">{achievement.title}</h4>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-2xl font-bold text-center mb-10">Our Companies</h3>
              {companies.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {companies.map((company) => (
                    <Card key={company._id} className="flex flex-col overflow-hidden hover:shadow-md transition-shadow">
                      <div className="bg-primary/5 p-6 flex justify-center items-center h-32">
                        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                          {getCompanyLogoForCard(company.logoIdentifier || company.companyId)}
                        </div>
                      </div>
                      <CardHeader>
                        <CardTitle>{company.name}</CardTitle>
                        {company.shortDescription && <CardDescription>{company.shortDescription}</CardDescription>}
                      </CardHeader>
                      <CardContent className="flex-1">
                        <p className="line-clamp-3 text-sm text-muted-foreground">
                          {company.fullDescription?.substring(0, 150) || company.shortDescription}...
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" className="w-full" onClick={() => handleOpenCompanyModal(company)}>Learn More</Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No companies to display.</p>
              )}
            </div>
          </>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-3xl md:max-w-4xl lg:max-w-5xl p-0 overflow-hidden max-h-[90vh]">
          <DialogHeader className="sr-only"><DialogTitle>{selectedCompanyForModal ? `${selectedCompanyForModal.name} Details` : "Company Details"}</DialogTitle></DialogHeader>
          {selectedCompanyForModal && <CompanyDetailModalContent company={selectedCompanyForModal} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}