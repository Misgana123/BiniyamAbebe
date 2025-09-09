// app/api/analytics/visitors/route.ts

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import VisitorLogModel from '@/models/VisitorLog';
import { handleApiError } from '../../utils';

export async function GET() {
  try {
    await dbConnect();

    // Get data for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Use MongoDB's Aggregation Pipeline to group visits by day
    const dailyVisits = await VisitorLogModel.aggregate([
      {
        $match: {
          timestamp: { $gte: thirtyDaysAgo }, // Filter for the last 30 days
        },
      },
      {
        $group: {
          _id: {
            // Group by year, month, and day
            $dateToString: { format: '%Y-%m-%d', date: '$timestamp' },
          },
          count: { $sum: 1 }, // Count the number of documents in each group
        },
      },
      {
        $sort: { _id: 1 }, // Sort by date ascending
      },
      {
        $project: {
          _id: 0, // Exclude the default _id field
          date: '$_id', // Rename _id to date
          visits: '$count', // Rename count to visits
        },
      },
    ]);

    return NextResponse.json({ success: true, data: dailyVisits });
  } catch (error) {
    return handleApiError(error, 'Failed to fetch visitor analytics');
  }
}