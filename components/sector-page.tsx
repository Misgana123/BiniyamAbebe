// components/sector-page.tsx
"use client"

import { useState, useEffect, useRef, ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { motion } from "framer-motion"
import { ChevronRight, ArrowRight, ChevronLeft, Loader2, Building, Building2, Users } from "lucide-react"
import { ICON_MAP } from "@/lib/constants"

// --- Type Definitions (align with your API responses) ---
interface SectorData {
  _id: string;
  sectorId: string;
  name: string;
  description: string;
  iconName: keyof typeof ICON_MAP;
  color: string;
  stats: Array<{ label: string; value: string | number }>;
}

interface CompanyData {
  _id: string;
  companyId: string;
  name: string;
  sectorIds: string[];
  logoIdentifier?: string;
  buttonThemeColor?: string;
}

interface ProductData {
  _id: string;
  productId: string;
  name: string;
  description?: string;
  image?: string;
  details?: string;
  companyId: string;
  relatedSectorId: string;
}

interface ApiSingleResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface ApiListResponse<T> {
  success: boolean;
  data?: T[];
  error?: string;
  message?: string;
}

// --- Animation Variants ---
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

// --- CORRECTED HELPER FUNCTION ---
const getCompanyDisplayLogo = (logoIdentifier?: string, companyId?: string): ReactNode => {
  // Priority 1: If logoIdentifier is a URL path, render an Image component.
  // The check for `startsWith` ensures we treat it as an image path.
  if (logoIdentifier && (logoIdentifier.startsWith('/') || logoIdentifier.startsWith('http'))) {
    return (
      <Image
        src={logoIdentifier}
        alt="Company Logo"
        width={24}
        height={24}
        className="object-contain"
      />
    );
  }

  // Priority 2: Fallback to original icon logic based on companyId or old identifier.
  const id = logoIdentifier || companyId;
  switch (id) {
    case "biniyam-abebe":
    case "biniyam-abebe-logo":
      return <Building className="h-6 w-6" />;
    case "yasbin-trading":
    case "yasbin-trading-logo":
      return <Building2 className="h-6 w-6" />;
    case "four-abiyan":
    case "four-abiyan-logo":
      return <Users className="h-6 w-6" />;
    default:
      return <Building className="h-6 w-6 text-muted-foreground" />;
  }
};


export default function SectorPageContent({ sectorSlug }: { sectorSlug: string }) {
  const [sector, setSector] = useState<SectorData | null>(null);
  const [companiesInSector, setCompaniesInSector] = useState<CompanyData[]>([]);
  const [productsForCompany, setProductsForCompany] = useState<ProductData[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(null);

  const [loadingSector, setLoadingSector] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const companiesRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Sector Details
  useEffect(() => {
    if (!sectorSlug) return;
    async function fetchSectorDetails() {
      setLoadingSector(true); setError(null);
      try {
        const res = await fetch(`/api/sectors/${sectorSlug}`);
        const result: ApiSingleResponse<SectorData> = await res.json();
        if (!res.ok || !result.success || !result.data) {
          throw new Error(result.message || `Sector "${sectorSlug}" not found`);
        }
        setSector(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error fetching sector");
        setSector(null);
      } finally {
        setLoadingSector(false);
      }
    }
    fetchSectorDetails();
  }, [sectorSlug]);

  // 2. Fetch Companies for the loaded Sector
  useEffect(() => {
    if (!sector?.sectorId) return;

    async function fetchCompanies() {
      setLoadingCompanies(true); setCompaniesInSector([]); setActiveCompanyId(null);
      try {
        const res = await fetch(`/api/companies`);
        const result: ApiListResponse<CompanyData> = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || "Failed to fetch companies");
        
        const relevantCompanies = (result.data || []).filter(c => c.sectorIds.includes(sector!.sectorId));
        setCompaniesInSector(relevantCompanies);
        if (relevantCompanies.length > 0) {
          setActiveCompanyId(relevantCompanies[0].companyId);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error fetching companies");
      } finally {
        setLoadingCompanies(false);
      }
    }
    fetchCompanies();
  }, [sector]);

  // 3. Fetch Products for the Active Company in the Active Sector
  useEffect(() => {
    if (!activeCompanyId || !sector?.sectorId) {
      setProductsForCompany([]);
      return;
    }

    async function fetchProducts() {
      setLoadingProducts(true); setProductsForCompany([]);
      try {
        const res = await fetch(`/api/products?relatedSectorId=${sector!.sectorId}&companyId=${activeCompanyId}`);
        const result: ApiListResponse<ProductData> = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || "Failed to fetch products");
        setProductsForCompany(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error fetching products");
      } finally {
        setLoadingProducts(false);
      }
    }
    fetchProducts();
  }, [activeCompanyId, sector]);

  const scrollCompanies = (direction: 'left' | 'right') => {
    if (companiesRef.current) {
      companiesRef.current.scrollBy({ left: direction === 'left' ? -300 : 300, behavior: "smooth" });
    }
  };

  if (loadingSector) return <div className="container flex justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  if (error && !sector) return <div className="container py-8 text-center"><h1 className="text-3xl font-bold text-destructive">Error</h1><p>{error}</p></div>;
  if (!sector) return <div className="container py-8 text-center"><h1 className="text-3xl font-bold">Sector not found</h1></div>;

  const SectorIconComponent = sector.iconName ? ICON_MAP[sector.iconName] : null;

  return (
    <div>
      {/* Hero Section */}
      <div className={`w-full bg-gradient-to-b ${sector.color || 'from-gray-100 to-gray-200'} py-16 relative overflow-hidden`}>
        <div className="container px-4 md:px-6 relative z-10">
          <div className="flex flex-col items-center text-center">
            {SectorIconComponent && <div className="text-5xl mb-6 text-primary"><SectorIconComponent /></div>}
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4">{sector.name} Sector</h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl">{sector.description}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl">
              {sector.stats.map((stat, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-background/80 backdrop-blur-sm rounded-lg p-4 text-center shadow-sm border border-border/50">
                  <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-12">
        {/* Company Selection */}
        {loadingCompanies && <div className="text-center py-4"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /> <p>Loading companies...</p></div>}
        {!loadingCompanies && companiesInSector.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-center">Our Companies in {sector.name}</h2>
            <div className="relative max-w-5xl mx-auto">
              {companiesInSector.length > 3 && (
                <>
                  <Button variant="outline" size="icon" onClick={() => scrollCompanies('left')} className="absolute -left-0 md:-left-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 hover:bg-background shadow-md"><ChevronLeft className="h-5 w-5" /><span className="sr-only">Scroll left</span></Button>
                  <Button variant="outline" size="icon" onClick={() => scrollCompanies('right')} className="absolute -right-0 md:-right-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 hover:bg-background shadow-md"><ChevronRight className="h-5 w-5" /><span className="sr-only">Scroll right</span></Button>
                </>
              )}
              <div ref={companiesRef} className="flex justify-center gap-3 overflow-x-auto pb-4 px-2 snap-x scrollbar-hide" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                {companiesInSector.map((company) => (
                  <Button key={company.companyId} variant={activeCompanyId === company.companyId ? "default" : "outline"} className="flex items-center gap-2 px-4 py-2 rounded-full flex-shrink-0 whitespace-nowrap" onClick={() => setActiveCompanyId(company.companyId)}>
                    {/* The crucial part for displaying the logo */}
                    <span className={`w-8 h-8 rounded-full ${company.buttonThemeColor || 'bg-muted'} flex items-center justify-center text-white overflow-hidden`}>
                      {getCompanyDisplayLogo(company.logoIdentifier, company.companyId)}
                    </span>
                    <span>{company.name}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Products & Services */}
        {activeCompanyId && (
          <>
            {loadingProducts && <div className="text-center py-4"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /> <p>Loading products...</p></div>}
            {!loadingProducts && productsForCompany.length === 0 && (
              <p className="text-center text-muted-foreground">No products found for this company in this sector.</p>
            )}
            {!loadingProducts && productsForCompany.length > 0 && (
              <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {productsForCompany.map((product) => (
                  <motion.div key={product.productId} variants={itemVariants}>
                    <Card className="overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
                      <div className="aspect-video relative"><Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" /></div>
                      <CardHeader><CardTitle>{product.name}</CardTitle>{product.description && <CardDescription>{product.description}</CardDescription>}</CardHeader>
                      <CardFooter className="mt-auto">
                        <Dialog>
                          <DialogTrigger asChild><Button variant="outline" className="w-full">Learn More <ChevronRight className="ml-2 h-4 w-4" /></Button></DialogTrigger>
                          <DialogContent className="sm:max-w-[600px]">
                            <DialogHeader><DialogTitle>{product.name}</DialogTitle>{product.description && <DialogDescription>{product.description}</DialogDescription>}</DialogHeader>
                            {product.image && <div className="aspect-video relative mb-4"><Image src={product.image} alt={product.name} fill className="object-cover rounded-md" sizes="(max-width: 600px) 100vw, 600px" /></div>}
                            <p className="text-sm text-muted-foreground">{product.details}</p>
                          </DialogContent>
                        </Dialog>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}