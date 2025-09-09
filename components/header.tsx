"use client"

import { useState } from "react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Building2, ChevronDown, Menu } from "lucide-react"
import { COMPANY, NAVIGATION, COMPANIES, SECTORS } from "@/lib/constants"

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="flex items-center gap-2 mr-auto">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Building2 className="h-6 w-6" />
            <span className="hidden sm:inline-block">{COMPANY.name}</span>
          </Link>
        </div>

        {/* Home Page Section Navigation - Centered */}
        <nav className="hidden lg:flex items-center justify-center mx-auto">
          <div className="flex gap-6 text-sm">
            {NAVIGATION.main.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </nav>

        <nav className="hidden md:flex items-center gap-4 ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-1 text-sm font-medium">
                Companies
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {COMPANIES.map((company) => (
                <DropdownMenuItem key={company.id} asChild>
                  <Link href={`/companies/${company.id}`}>{company.name}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-1 text-sm font-medium">
                Business Sectors
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {SECTORS.map((sector) => (
                <DropdownMenuItem key={sector.id} asChild>
                  <Link href={`/sectors/${sector.id}`}>{sector.name}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-1 text-sm font-medium">
                More
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/jobs">Job Portal</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/contact">Contact Us</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/staff">Our Staff</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 md:hidden ml-auto">
          <ThemeToggle />

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 pt-6">
                <Link href="/" className="text-lg font-medium" onClick={() => setIsOpen(false)}>
                  Home
                </Link>

                <div className="flex flex-col gap-3">
                  <h3 className="text-lg font-medium">Page Sections</h3>
                  <div className="grid gap-2 pl-4">
                    {NAVIGATION.main.slice(1).map((item) => (
                      <a key={item.name} href={item.href} className="text-sm" onClick={() => setIsOpen(false)}>
                        {item.name}
                      </a>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <h3 className="text-lg font-medium">Companies</h3>
                  <div className="grid gap-2 pl-4">
                    {COMPANIES.map((company) => (
                      <Link
                        key={company.id}
                        href={`/companies/${company.id}`}
                        className="text-sm"
                        onClick={() => setIsOpen(false)}
                      >
                        {company.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <h3 className="text-lg font-medium">Business Sectors</h3>
                  <div className="grid gap-2 pl-4">
                    {SECTORS.map((sector) => (
                      <Link
                        key={sector.id}
                        href={`/sectors/${sector.id}`}
                        className="text-sm"
                        onClick={() => setIsOpen(false)}
                      >
                        {sector.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <h3 className="text-lg font-medium">More</h3>
                  <div className="grid gap-2 pl-4">
                    <Link href="/jobs" className="text-sm" onClick={() => setIsOpen(false)}>
                      Job Portal
                    </Link>
                    <Link href="/contact" className="text-sm" onClick={() => setIsOpen(false)}>
                      Contact Us
                    </Link>
                    <Link href="/staff" className="text-sm" onClick={() => setIsOpen(false)}>
                      Our Staff
                    </Link>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
