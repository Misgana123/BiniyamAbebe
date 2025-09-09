// components/blog-section.tsx
"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"

// --- NEW IMPORTS ---
import DOMPurify from 'dompurify';

interface BlogPost {
  _id: string;
  postId: string;
  title: string;
  date: string;
  image?: string;
  snippet: string;
  content: string; // This will contain HTML
}

interface BlogApiResponse {
  success: boolean;
  data?: BlogPost[];
  error?: string;
  message?: string;
}

export default function BlogSection() {
  const [allBlogPosts, setAllBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(0);
  const postsPerPage = 3;

  useEffect(() => {
    async function fetchBlogData() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/blog');
        const result: BlogApiResponse = await res.json();

        if (!res.ok || !result.success) {
          throw new Error(result.message || `Failed to fetch blog posts: ${res.statusText}`);
        }
        setAllBlogPosts(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unknown error occurred");
        console.error("Error fetching blog posts:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogData();
  }, []);

  const totalPages = Math.ceil(allBlogPosts.length / postsPerPage);
  const visiblePosts = allBlogPosts.slice(currentPage * postsPerPage, (currentPage + 1) * postsPerPage);

  const nextPage = () => {
    setCurrentPage((prev) => (prev >= totalPages - 1 ? 0 : prev + 1));
  };

  const prevPage = () => {
    setCurrentPage((prev) => (prev <= 0 ? Math.max(0, totalPages - 1) : prev - 1));
  };

  const formatDate = (dateString: string | Date) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return String(dateString);
    }
  };

  if (loading) {
    return (
      <section className="container px-4 md:px-6 py-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Blog Posts...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container px-4 md:px-6 py-8 text-center">
        <p className="text-destructive">Error loading blog posts: {error}</p>
      </section>
    );
  }

  if (!allBlogPosts.length) {
    return (
      <section className="container px-4 md:px-6 py-8" id="blog">
        <div className="flex flex-col items-center text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Blog</h2>
          <p className="mt-4 text-muted-foreground">No blog posts available at the moment.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="container px-4 md:px-6 py-8" id="blog">
      <div className="flex flex-col items-center text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Blog</h2>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed max-w-[700px]">
          Stay updated with the latest industry insights, company news, and expert opinions
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visiblePosts.map((post) => (
          <Card key={post._id} className="flex flex-col">
            <div className="aspect-video relative">
              <Image
                src={post.image || "/placeholder.svg"}
                alt={post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
            <CardHeader>
              <CardTitle>{post.title}</CardTitle>
              <CardDescription>{formatDate(post.date)}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="line-clamp-3 text-sm text-muted-foreground">{post.snippet}</p>
            </CardContent>
            <CardFooter>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Read More</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{post.title}</DialogTitle>
                    <DialogDescription>{formatDate(post.date)}</DialogDescription>
                  </DialogHeader>
                  {post.image && (
                    <div className="aspect-video relative mb-4">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        className="object-cover rounded-md"
                        sizes="(max-width: 800px) 100vw, 800px"
                      />
                    </div>
                  )}

                  {/* --- START: THE FIX --- */}
                  {/* 
                    This `div` uses the `dangerouslySetInnerHTML` prop to render the HTML.
                    We first clean the HTML string with DOMPurify to prevent XSS attacks.
                    The `prose` classes from Tailwind Typography will style the rendered HTML.
                  */}
                  <div
                    className="prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }}
                  />
                  {/* --- END: THE FIX --- */}
                  
                </DialogContent>
              </Dialog>
            </CardFooter>
          </Card>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-8 gap-2">
          <Button variant="outline" size="icon" onClick={prevPage} className="rounded-full">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous page</span>
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, index) => (
              <Button
                key={index}
                variant={currentPage === index ? "default" : "outline"}
                size="icon"
                className="w-8 h-8"
                onClick={() => setCurrentPage(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
          <Button variant="outline" size="icon" onClick={nextPage} className="rounded-full">
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Next page</span>
          </Button>
        </div>
      )}
    </section>
  )
}