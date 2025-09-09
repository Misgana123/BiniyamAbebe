// app/client-layout.tsx
"use client";

import type React from "react";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { useEffect } from "react";
import { usePathname } from "next/navigation"; // Keep this import
import { Toaster } from "@/components/ui/toaster";
import AuthProvider from "./AuthProvider";

// Client component for scroll restoration
function ScrollToTop() {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  // --- ADD THIS LOGIC ---
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith("/admin");
  // --- END LOGIC ---

  return (
    <ThemeProvider attribute="class" defaultTheme="company" enableSystem themes={["light", "dark", "company"]}>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          {/* --- CONDITIONAL RENDERING --- */}
          {/* Only show the Header if it's NOT an admin page */}
          {isAdminPage ? null : <Header />}

          <main className="flex-1">
            {children}
            <ScrollToTop />
          </main>

          {/* Only show the Footer if it's NOT an admin page */}
          {isAdminPage ? null : <Footer />}
          {/* --- END CONDITIONAL RENDERING --- */}
        </div>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}