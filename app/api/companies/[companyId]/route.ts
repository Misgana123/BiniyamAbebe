import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import CompanyModel from '@/models/Company';
import { handleApiError } from '../../utils';

// The context interface now only needs `params`
interface Context {
  params: { companyId: string };
}

export async function GET(request: Request, { params }: { params: { companyId: string } }) {
  const { companyId } = params;
  try {
    await dbConnect();
    // Find by your custom companyId field, not MongoDB _id
    const company = await CompanyModel.findOne({ companyId: companyId });
    if (!company) {
      return NextResponse.json({ success: false, error: "Company not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: company });
  } catch (error) {
    return handleApiError(error, `Failed to fetch company ${companyId}`);
  }
}

export async function PUT(request: Request, context: Context) {
  const { companyId } = context.params;
  try {
    await dbConnect();
    const body = await request.json();
    // Add Zod validation for body here
    const updatedCompany = await CompanyModel.findOneAndUpdate({ companyId: companyId }, body, { new: true, runValidators: true });
    if (!updatedCompany) {
      return NextResponse.json({ success: false, error: "Company not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedCompany });
  } catch (error) {
    return handleApiError(error, `Failed to update company ${companyId}`);
  }
}

export async function DELETE(request: Request, context: Context) {
  const { companyId } = context.params;
  try {
    await dbConnect();
    const deletedCompany = await CompanyModel.findOneAndDelete({ companyId: companyId });
    if (!deletedCompany) {
      return NextResponse.json({ success: false, error: "Company not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Company deleted successfully" });
  } catch (error) {
    return handleApiError(error, `Failed to delete company ${companyId}`);
  }
}