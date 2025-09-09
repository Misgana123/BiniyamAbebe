// app/companies/[companyId]/page.tsx

import CompanyPageContent from "@/components/company-page"; 
import dbConnect from "@/lib/dbConnect";
import CompanyModel from "@/models/Company";
import ProductModel from "@/models/Product";
import { notFound } from "next/navigation";
import type { Metadata } from 'next';

export const dynamicParams = true;

export async function generateStaticParams() {
  console.log("--- Running generateStaticParams ---"); // <-- ADD THIS
  await dbConnect();

  const companies = await CompanyModel.find({}).select('companyId').lean();
  
  // --- ADD THESE LOGS ---
  console.log("Companies found in DB for params:", companies);
  
  const params = companies.map((company) => ({
    companyId: company.companyId,
  }));

  console.log("Final params being returned:", params);
  // --- END LOGS ---

  return params;
}

// This function generates the page title and description dynamically.
export async function generateMetadata({ params }: { params: { companyId: string } }): Promise<Metadata> {
  await dbConnect();
  const company = await CompanyModel.findOne({ companyId: params.companyId }).lean();
  if (!company) {
    return { title: "Company Not Found" };
  }
  return {
    title: `${company.name} | Our Companies`,
    description: company.shortDescription,
  };
}

// This is the main server component for the page.
export default async function CompanyPage({ params }: { params: { companyId: string } }) {
  try {
    await dbConnect();

    // Fetch the company and its products from the database.
    const [companyFromDB, productsForCompany] = await Promise.all([
      CompanyModel.findOne({ companyId: params.companyId }).lean(),
      ProductModel.find({ companyId: params.companyId }).lean()
    ]);

    // If no company is found, show the 404 page.
    if (!companyFromDB) {
      notFound();
    }

    // Pass the fetched data as props to the client component for rendering.
    // We stringify and parse to ensure only plain data is passed.
    return (
      <CompanyPageContent 
        company={JSON.parse(JSON.stringify(companyFromDB))} 
        products={JSON.parse(JSON.stringify(productsForCompany))} 
      />
    );

  } catch (error) {
    console.error(`Failed to fetch data for ${params.companyId}:`, error);
    notFound();
  }
}



