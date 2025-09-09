// app/admin/dashboard/layout.tsx
"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react"; // <-- Import signOut
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Building2, LogOut, Menu, ExternalLink } from "lucide-react";
import { ADMIN_CONFIG, NAVIGATION, ICON_MAP } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Using the ICON_MAP from your constants file for consistency
  const getIcon = (iconName: string) => {
    const Icon = ICON_MAP[iconName];
    return Icon ? <Icon className="h-5 w-5" /> : <Building2 className="h-5 w-5" />;
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* 
        THEME FIX #1: Replaced `bg-white` with `bg-background` to make the header theme-aware.
      */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        {/* Mobile Menu Sheet */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <div className="flex h-16 items-center border-b px-6">
              <Link href="/admin/dashboard" className="flex items-center gap-2 font-semibold">
                <Building2 className="h-6 w-6" />
                <span>{ADMIN_CONFIG.siteName}</span>
              </Link>
            </div>
            <ScrollArea className="h-[calc(100vh-64px)] pb-10">
              <div className="px-2 py-4">
                <nav className="grid gap-1">
                  {NAVIGATION.admin.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                        pathname === item.href
                          ? "bg-muted text-primary" // <-- THEME FIX #2: Semantic colors
                          : "text-muted-foreground"
                      )}
                      onClick={() => setOpen(false)}
                    >
                      {getIcon(item.icon)}
                      {item.title}
                    </Link>
                  ))}
                  {/* LOGOUT FIX #1: Mobile logout button */}
                  <button
                    onClick={() => {
                      setOpen(false);
                      signOut({ callbackUrl: '/admin/login' });
                    }}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout
                  </button>
                </nav>
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
        
        {/* Desktop Header Content */}
        <div className="flex items-center gap-2">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-semibold">
            <Building2 className="h-6 w-6" />
            <span className="hidden md:inline-block">{ADMIN_CONFIG.siteName}</span>
          </Link>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <Button variant="ghost" asChild>
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground">
              <ExternalLink className="mr-2 h-4 w-4" /> View Website
            </a>
          </Button>
          <ThemeToggle />
          {/* LOGOUT FIX #2: Desktop logout button */}
          <Button variant="ghost" onClick={() => signOut({ callbackUrl: '/admin/login' })} className="text-muted-foreground">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>
      
      <div className="flex flex-1">
        {/* 
          THEME FIX #3: Replaced `bg-white` with `bg-background` to make the sidebar theme-aware.
        */}
        <aside className="hidden w-64 border-r bg-background md:block">
          <ScrollArea className="h-[calc(100vh-64px)]">
            <div className="px-2 py-4">
              <nav className="grid gap-1">
                {NAVIGATION.admin.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                      pathname === item.href
                        ? "bg-muted text-primary" // <-- THEME FIX #4: Semantic colors
                        : "text-muted-foreground"
                    )}
                  >
                    {getIcon(item.icon)}
                    {item.title}
                  </Link>
                ))}
              </nav>
            </div>
          </ScrollArea>
        </aside>
        <main className="flex-1 overflow-auto p-4 md:p-8">
            {children}
        </main>
      </div>
    </div>
  );
}