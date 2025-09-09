"use client"

import { useState, useMemo, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronLeft, ChevronRight, Play, Image as ImageIcon, Video as VideoIcon, Loader2 } from "lucide-react"

// --- NEW IMPORTS for the Lightbox ---
import Lightbox from "yet-another-react-lightbox";
import Video from "yet-another-react-lightbox/plugins/video";
import "yet-another-react-lightbox/styles.css";

// Interface for gallery items fetched from the API
interface GalleryItem {
  _id: string;
  galleryItemId: string;
  type: "image" | "video";
  title: string;
  thumbnail: string;
  fullSize?: string;
  videoUrl?: string;
}

interface ApiDataResponse {
  success: boolean;
  data?: GalleryItem[];
  message?: string;
}

const ITEMS_PER_PAGE = 6;

export default function GalleryVideos() {
  const [allGalleryItems, setAllGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"photos" | "videos">("photos");
  const [currentPage, setCurrentPage] = useState(0);

  // State for the lightbox component
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    async function fetchGalleryItems() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/gallery');
        const result: ApiDataResponse = await res.json();
        
        if (!res.ok || !result.success) {
          throw new Error(result.message || 'Failed to fetch gallery items');
        }
        setAllGalleryItems(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unknown error occurred");
      } finally {
        setLoading(false);
      }
    }
    fetchGalleryItems();
  }, []);

  // Memoize the filtered list for the current tab
  const itemsForCurrentTab = useMemo(() => {
    if (activeTab === "photos") return allGalleryItems.filter(item => item.type === "image");
    return allGalleryItems.filter(item => item.type === "video");
  }, [allGalleryItems, activeTab]);

  const totalPages = Math.ceil(itemsForCurrentTab.length / ITEMS_PER_PAGE);
  const visibleItems = itemsForCurrentTab.slice(currentPage * ITEMS_PER_PAGE, (currentPage + 1) * ITEMS_PER_PAGE);

  // Reset to the first page when the tab changes
  useEffect(() => {
    setCurrentPage(0);
  }, [activeTab]);

  const handleTabChange = (value: string) => setActiveTab(value as "photos" | "videos");
  const nextPage = () => setCurrentPage((prev) => (prev >= totalPages - 1 ? 0 : prev + 1));
  const prevPage = () => setCurrentPage((prev) => (prev <= 0 ? Math.max(0, totalPages - 1) : prev - 1));
  
  // This function now opens the lightbox to a specific index
  const openLightbox = (index: number) => {
    // We need to find the global index in the `itemsForCurrentTab` list
    const globalIndex = (currentPage * ITEMS_PER_PAGE) + index;
    setLightboxIndex(globalIndex);
    setLightboxOpen(true);
  };
  
  // Prepare slides array for the lightbox from the memoized `itemsForCurrentTab`
  const lightboxSlides = useMemo(() => {
    return itemsForCurrentTab.map(item => {
      if (item.type === 'video') {
        return {
          type: 'video' as const,
          sources: [{ src: item.videoUrl || '', type: 'video/mp4' }],
          poster: item.thumbnail,
          title: item.title,
        };
      }
      // It's an image
      return {
        src: item.fullSize || item.thumbnail, // Use fullSize if available, otherwise fallback to thumbnail
        title: item.title,
      };
    });
  }, [itemsForCurrentTab]);

  if (loading) {
    return (
      <section className="container px-4 md:px-6 py-12 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Gallery...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container px-4 md:px-6 py-12 text-center">
        <p className="text-destructive">Error loading gallery: {error}</p>
      </section>
    );
  }
  
  if (!allGalleryItems.length) {
     return (
      <section className="container px-4 md:px-6 py-12" id="gallery-videos">
        <div className="flex flex-col items-center text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Gallery & Videos</h2>
          <p className="mt-4 text-muted-foreground">No gallery items have been added yet.</p>
        </div>
      </section>
     )
  }

  return (
    <section className="container px-4 md:px-6 py-12" id="gallery-videos">
      <div className="flex flex-col items-center text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Gallery & Videos</h2>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed max-w-[700px]">
          Explore our facilities, products, and operations through our media gallery
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
          <TabsTrigger value="photos" className="flex items-center gap-2"><ImageIcon className="h-5 w-5" /> Photos</TabsTrigger>
          <TabsTrigger value="videos" className="flex items-center gap-2"><VideoIcon className="h-5 w-5" /> Videos</TabsTrigger>
        </TabsList>

        <TabsContent value="photos">
          {renderGalleryGrid(visibleItems, openLightbox)}
          {totalPages > 1 && renderPagination(currentPage, totalPages, setCurrentPage, nextPage, prevPage)}
          {itemsForCurrentTab.length === 0 && <p className="text-center text-muted-foreground py-8">No photos available yet.</p>}
        </TabsContent>

        <TabsContent value="videos">
          {renderGalleryGrid(visibleItems, openLightbox)}
          {totalPages > 1 && renderPagination(currentPage, totalPages, setCurrentPage, nextPage, prevPage)}
          {itemsForCurrentTab.length === 0 && <p className="text-center text-muted-foreground py-8">No videos available yet.</p>}
        </TabsContent>
      </Tabs>

      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={lightboxSlides}
        plugins={[Video]}
        video={{ autoplay: true }}
        styles={{ container: { backgroundColor: "rgba(0, 0, 0, .9)" } }}
      />
    </section>
  );
}

// Helper function to render the grid of items
const renderGalleryGrid = (items: GalleryItem[], openLightbox: (index: number) => void) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
    {items.map((item, index) => (
      <div
        key={item._id}
        className="relative aspect-video cursor-pointer group overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300"
        onClick={() => openLightbox(index)}
      >
        <Image
          src={item.thumbnail || "/placeholder.svg"}
          alt={item.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <h4 className="text-white text-lg font-semibold drop-shadow-md mb-1 truncate">{item.title}</h4>
          {item.type === "video" && (
            <Play className="h-8 w-8 text-white/80 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:opacity-100 opacity-70 transition-opacity" />
          )}
        </div>
        <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
          {item.type === "video" ? <VideoIcon className="h-3 w-3"/> : <ImageIcon className="h-3 w-3"/>}
          <span>{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span>
        </div>
      </div>
    ))}
  </div>
);

// Helper function for pagination UI
const renderPagination = (
    currentPage: number, totalPages: number,
    setCurrentPage: (page: number) => void,
    nextPage: () => void, prevPage: () => void
) => (
  <div className="flex justify-center mt-10 gap-2">
    <Button variant="outline" size="icon" onClick={prevPage} className="rounded-full" disabled={totalPages <= 1}>
      <ChevronLeft className="h-4 w-4" /><span className="sr-only">Previous page</span>
    </Button>
    <div className="flex items-center gap-1">
      {Array.from({ length: totalPages }).map((_, index) => (
        <Button key={index} variant={currentPage === index ? "default" : "outline"} size="icon" className="w-8 h-8" onClick={() => setCurrentPage(index)}>
          {index + 1}
        </Button>
      ))}
    </div>
    <Button variant="outline" size="icon" onClick={nextPage} className="rounded-full" disabled={totalPages <= 1}>
      <ChevronRight className="h-4 w-4" /><span className="sr-only">Next page</span>
    </Button>
  </div>
);