// components/hero-slider.tsx
"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import type { IHeroSlide } from "@/models/HeroSlide"

export default function HeroSlider() {
  const [slides, setSlides] = useState<IHeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Fetch data from the new API endpoint
  useEffect(() => {
    async function fetchSlides() {
      try {
        setLoading(true);
        const res = await fetch('/api/hero-slides');
        const result = await res.json();
        if (!result.success) {
          console.error("Failed to fetch slides:", result.error);
          setSlides([]); // Set to empty array on failure
        } else {
          setSlides(result.data);
        }
      } catch (error) {
        console.error("Error fetching slides:", error);
        setSlides([]);
      } finally {
        setLoading(false);
      }
    }
    fetchSlides();
  }, []);

  // Auto-slide logic
  useEffect(() => {
    if (!slides || slides.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
    }, 5000);
    return () => clearInterval(interval);
  }, [slides]);

  if (loading) {
    return (
        <section className="relative h-[600px] w-full flex items-center justify-center bg-muted">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </section>
    );
  }

  if (!slides || slides.length === 0) {
    return (
      <section className="relative h-[600px] w-full flex items-center justify-center bg-muted">
        <p className="text-muted-foreground">No slides available to display.</p>
      </section>
    );
  }
  
  const nextSlide = () => setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))

  return (
    <section className="relative h-[600px] w-full overflow-hidden">
      {slides.map((slide, index) => (
        <div key={slide._id} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
          <Image src={slide.image} alt={slide.title} fill className="object-cover" priority={index === 0} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
          <div className="absolute inset-0 flex items-center justify-center text-center text-white">
            <div className="container px-4 md:px-6 max-w-3xl mx-auto space-y-6">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">{slide.title}</h1>
              <p className="text-xl/relaxed text-white/90 max-w-xl mx-auto">{slide.description}</p>
              <div className="flex justify-center gap-4">
                <Button size="lg" className="rounded-full px-8" asChild><a href={slide.link}>{slide.cta}</a></Button>
              </div>
            </div>
          </div>
        </div>
      ))}
      <Button variant="outline" size="icon" className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full" onClick={prevSlide}><ChevronLeft className="h-6 w-6" /><span className="sr-only">Previous</span></Button>
      <Button variant="outline" size="icon" className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full" onClick={nextSlide}><ChevronRight className="h-6 w-6" /><span className="sr-only">Next</span></Button>
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {slides.map((_, index) => (
          <button key={index} className={`h-2.5 w-2.5 rounded-full ${index === currentSlide ? "bg-primary" : "bg-primary/30"}`} onClick={() => setCurrentSlide(index)}><span className="sr-only">Go to slide {index + 1}</span></button>
        ))}
      </div>
    </section>
  )
}