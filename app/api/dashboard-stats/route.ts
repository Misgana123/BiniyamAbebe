// app/api/dashboard-stats/route.ts

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import CompanyModel from '@/models/Company';
import JobApplicationModel from '@/models/JobApplication';
import ContactMessageModel from '@/models/ContactMessage';
import ProductModel from '@/models/Product';
import { handleApiError } from '../utils';

export async function GET() {
  try {
    await dbConnect();

    // Run all count and find queries in parallel for maximum efficiency
    const [
      companyCount,
      productCount,
      newApplicationsCount,
      unreadMessagesCount,
      recentApplications,
      recentMessages
    ] = await Promise.all([
      CompanyModel.countDocuments(),
      ProductModel.countDocuments(),
      JobApplicationModel.countDocuments({ status: 'New' }),
      ContactMessageModel.countDocuments({ status: 'Unread' }),
      JobApplicationModel.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      ContactMessageModel.find({ status: 'Unread' }).sort({ createdAt: -1 }).limit(5).lean()
    ]);

    // Structure the data for the frontend
    const dashboardData = {
      stats: [
        { label: "Total Companies", value: companyCount },
        { label: "Total Products", value: productCount },
        { label: "New Applications", value: newApplicationsCount },
        { label: "Unread Messages", value: unreadMessagesCount },
      ],
      recentApplications,
      recentMessages,
    };

    return NextResponse.json({ success: true, data: dashboardData });

  } catch (error) {
    return handleApiError(error, "Failed to fetch dashboard statistics");
  }
}