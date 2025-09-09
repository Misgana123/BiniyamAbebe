import { notFound } from "next/navigation"
import type { Metadata } from "next"
import SectorPage from "@/components/sector-page"
import { getSectorName } from "@/lib/constants"

export async function generateMetadata({ params }: { params: { sector: string } }): Promise<Metadata> {
  const sectorName = getSectorName(params.sector)

  if (!sectorName) {
    return {
      title: "Sector Not Found",
    }
  }

  return {
    title: `${sectorName} Sector | Import-Export Business Group`,
    description: `Learn about our ${sectorName.toLowerCase()} operations, products, and services.`,
  }
}

export default function SectorDetailPage({ params }: { params: { sector: string } }) {
  const sectorName = getSectorName(params.sector)

  if (!sectorName) {
    notFound()
  }

  return <SectorPage sectorSlug={params.sector} sectorName={sectorName} />
}
