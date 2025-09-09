"use client"

import HeroSlider from "@/components/hero-slider"
import AboutUs from "@/components/about-us"
import ProductsServices from "@/components/products-services"
import BlogSection from "@/components/blog-section"
import GalleryVideos from "@/components/gallery-videos"
import ContactSection from "@/components/contact-section"
import SectionDivider from "@/components/section-divider"

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <SectionDivider variant="wave" className="mt-0" />
      <AboutUs />
      <SectionDivider variant="angle" />
      <ProductsServices />
      <SectionDivider variant="curve" />
      <BlogSection />
      <SectionDivider variant="zigzag" />
      <GalleryVideos />
      <SectionDivider variant="wave" flip />
      <ContactSection />
    </>
  )
}
