// scripts/seed.ts
import mongoose from 'mongoose';
import dotenv from 'dotenv';
require('dotenv').config();
dotenv.config({ path: '.env.local' });

import CompanyModel from '../models/Company';
import SectorModel from '../models/Sector';
import ProductModel from '../models/Product';
import BlogPostModel from '../models/BlogPost';
import JobModel from '../models/Job';
import StaffMemberModel from '../models/StaffMember';
import AdminUserModel from '../models/AdminUser';
import GalleryItemModel from '../models/GalleryItem';
import SiteContentModel from '../models/SiteContent';
import ContactMessageModel from '../models/ContactMessage';
import HeroSlideModel from '../models/HeroSlide';

import {
  COMPANIES,
  SECTORS,
  PRODUCTS,
  BLOG_POSTS,
  JOBS,
  STAFF,
  USERS,
  GALLERY_ITEMS,
  SITE_CONTENT_DATA,
  SITE_CONTENT_CONTACT,
} from '../lib/constants';

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in .env.local. Please add it.');
  process.exit(1);
}
// PASTE THIS DATA at the top with other constants
const HERO_SLIDES = [
  { id: 1, slideId: "global-import", order: 1, title: "Global Import Solutions", description: "Bringing the world's finest products to your doorstep", image: "/images/hero-slide-1.jpg", cta: "Explore Import Services", link: "/sectors/import" },
  { id: 2, slideId: "export-excellence", order: 2, title: "Export Excellence", description: "Delivering local quality to global markets", image: "/images/hero-slide-2.jpg", cta: "Discover Export Services", link: "/sectors/export" },
  { id: 3, slideId: "manufacturing-innovation", order: 3, title: "Manufacturing Innovation", description: "Creating tomorrow's products with today's technology", image: "/images/hero-slide-3.jpg", cta: "View Manufacturing", link: "/sectors/manufacturing" },
  { id: 4, slideId: "agricultural-excellence", order: 4, title: "Agricultural Excellence", description: "Sustainable farming for a better future", image: "/images/hero-slide-4.jpg", cta: "Learn About Agriculture", link: "/sectors/agriculture" },
];

async function seedDatabase() {
  let seededAdminUserDocs: any[] = [];
  let seededSectorDocs: any[] = [];
  let seededCompanyDocs: any[] = []; // To store company data including their IDs

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB for seeding.');

    console.log('\nClearing existing data...');
    await CompanyModel.deleteMany({});
    console.log('  Cleared Companies data.');
    await SectorModel.deleteMany({});
    console.log('  Cleared Sectors data.');
    await ProductModel.deleteMany({});
    console.log('  Cleared Products data.');
    await BlogPostModel.deleteMany({});
    console.log('  Cleared BlogPosts data.');
    await JobModel.deleteMany({});
    console.log('  Cleared Jobs data.');
    await StaffMemberModel.deleteMany({});
    console.log('  Cleared StaffMembers data.');
    await AdminUserModel.deleteMany({});
    console.log('  Cleared AdminUsers data.');
    await GalleryItemModel.deleteMany({});
    console.log('  Cleared Gallery data.');
    await SiteContentModel.deleteMany({});
    console.log('  Cleared SiteContent data.');
    await ContactMessageModel.deleteMany({});
    console.log('  Cleared Contact Messages.');
    await HeroSlideModel.deleteMany({});
    console.log('  Cleared Hero Slides data.');


    console.log('\nStarting data seeding process...');

    // --- Seed Companies (Needed by Jobs) ---
    if (COMPANIES && COMPANIES.length > 0) {
      const companiesToSeed = COMPANIES.map(c => {
        // Remove the React component, which cannot be stored in the DB.
        const { displayLogo, ...restOfCompany } = c;

        // Since all field names in the constant now match the schema (including `sectorIds`),
        // we can just spread the rest of the properties directly.
        return {
          ...restOfCompany,
          companyId: c.id, 
          slug: c.slug || c.id,
          logoIdentifier: "", 
        };
      });

      await CompanyModel.insertMany(companiesToSeed);
      console.log(`  Seeded ${companiesToSeed.length} Companies.`);
      seededCompanyDocs = await CompanyModel.find().lean();
    } else {
      console.log('  No Companies to seed.');
    }

    // --- Seed Sectors ---
    const validSectorIdsFromConstants = SECTORS.map(s => s.id);
    if (SECTORS && SECTORS.length > 0) {
      const sectorsToSeed = SECTORS.map(s => {
        const { icon, ...restOfSector } = s;
        return {
          ...restOfSector,
          sectorId: s.id,
          iconName: s.icon,
        };
      });
      await SectorModel.insertMany(sectorsToSeed);
      console.log(`  Seeded ${sectorsToSeed.length} Sectors.`);
      seededSectorDocs = await SectorModel.find().lean();
    } else {
      console.log('  No Sectors to seed.');
    }

    // --- Seed AdminUsers ---
    if (USERS && USERS.length > 0) {
      const adminUsersToSeed = USERS.map(au => ({
        userId: au.id.toString(),
        name: au.name,
        username: au.email,
        email: au.email,
        role: au.role,
        status: au.status,
        avatar: au.avatar,
        lastLogin: au.lastLogin ? new Date(au.lastLogin) : null,
        password: "adminPassword123",
      }));
      await AdminUserModel.insertMany(adminUsersToSeed);
      console.log(`  Seeded ${adminUsersToSeed.length} Admin Users. \x1b[33mWARNING: Ensure passwords are properly hashed by your AdminUserModel's pre-save hook!\x1b[0m`);
      seededAdminUserDocs = await AdminUserModel.find().lean();
    } else {
      console.log('  No Admin Users to seed.');
    }

    // --- Seed Products ---
    if (PRODUCTS && PRODUCTS.length > 0) {
      const productsToSeed = PRODUCTS.map(p => {
        const parts = p.categorySector.split(" / ").map(s => s.trim());
        const primaryCategoryName = parts[0];
        const secondaryNameCandidate = parts[1];
        let derivedRelatedSectorId = null;

        if (secondaryNameCandidate) {
          const secondaryId = secondaryNameCandidate.toLowerCase();
          if (validSectorIdsFromConstants.includes(secondaryId)) {
            derivedRelatedSectorId = secondaryId;
          }
        }
        if (!derivedRelatedSectorId) {
          const primaryId = primaryCategoryName.toLowerCase();
          if (validSectorIdsFromConstants.includes(primaryId)) {
            derivedRelatedSectorId = primaryId;
          }
        }
        if (!derivedRelatedSectorId) {
          console.warn(`WARN: Product "${p.name}": Could not determine relatedSectorId from "${p.categorySector}". It will be null.`);
        }
        return {
          ...p,
          productId: p.id.toString(),
          primaryCategory: primaryCategoryName,
          relatedSectorId: derivedRelatedSectorId,
        };
      }).filter(p => p.relatedSectorId !== null);

      if (productsToSeed.length !== PRODUCTS.length) {
        console.warn("WARN: Some products were filtered out because relatedSectorId could not be determined.");
      }
      if (productsToSeed.length > 0) {
        await ProductModel.insertMany(productsToSeed);
        console.log(`  Seeded ${productsToSeed.length} Products.`);
      } else {
        console.log('  No Products to seed after processing.');
      }
    } else {
      console.log('  No Products to seed.');
    }

    // --- Seed BlogPosts ---
    if (BLOG_POSTS && BLOG_POSTS.length > 0) {
      if (seededAdminUserDocs.length === 0) {
        throw new Error("CRITICAL: No admin users were seeded or found. Cannot determine authorId for blog posts.");
      }
      if (seededSectorDocs.length === 0) {
        throw new Error("CRITICAL: No sectors were seeded or found. Cannot determine categoryId for blog posts.");
      }
      const defaultAuthor = seededAdminUserDocs[0];
      const blogPostsToSeed = BLOG_POSTS.map(bp => {
        const { author, category, id, ...restOfBp } = bp;
        let finalAuthorId = defaultAuthor._id;
        let finalCategoryId = null;
        const categoryLower = category.toLowerCase();
        let targetSectorNameForLookup = categoryLower;
        if (categoryLower === "trade") {
          targetSectorNameForLookup = "export";
        }
        const matchedSector = seededSectorDocs.find(
          sDoc => sDoc.sectorId === targetSectorNameForLookup || sDoc.name.toLowerCase() === targetSectorNameForLookup
        );
        if (matchedSector) {
          finalCategoryId = matchedSector._id;
        } else {
          console.warn(`WARN: Blog Post "${bp.title}": Could not find sector for category "${category}" (tried mapping to "${targetSectorNameForLookup}"). categoryId will be null.`);
        }
        return {
          ...restOfBp,
          postId: id.toString(),
          date: new Date(restOfBp.date), // Ensure date is still converted
          authorId: finalAuthorId,
          categoryId: finalCategoryId,
        };
      }).filter(bp => bp.authorId && bp.categoryId);

      if (blogPostsToSeed.length !== BLOG_POSTS.length) {
        console.warn("WARN: Some blog posts were filtered out because authorId or categoryId could not be resolved (was null).");
      }
      if (blogPostsToSeed.length > 0) {
        await BlogPostModel.insertMany(blogPostsToSeed);
        console.log(`  Seeded ${blogPostsToSeed.length} Blog Posts.`);
      } else {
        console.log('  No Blog Posts to seed after processing.');
      }
    } else {
      console.log('  No Blog Posts to seed.');
    }

    // --- Seed Jobs ---
    if (JOBS && JOBS.length > 0) {
      if (seededCompanyDocs.length === 0) {
        throw new Error("CRITICAL: No companies were seeded or found. Cannot determine companyId for jobs.");
      }

      const jobsToSeed = JOBS.map(j => {
        const { company, id, ...restOfJob } = j; // Exclude original string `company` and numeric `id`

        const matchedCompany = seededCompanyDocs.find(cDoc => cDoc.name === company);
        let finalCompanyId = null;

        if (matchedCompany) {
          // Assuming JobModel.companyId refers to CompanyModel.companyId (the slug)
          finalCompanyId = matchedCompany.companyId;
          // If JobModel.companyId is an ObjectId ref to CompanyModel._id, use:
          // finalCompanyId = matchedCompany._id;
        } else {
          console.warn(`WARN: Job "${j.title}": Could not find company with name "${company}". companyId will be null.`);
        }

        return {
          ...restOfJob,
          jobId: id.toString(),
          postDate: new Date(j.postDate),
          deadline: new Date(j.deadline),
          companyId: finalCompanyId, // Assign the resolved company ID
        };
      }).filter(j => j.companyId !== null); // Filter out jobs where companyId couldn't be found

      if (jobsToSeed.length !== JOBS.length) {
        console.warn("WARN: Some jobs were filtered out because companyId could not be resolved (was null).");
      }

      if (jobsToSeed.length > 0) {
        await JobModel.insertMany(jobsToSeed);
        console.log(`  Seeded ${jobsToSeed.length} Jobs.`);
      } else {
        console.log('  No Jobs to seed after processing.');
      }
    } else {
      console.log('  No Jobs to seed.');
    }

    // --- Seed StaffMembers ---
    if (STAFF && STAFF.length > 0) {
      const staffMembersToSeed = STAFF.map(sm => ({
        ...sm,
        staffId: sm.id.toString(),
      }));
      await StaffMemberModel.insertMany(staffMembersToSeed);
      console.log(`  Seeded ${staffMembersToSeed.length} Staff Members.`);
    } else {
      console.log('  No Staff Members to seed.');
    }

    if (GALLERY_ITEMS && GALLERY_ITEMS.length > 0) {
      const galleryItemsToSeed = GALLERY_ITEMS.map(item => ({
        ...item,
        galleryItemId: item.id.toString(), // Map id to galleryItemId
      }));
      await GalleryItemModel.insertMany(galleryItemsToSeed);
      console.log(`  Seeded ${galleryItemsToSeed.length} Gallery Items.`);
    } else {
      console.log('  No Gallery Items to seed.');
    }

    if (SITE_CONTENT_DATA && SITE_CONTENT_DATA.length > 0) {
      await SiteContentModel.insertMany(SITE_CONTENT_DATA);
      console.log(`  Seeded ${SITE_CONTENT_DATA.length} documents for Site Content.`);
    } else {
      console.log('  No Site Content to seed.');
    }

    if (SITE_CONTENT_CONTACT) {
      await SiteContentModel.updateOne(
        { key: SITE_CONTENT_CONTACT.key },
        { $set: SITE_CONTENT_CONTACT },
        { upsert: true }
      );
      console.log(`  Seeded/Updated 1 document for Contact Information.`);
    } else {
      console.log('  No Contact Information to seed.');
    }

    if (HERO_SLIDES && HERO_SLIDES.length > 0) {
      await HeroSlideModel.insertMany(HERO_SLIDES);
      console.log(`  Seeded ${HERO_SLIDES.length} Hero Slides.`);
    } else {
      console.log('  No Hero Slides to seed.');
    }

    
    console.log('\nDatabase seeded successfully!');

  } catch (error) {
    console.error('\nError seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seedDatabase();