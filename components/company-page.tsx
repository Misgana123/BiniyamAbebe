"use client"

import Image from "next/image"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Building, Building2, Users, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"
import { useState, useRef, ReactNode, useMemo } from "react"

// --- TYPE DEFINITIONS for data coming from the database ---
interface Product {
  _id: string;
  productId: string;
  name: string;
  description: string;
  image?: string;
  details: string;
  relatedSectorId: string;
}
interface Company {
  _id: string;
  companyId: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  logoIdentifier?: string;
  stats?: Array<{ label: string; value: string | number }>;
  achievements?: Array<{ year: string | number; title: string; description: string }>;
  clients?: Array<{ name: string; logo: string }>;
  sectorIds: string[];
  buttonThemeColor?: string;
}

// Helper function to display the logo from a URL or fallback to an icon
function getCompanyLogo(company: Company): ReactNode {
  if (company.logoIdentifier && (company.logoIdentifier.startsWith('/') || company.logoIdentifier.startsWith('http'))) {
    return <Image src={company.logoIdentifier} alt={`${company.name} logo`} width={64} height={64} className="object-contain" />;
  }
  // Fallback icon logic based on company ID
  switch (company.companyId) {
    case "biniyam-abebe": return <Building className="h-16 w-16 text-primary" />;
    case "yasbin-trading": return <Building2 className="h-16 w-16 text-primary" />;
    case "four-abiyan": return <Users className="h-16 w-16 text-primary" />;
    default: return <Building className="h-16 w-16 text-primary" />;
  }
}

// Helper function to get the company's color theme
function getCompanyTheme(companyId: string): string {
  switch (companyId) {
    case "biniyam-abebe": return "from-primary/20 to-primary/5";
    case "yasbin-trading": return "from-green-500/20 to-green-500/5";
    case "four-abiyan": return "from-amber-500/20 to-amber-500/5";
    default: return "from-primary/20 to-primary/5";
  }
}

  export default function CompanyPageContent({ company, products = [] }: { company: Company; products?: Product[] }) {
    // --- ADD THESE LOGS AT THE TOP ---
    console.log("--- CLIENT COMPONENT RENDER ---");
    console.log("Received company prop:", company);
    console.log("Received products prop:", products);
    // --- END LOGS ---

    const companyLogo = getCompanyLogo(company);
    const companyTheme = getCompanyTheme(company.companyId);

    const companySectors = company.sectorIds || [];
    const [activeTab, setActiveTab] = useState(companySectors[0] || "");

    // --- ADD THESE LOGS BEFORE THE FILTER ---
    console.log("Company Sectors:", companySectors);
    console.log("Initial Active Tab:", activeTab);
    // --- END LOGS ---

    const productsRef = useRef<HTMLDivElement>(null);

    const scrollLeft = () => { if (productsRef.current) { productsRef.current.scrollBy({ left: -300, behavior: "smooth" }) } };
    const scrollRight = () => { if (productsRef.current) { productsRef.current.scrollBy({ left: 300, behavior: "smooth" }) } };

    const filteredProducts = useMemo(() => {
      if (!activeTab || !products) return products || [];

      // --- ADD THIS LOG INSIDE THE FILTER LOGIC ---
      console.log(`Filtering products for activeTab: "${activeTab}"`);
      products.forEach(p => {
        console.log(`  - Checking product "${p.name}" with relatedSectorId: "${p.relatedSectorId}" -> Match? ${p.relatedSectorId === activeTab}`);
      });
      // --- END LOG ---

      return products.filter(p => p.relatedSectorId === activeTab);
    }, [products, activeTab]);


    return (
      <div>
        {/* Hero Section */}
        <div className={`w-full bg-gradient-to-b ${companyTheme} py-16 relative overflow-hidden`}>
          <div className="absolute top-0 left-0 w-full h-full opacity-20">
            <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-primary/30 blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-60 h-60 rounded-full bg-primary/30 blur-3xl"></div>
          </div>

          <div className="container px-4 md:px-6 relative z-10">
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 p-2 rounded-full bg-background/90 flex items-center justify-center mb-6 shadow-lg">
                {companyLogo}
              </div>
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4 animate-fade-in">
                {company.name}
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl animate-fade-in">{company.shortDescription}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl">
                {(company.stats || []).map((stat, index) => (
                  <div
                    key={index}
                    className="bg-background/80 backdrop-blur-sm rounded-lg p-4 text-center shadow-sm border border-border/50 animate-scale-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="text-2xl md:text-3xl font-bold text-primary">{String(stat.value)}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="container px-4 md:px-6 py-8">
          {/* Company Description */}
          <div className="mb-16 text-center max-w-4xl mx-auto">
            <div className="inline-block px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-sm font-medium">
              About Us
            </div>
            <h2 className="text-2xl font-bold mb-6">About {company.name}</h2>
            <div className="prose max-w-none dark:prose-invert">
              <div className="whitespace-pre-line">{company.fullDescription}</div>
            </div>
          </div>

          {/* Products & Services */}
          <div className="mb-16 text-center">
            <div className="inline-block px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-sm font-medium">
              Our Offerings
            </div>
            <h2 className="text-2xl font-bold mb-6">Products & Services</h2>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-8 mx-auto">
                {companySectors.map((sectorId) => (
                  <TabsTrigger key={sectorId} value={sectorId}>
                    {sectorId.charAt(0).toUpperCase() + sectorId.slice(1)}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeTab} className="relative">
                <div className="relative max-w-5xl mx-auto">
                  {filteredProducts.length > 3 && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={scrollLeft}
                      className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 hover:bg-background shadow-md"
                    >
                      <ChevronLeft className="h-5 w-5" />
                      <span className="sr-only">Scroll left</span>
                    </Button>
                  )}

                  <div
                    ref={productsRef}
                    className="flex gap-6 overflow-x-auto pb-4 px-2 snap-x scrollbar-hide"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {(filteredProducts || []).map((product) => (
                      <Card
                        key={product._id}
                        className="min-w-[300px] max-w-[300px] flex-shrink-0 overflow-hidden snap-start shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="aspect-video relative">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <CardHeader>
                          <CardTitle>{product.name}</CardTitle>
                          <CardDescription>{product.description}</CardDescription>
                        </CardHeader>
                        <CardFooter>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" className="w-full">
                                Learn More
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[600px]">
                              <DialogHeader>
                                <DialogTitle>{product.name}</DialogTitle>
                                <DialogDescription>{product.description}</DialogDescription>
                              </DialogHeader>
                              <div className="aspect-video relative mb-4">
                                <Image
                                  src={product.image || "/placeholder.svg"}
                                  alt={product.name}
                                  fill
                                  className="object-cover rounded-md"
                                />
                              </div>
                              <p className="text-sm text-muted-foreground whitespace-pre-line">{product.details}</p>
                            </DialogContent>
                          </Dialog>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>

                  {filteredProducts.length > 3 && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={scrollRight}
                      className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 hover:bg-background shadow-md"
                    >
                      <ChevronRight className="h-5 w-5" />
                      <span className="sr-only">Scroll right</span>
                    </Button>
                  )}
                  {filteredProducts.length === 0 && <p className="text-center text-muted-foreground py-8">No products found in this sector for {company.name}.</p>}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Achievements */}
          <div className="mb-16 text-center">
            <div className="inline-block px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-sm font-medium">
              Our Journey
            </div>
            <h2 className="text-2xl font-bold mb-8">Achievements & Milestones</h2>

            <div className="max-w-4xl mx-auto">
              <div className="grid gap-6 md:grid-cols-2">
                {(company.achievements || []).map((achievement, index) => (
                  <div
                    key={index}
                    className="bg-card rounded-lg p-6 border border-border/50 shadow-sm hover:shadow-md transition-shadow"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <div className="inline-block px-3 py-1 mb-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                      {achievement.year}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{achievement.title}</h3>
                    <p className="text-muted-foreground">{achievement.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Clients */}
          <div className="mb-16 text-center">
            <div className="inline-block px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-sm font-medium">
              Partners
            </div>
            <h2 className="text-2xl font-bold mb-6">Our Clients</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're proud to work with leading organizations across various industries
            </p>

            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {(company.clients || []).map((client, index) => (
                  <div
                    key={index}
                    className="bg-card rounded-lg p-4 h-24 flex items-center justify-center text-center border overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <Image
                      src={client.logo || "/placeholder.svg"}
                      alt={client.name}
                      width={200}
                      height={100}
                      className="object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact CTA */}
          <div className={`bg-gradient-to-r ${companyTheme} rounded-xl p-8 text-center relative overflow-hidden`}>
            <div className="absolute top-0 left-0 w-full h-full opacity-30">
              <div className="absolute top-10 right-10 w-40 h-40 rounded-full bg-primary/30 blur-3xl"></div>
              <div className="absolute bottom-10 left-10 w-60 h-60 rounded-full bg-primary/30 blur-3xl"></div>
            </div>

            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-4">Interested in working with us?</h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Contact our team to learn more about our products and services or to discuss potential partnerships and
                collaborations.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button asChild className="rounded-full px-6">
                  <Link href="/contact">
                    Contact Us <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild className="rounded-full px-6">
                  <Link href="/#products-services">Explore Products</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }