// components/company-detail-modal-content.tsx
"use client"

import Image from "next/image"
import { ReactNode } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building, Building2, Users } from "lucide-react" // For default logo
// Assuming you might fetch products or other related data here too, like in CompanyPageContent
// For simplicity, this example focuses on displaying core company info + achievements/clients/stats

// --- Type Definitions (should match what CompanyPageContent expects for its main `company` prop) ---
interface CompanyStatData { label: string; value: string | number; }
interface CompanyAchievementData { year: string | number; title: string; description: string; }
interface CompanyClientData { name: string; logo?: string; }

// This is the detailed company data we expect for the modal
export interface CompanyDetailData {
  _id: string;
  companyId: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  logoIdentifier?: string;
  buttonThemeColor?: string; // For potential theming within the modal
  achievements?: CompanyAchievementData[];
  clients?: CompanyClientData[];
  stats?: CompanyStatData[];
  sectorIds?: string[]; // Sectors the company is in
  // Add other fields like 'founded', 'headquarters', 'employees', 'leadership' if available and needed
}

// MODIFIED: This helper function is now updated to handle image URLs
const getCompanyDisplayLogo = (logoIdentifier?: string, companyId?: string): ReactNode => {
  // Priority 1: If logoIdentifier is a URL path, render an Image component
  if (logoIdentifier && (logoIdentifier.startsWith('/') || logoIdentifier.startsWith('http'))) {
    return (
      <Image
        src={logoIdentifier}
        alt="Company Logo"
        width={64}
        height={64}
        className="object-contain"
      />
    );
  }

  // Priority 2: Fallback to original icon logic based on companyId or old identifier
  const id = logoIdentifier || companyId;
  switch (id) {
    case "biniyam-abebe": case "biniyam-abebe-logo": return <Building className="h-16 w-16 text-primary" />;
    case "yasbin-trading": case "yasbin-trading-logo": return <Building2 className="h-16 w-16 text-primary" />;
    case "four-abiyan": case "four-abiyan-logo": return <Users className="h-16 w-16 text-primary" />;
    default: return <Building className="h-16 w-16 text-muted-foreground" />;
  }
};

const getCompanyThemeGradient = (companyIdOrIdentifier?: string): string => {
  switch (companyIdOrIdentifier) {
    case "biniyam-abebe": return "from-primary/20 to-primary/5";
    case "yasbin-trading": return "from-green-500/20 to-green-500/5";
    case "four-abiyan": return "from-amber-500/20 to-amber-500/5";
    default: return "from-gray-500/10 to-gray-500/5"; // Neutral default for modal
  }
};


export default function CompanyDetailModalContent({ company }: { company: CompanyDetailData }) {
  const companyLogo = getCompanyDisplayLogo(company.logoIdentifier, company.companyId);
  const companyThemeGradient = getCompanyThemeGradient(company.logoIdentifier || company.companyId);

  // In a real scenario, you might fetch sector names or products here if needed for the modal
  // For now, we'll assume sectors and products are not the primary focus of this modal view.

  return (
    <div className="max-h-[85vh] overflow-y-auto p-1">
      {/* Hero-like section for modal */}
      <div className={`w-full bg-gradient-to-b ${companyThemeGradient} py-8 px-6 rounded-t-lg relative`}>
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-background/90 rounded-full flex items-center justify-center mb-4 shadow-md">
            {companyLogo}
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{company.name}</h1>
          <p className="text-md text-muted-foreground mt-1 max-w-xl">{company.shortDescription}</p>
        </div>
      </div>

      <div className="px-6 py-8 space-y-10">
        {/* Company Full Description */}
        <section>
          <h2 className="text-xl font-semibold mb-3 text-center">About {company.name}</h2>
          <div className="prose dark:prose-invert max-w-none text-sm text-muted-foreground">
            <div className="whitespace-pre-line">{company.fullDescription}</div>
          </div>
        </section>

        {/* Stats */}
        {company.stats && company.stats.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold mb-4 text-center">Key Figures</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {company.stats.map((stat, index) => (
                <div key={index} className="bg-muted/50 p-4 rounded-lg text-center">
                  <div className="text-xl font-bold text-primary">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Achievements */}
        {company.achievements && company.achievements.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold mb-4 text-center">Achievements</h3>
            <div className="space-y-4">
              {company.achievements.map((achievement, index) => (
                <div key={index} className="bg-muted/50 p-4 rounded-lg">
                  <span className="inline-block px-2 py-0.5 mb-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {achievement.year}
                  </span>
                  <h4 className="font-semibold">{achievement.title}</h4>
                  <p className="text-sm text-muted-foreground">{achievement.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Clients */}
        {company.clients && company.clients.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold mb-4 text-center">Notable Clients</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 items-center">
              {company.clients.map((client, index) => (
                <div key={index} className="bg-muted/50 p-3 h-20 flex items-center justify-center rounded-lg text-center">
                  {client.logo ? (
                    <Image src={client.logo} alt={client.name} width={100} height={40} className="object-contain" />
                  ) : (
                    <span className="text-sm text-muted-foreground">{client.name}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        {/* Add Products section here if needed, similar to CompanyPageContent's product tabs */}
      </div>
    </div>
  );
}