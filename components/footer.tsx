// components/footer.tsx
"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Building2, Mail, MapPin, Phone, Loader2 } from "lucide-react"

// --- TYPE DEFINITIONS ---
interface SectorData { _id: string; sectorId: string; name: string; }
interface CompanyData { _id: string; companyId: string; name: string; }
interface SiteIdentity { brandName: string; slogan: string; }
interface ContactInfo {
  address: { street: string; };
  phone: { numbers: string[]; };
  email: { addresses: string[]; };
}
interface FooterData {
  sectors: SectorData[];
  companies: CompanyData[];
  siteIdentity: SiteIdentity | null;
  contactInfo: ContactInfo | null;
}

export default function Footer() {
  const [footerData, setFooterData] = useState<FooterData>({
    sectors: [],
    companies: [],
    siteIdentity: null,
    contactInfo: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFooterData() {
      try {
        const [sectorsRes, companiesRes, identityRes, contactRes] = await Promise.all([
          fetch('/api/sectors'),
          fetch('/api/companies'),
          fetch('/api/site-content/site_identity'),
          fetch('/api/site-content/contact_information')
        ]);
        
        let hasError = false;
        const fetchedData: Partial<FooterData> = {};

        // Process each response individually and gracefully
        if (sectorsRes.ok) {
            const sectorsData = await sectorsRes.json();
            fetchedData.sectors = sectorsData.data || [];
        } else {
            console.error("Footer: Failed to fetch sectors");
            hasError = true;
        }

        if (companiesRes.ok) {
            const companiesData = await companiesRes.json();
            fetchedData.companies = companiesData.data || [];
        } else {
            console.error("Footer: Failed to fetch companies");
            hasError = true;
        }

        if (identityRes.ok) {
            const identityData = await identityRes.json();
            fetchedData.siteIdentity = identityData.data?.content || null;
        } else {
            console.warn("Footer: Site identity not found (404). This might be expected.");
        }

        if (contactRes.ok) {
            const contactData = await contactRes.json();
            fetchedData.contactInfo = contactData.data?.content || null;
        } else {
            console.warn("Footer: Contact information not found (404). This might be expected.");
        }
        
        setFooterData(prev => ({ ...prev, ...fetchedData }));

        if (hasError) {
            setError("Could not load some footer content. See console for details.");
        }

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
        setError(errorMessage);
        console.error("Footer fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchFooterData();
  }, []);

  if (loading) {
    return (
      <footer className="border-t bg-muted/40">
        <div className="container py-8 md:py-12 flex justify-center items-center min-h-[200px]">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </footer>
    );
  }

  // Render what we have, even if some parts are missing
  const { siteIdentity, sectors, companies, contactInfo } = footerData;

  return (
    <footer className="border-t bg-muted/40">
      <div className="container py-8 md:py-12">
        {error && <p className="text-center text-sm text-destructive mb-4">{error}</p>}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <Building2 className="h-6 w-6" />
              <span>{siteIdentity?.brandName || "Import-Export Group"}</span>
            </Link>
            <p className="text-sm text-muted-foreground">{siteIdentity?.slogan}</p>
          </div>

          {sectors.length > 0 && (
            <div>
              <h3 className="mb-4 text-lg font-semibold">Business Sectors</h3>
              <ul className="grid gap-2 text-sm">
                {sectors.map(sector => (
                  <li key={sector._id}><Link href={`/sectors/${sector.sectorId}`} className="hover:underline">{sector.name}</Link></li>
                ))}
              </ul>
            </div>
          )}

          {companies.length > 0 && (
            <div>
              <h3 className="mb-4 text-lg font-semibold">Companies</h3>
              <ul className="grid gap-2 text-sm">
                {companies.map(company => (
                  <li key={company._id}><Link href={`/companies/${company.companyId}`} className="hover:underline">{company.name}</Link></li>
                ))}
              </ul>
            </div>
          )}

          {contactInfo && (
            <div>
              <h3 className="mb-4 text-lg font-semibold">Contact Us</h3>
              <ul className="grid gap-3 text-sm">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0" /><span className="break-words">{contactInfo.address.street}</span>
                </li>
                {contactInfo.phone.numbers[0] && (
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0" /><span>{contactInfo.phone.numbers[0]}</span>
                  </li>
                )}
                {contactInfo.email.addresses[0] && (
                   <li className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0" /><span>{contactInfo.email.addresses[0]}</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {siteIdentity?.brandName || "Import-Export Group"}. All rights reserved.</p>
          <p className="mt-2"><Link href="/admin/login" className="text-primary hover:underline">Admin Login</Link></p>
        </div>
      </div>
    </footer>
  )
}