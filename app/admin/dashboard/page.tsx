// app/admin/dashboard/page.tsx

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import type { IJobApplication } from "@/models/JobApplication";
import type { IContactMessage } from "@/models/ContactMessage";

// Import the new chart component
import VisitorTrendChart from "./_components/VisitorTrendChart";

// Define the shape of all data we expect from our APIs
interface VisitorData {
  date: string;
  visits: number;
}

interface DashboardData {
  stats: { label: string; value: number }[];
  recentApplications: IJobApplication[];
  recentMessages: IContactMessage[];
  visitorData: VisitorData[];
}

// This function fetches all required data on the server.
async function getDashboardData(): Promise<DashboardData | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    // Fetch both datasets in parallel for better performance
    const [statsRes, visitorsRes] = await Promise.all([
      fetch(`${baseUrl}/api/dashboard-stats`, { cache: 'no-store' }),
      fetch(`${baseUrl}/api/analytics/visitors`, { cache: 'no-store' })
    ]);

    if (!statsRes.ok) throw new Error(`Failed to fetch dashboard stats: ${statsRes.statusText}`);
    if (!visitorsRes.ok) throw new Error(`Failed to fetch visitor data: ${visitorsRes.statusText}`);
    
    const statsResult = await statsRes.json();
    const visitorsResult = await visitorsRes.json();

    // Combine the data from both API calls into a single object
    return {
      ...statsResult.data,
      visitorData: visitorsResult.data,
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return null; // Return null on error
  }
}

// Convert the page component to an async function
export default async function DashboardPage() {
  const data = await getDashboardData();

  // Graceful error handling if the API call fails
  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>Could not load dashboard data. Please try again later.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stat Cards - uses live data */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {data.stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Visitor Trend Chart */}
      <div>
        <VisitorTrendChart data={data.visitorData} />
      </div>
      
      {/* Recent Applications & Messages */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Recent Applications Card */}
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Recent Applications</CardTitle>
              <CardDescription>The 5 most recent job applications.</CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/admin/dashboard/applications">View All <ArrowUpRight className="h-4 w-4" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentApplications.map((app) => (
                  <TableRow key={app._id.toString()}>
                    <TableCell>
                      <div className="font-medium">{`${app.firstName} ${app.lastName}`}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">{app.email}</div>
                    </TableCell>
                    <TableCell><Badge>{app.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
             {data.recentApplications.length === 0 && (
              <p className="text-center text-muted-foreground py-4">No recent applications.</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Messages Card */}
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Recent Unread Messages</CardTitle>
              <CardDescription>The 5 most recent unread contact messages.</CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/admin/dashboard/messages">View All <ArrowUpRight className="h-4 w-4" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-6">
            {data.recentMessages.map((msg) => (
              <div key={msg._id.toString()} className="flex items-center gap-4">
                <div className="grid gap-1">
                  <p className="text-sm font-medium leading-none">{msg.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{msg.subject}</p>
                </div>
                <div className="ml-auto text-xs text-muted-foreground">
                  {new Date(msg.createdAt!).toLocaleDateString()}
                </div>
              </div>
            ))}
             {data.recentMessages.length === 0 && (
              <p className="text-center text-muted-foreground py-4">No new messages.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}