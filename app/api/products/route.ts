import { NextRequest, NextResponse } from 'next/server'; // Import NextRequest
import dbConnect from '@/lib/dbConnect';
import ProductModel from '@/models/Product';
import { handleApiError } from '../utils'; // Adjust path if utils.ts is elsewhere

export async function GET(request: NextRequest) { // Use NextRequest to access URL
  try {
    await dbConnect();

    const { searchParams } = request.nextUrl;
    const companyId = searchParams.get('companyId');
    const sectorId = searchParams.get('relatedSectorId'); // Match the model's field name

    // Build a dynamic filter object
    const filter: any = {};
    if (companyId) {
      filter.companyId = companyId; // <-- THIS IS NOW ACTIVE
    }
    if (sectorId) {
      filter.relatedSectorId = sectorId;
    }

    const products = await ProductModel.find(filter); // Use the filter object here
    
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    return handleApiError(error, "Failed to fetch products");
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    const newProduct = await ProductModel.create(body);
    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create product");
  }
}