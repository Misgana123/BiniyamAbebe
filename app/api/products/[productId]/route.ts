import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import ProductModel from '@/models/Product';
import { handleApiError } from '../../utils'; // Adjust path

interface Params {
  params: { productId: string };
}

export async function GET(request: Request, { params }: { params: { productId: string } }) {
  const { productId } = params;
  try {
    await dbConnect();
    const product = await ProductModel.findOne({ productId: productId });
    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return handleApiError(error, `Failed to fetch product ${productId}`);
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { productId } = params;
  try {
    await dbConnect();
    const body = await request.json();
    // TODO: Add Zod validation for body
    const updatedProduct = await ProductModel.findOneAndUpdate({ productId: productId }, body, { new: true, runValidators: true });
    if (!updatedProduct) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedProduct });
  } catch (error) {
    return handleApiError(error, `Failed to update product ${productId}`);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { productId } = params;
  try {
    await dbConnect();
    const deletedProduct = await ProductModel.findOneAndDelete({ productId: productId });
    if (!deletedProduct) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete product ${productId}`);
  }
}