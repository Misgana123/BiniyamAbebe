// components/products-services.tsx
"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion" // Import Framer Motion

// ... (Interfaces and other code remain the same) ...
interface SectorFromDB {
  _id: string;
  sectorId: string;
  name: string;
}

interface ProductFromDB {
  _id: string;
  productId: string;
  name: string;
  description: string;
  image?: string;
  details: string;
  primaryCategory: string;
}

interface ApiDataResponse<T> {
  success: boolean;
  data?: T[];
  error?: string;
  message?: string;
}

const ITEMS_PER_VIEW = 3;

export default function ProductsServices() {
  // ... (all state variables: sectors, allProducts, loading states, error, activeTab, carouselStartIndex, selectedProduct) ...
  const [sectors, setSectors] = useState<SectorFromDB[]>([]);
  const [allProducts, setAllProducts] = useState<ProductFromDB[]>([]);
  const [loadingSectors, setLoadingSectors] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("");
  const [carouselStartIndex, setCarouselStartIndex] = useState<Record<string, number>>({});
  const [selectedProduct, setSelectedProduct] = useState<ProductFromDB | null>(null);


  // ... (useEffect for fetchSectors and fetchAllProducts) ...
  useEffect(() => {
    async function fetchSectors() {
      try {
        setLoadingSectors(true); setError(null);
        const res = await fetch('/api/sectors');
        const result: ApiDataResponse<SectorFromDB> = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || 'Failed to fetch sectors');
        
        const fetchedSectors = result.data || [];
        setSectors(fetchedSectors);
        if (fetchedSectors.length > 0) {
          const initialActiveTab = fetchedSectors[0].sectorId;
          setActiveTab(initialActiveTab);
          const initialCarousels: Record<string, number> = {};
          fetchedSectors.forEach(sector => { initialCarousels[sector.sectorId] = 0; });
          setCarouselStartIndex(initialCarousels);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoadingSectors(false);
      }
    }
    fetchSectors();
  }, []);

  useEffect(() => {
    async function fetchAllProducts() {
      try {
        setLoadingProducts(true); setError(null);
        const res = await fetch('/api/products');
        const result: ApiDataResponse<ProductFromDB> = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || 'Failed to fetch products');
        setAllProducts(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoadingProducts(false);
      }
    }
    fetchAllProducts();
  }, []);


  const handleTabChange = (newTabId: string) => {
    setActiveTab(newTabId);
    if (carouselStartIndex[newTabId] === undefined) {
      setCarouselStartIndex(prev => ({ ...prev, [newTabId]: 0 }));
    }
  };
  
  const productsInActiveSector = useMemo(() => {
    if (!activeTab) return []; // Good practice to handle initial empty state
    return allProducts.filter(
      p => p.primaryCategory && p.primaryCategory.toLowerCase() === activeTab
    );
  }, [allProducts, activeTab]);

  const handleNextProduct = () => {
    const currentStartIndex = carouselStartIndex[activeTab] || 0;
    // CORRECTED LOGIC: Check if the current start index is less than the last possible start index.
    if (currentStartIndex < productsInActiveSector.length - ITEMS_PER_VIEW) {
      setCarouselStartIndex(prev => ({ ...prev, [activeTab]: currentStartIndex + 1 }));
    }
  };

  const handlePrevProduct = () => {
    const currentStartIndex = carouselStartIndex[activeTab] || 0;
    // This logic was already correct, but we'll simplify it to use activeTab.
    if (currentStartIndex > 0) {
      setCarouselStartIndex(prev => ({ ...prev, [activeTab]: currentStartIndex - 1 }));
    }
  };


  // Define animation variants for Framer Motion
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  if (loadingSectors || loadingProducts) { /* ... loading UI ... */ }
  if (error) { /* ... error UI ... */ }
  if (!sectors.length) { /* ... no sectors UI ... */ }

  return (
    <section className="container px-4 md:px-6 py-8" id="products-services">
      {/* ... Section Header ... */}
      <div className="flex flex-col items-center text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Products & Services</h2>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-[700px]">
          Explore our diverse range of products and services across key business sectors
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" defaultValue={sectors[0]?.sectorId}>
        <TabsList className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1 mb-8">
          {/* ... TabsTriggers ... */}
          {sectors.map((sector) => (
            <TabsTrigger key={sector.sectorId} value={sector.sectorId}>
              {sector.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {sectors.find(s => s.sectorId === activeTab) && (() => {
          const currentSector = sectors.find(s => s.sectorId === activeTab)!;
          const productsInThisSector = productsInActiveSector;
          const currentStartIndexForTab = carouselStartIndex[activeTab] || 0;
          
          // The key for AnimatePresence should change when the *set* of items changes significantly,
          // here, the activeTab or the startIndex can serve this purpose to trigger re-animation.
          // Using just activeTab might be enough if you want the whole set to re-animate on tab change.
          // Using startIndex makes individual card transitions smoother on next/prev.
          const visibleProductsKey = `${activeTab}-${currentStartIndexForTab}`;


          const visibleProductsForTab = productsInThisSector.slice(
            currentStartIndexForTab,
            currentStartIndexForTab + ITEMS_PER_VIEW
          );
          
          return (
            <TabsContent key={currentSector.sectorId} value={currentSector.sectorId} className="relative">
              <div className="overflow-hidden"> {/* This helps clip animations if they go outside */}
                <div
                  className="grid grid-cols-1 md:grid-cols-3 gap-6" // Using grid for layout
                >
                  <AnimatePresence initial={false} mode="popLayout"> {/* mode="popLayout" can help with smoother reordering/exits */}
                    {visibleProductsForTab.map((product) => (
                      <motion.div
                        key={product._id} // Important: key must be stable for AnimatePresence to track items
                        layout // Optional: for smoother layout changes if items reorder or resize
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="w-full flex-shrink-0" // Grid handles sizing, flex-shrink for safety if not grid
                      >
                        <Card className="overflow-hidden flex flex-col h-full">
                          {/* ... Card Content (Image, Header, Footer with Dialog) ... */}
                          <div className="aspect-video relative">
                            <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, (min-width: 769px) 33vw"/>
                          </div>
                          <CardHeader>
                            <CardTitle>{product.name}</CardTitle>
                            {product.description && <CardDescription>{product.description}</CardDescription>}
                          </CardHeader>
                          <CardFooter className="mt-auto">
                            <Dialog onOpenChange={(isOpen) => !isOpen && setSelectedProduct(null)}>
                              <DialogTrigger asChild>
                                <Button variant="outline" className="w-full" onClick={() => setSelectedProduct(product)}>Learn More</Button>
                              </DialogTrigger>
                              {selectedProduct && selectedProduct._id === product._id && (
                                <DialogContent className="sm:max-w-[600px]">
                                  <DialogHeader>
                                    <DialogTitle>{selectedProduct.name}</DialogTitle>
                                    {selectedProduct.description && <DialogDescription>{selectedProduct.description}</DialogDescription>}
                                  </DialogHeader>
                                  {selectedProduct.image && (
                                    <div className="aspect-video relative mb-4">
                                      <Image src={selectedProduct.image} alt={selectedProduct.name} fill className="object-cover rounded-md" sizes="(max-width: 600px) 100vw, 600px"/>
                                    </div>
                                  )}
                                  <p className="text-sm text-muted-foreground">{selectedProduct.details}</p>
                                </DialogContent>
                              )}
                            </Dialog>
                          </CardFooter>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
              {/* ... No products message and Prev/Next Buttons ... */}
              {!loadingProducts && !loadingSectors && productsInThisSector.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No products available in this sector yet.</p>
              )}
              {productsInThisSector.length > ITEMS_PER_VIEW && (
                <>
                  <Button
                    variant="outline" size="icon"
                    onClick={handlePrevProduct} 
                    disabled={currentStartIndexForTab === 0}
                    className="absolute -left-2 md:-left-4 top-1/2 -translate-y-1/2 transform -translate-x-full md:translate-x-0 rounded-full z-10 bg-background/80 hover:bg-background shadow-md"
                    aria-label="Previous products"
                  ><ChevronLeft className="h-4 w-4" /></Button>
                  <Button
                    variant="outline" size="icon"
                    onClick={handleNextProduct}
                    disabled={currentStartIndexForTab + ITEMS_PER_VIEW >= productsInThisSector.length}
                    className="absolute -right-2 md:-right-4 top-1/2 -translate-y-1/2 transform translate-x-full md:translate-x-0 rounded-full z-10 bg-background/80 hover:bg-background shadow-md"
                    aria-label="Next products"
                  ><ChevronRight className="h-4 w-4" /></Button>
                </>
              )}
            </TabsContent>
          )
        })()}
      </Tabs>
    </section>
  )
}