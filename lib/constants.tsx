import React from 'react';
import { Slider } from "@/components/ui/slider"
import {
  Globe, TrendingUp, Award, Briefcase, Building, Building2, Users,
  ArrowDown, ArrowUp, Factory, Wheat, Truck, Package as PackageIcon,
  LayoutDashboard, FileText, ImageIcon, UserCheck, Settings, User, Mail as MailIcon, Info,
  UserPlus, PackagePlus, Sun, Moon, Palette // Added Sun, Moon, Palette if used elsewhere
  // Add any other Lucide icons you will reference by string key in ICON_MAP
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ReactNode } from "react";

// --- TYPE DEFINITIONS ---
interface IconProps extends LucideProps {
  // You can add any shared default props here if needed, e.g.,
  // className?: string;
  // size?: number;
}// --- ICON MAP ---
// This maps string names (that you might store in your database)
// to actual icon components with optional default props.

export const ICON_MAP: Record<string, (props: IconProps) => JSX.Element> = {
  LayoutDashboard: (props: IconProps) => <LayoutDashboard {...props} />,
  Building2: (props: IconProps) => <Building2 {...props} />,
  Globe: (props: IconProps) => <Globe {...props} />,
  Package: (props: IconProps) => <PackageIcon {...props} />,
  FileText: (props: IconProps) => <FileText {...props} />,
  ImageIcon: (props: IconProps) => <ImageIcon {...props} />,
  Briefcase: (props: IconProps) => <Briefcase {...props} />,
  UserCheck: (props: IconProps) => <UserCheck {...props} />,
  Users: (props: IconProps) => <Users {...props} />,
  Settings: (props: IconProps) => <Settings {...props} />,
  User: (props: IconProps) => <User {...props} />,
  Mail: (props: IconProps) => <MailIcon {...props} />,
  Info: (props: IconProps) => <Info {...props} />,
  UserPlus: (props: IconProps) => <UserPlus {...props} />,
  PackagePlus: (props: IconProps) => <PackagePlus {...props} />,
  ArrowDown: (props: IconProps) => <ArrowDown {...props} />,
  ArrowUp: (props: IconProps) => <ArrowUp {...props} />,
  Factory: (props: IconProps) => <Factory {...props} />,
  Wheat: (props: IconProps) => <Wheat {...props} />,
  Truck: (props: IconProps) => <Truck {...props} />,
  Building: (props: IconProps) => <Building {...props} />, // Added Building if needed for companies too
  TrendingUp: (props: IconProps) => <TrendingUp {...props} />,
  Award: (props: IconProps) => <Award {...props} />,
  Sun: (props: IconProps) => <Sun {...props} />,     // For ThemeToggle, if you centralize
  Moon: (props: IconProps) => <Moon {...props} />,    // For ThemeToggle
  Palette: (props: IconProps) => <Palette {...props} /> // For ThemeToggle
  // Add any other icons you plan to use dynamically by name.
  // For example, if you have a "construction" sector and want a specific icon:
  // HardHat: (props: IconProps) => <HardHat {...props} />, // Assuming HardHat is imported from lucide-react
};

export const PRODUCTS = [
  {
    id: 1,
    name: "Premium Coffee Beans",
    companyId: "yasbin-trading",
    categorySector: "Export / Agriculture",
    description: "Finest Ethiopian Yirgacheffe coffee beans.",
    image: "/images/coffee-export.jpg",
    details: "Premium Ethiopian Yirgacheffe coffee beans, known for their distinctive flavor and aroma.",
  },
  {
    id: 2,
    name: "Industrial Machinery",
    companyId: "biniyam-abebe",
    categorySector: "Import / Manufacturing",
    description: "High-quality industrial machinery from leading manufacturers.",
    image: "/images/industrial-machinery.jpg",
    details: "High-quality industrial machinery from leading manufacturers, ensuring efficiency and reliability.",
  },
  {
    id: 3,
    name: "Textile Manufacturing",
    companyId: "four-abiyan",
    categorySector: "Manufacturing / Textiles",
    description: "High-quality textiles and garments for international markets",
    image: "/images/textile-manufacturing.jpg",
    details:
      "High-quality textiles and garments for international markets, combining traditional craftsmanship with modern designs.",
  },
  {
    id: 4,
    name: "Electronics",
    companyId: "biniyam-abebe",
    categorySector: "Import / Electronics",
    description: "Latest consumer electronics from renowned international brands",
    image: "/images/electronics.jpg",
    details:
      "Latest consumer electronics from renowned international brands, offering competitive pricing and authentic products.",
  },
  {
    id: 5,
    name: "Logistics Warehouse",
    companyId: "four-abiyan",
    categorySector: "Transport / Logistics",
    description: "Secure storage facilities with inventory management",
    image: "/images/logistics-warehouse.jpg",
    details: "Secure storage facilities with inventory management, ensuring proper handling and storage of goods.",
  },
  {
    id: 6,
    name: "Agriculture",
    companyId: "yasbin-trading",
    categorySector: "Agriculture / Farming",
    description: "Sustainable agricultural operations and high-quality crop production",
    image: "/images/agriculture.jpg",
    details:
      "Sustainable agricultural operations and high-quality crop production, focusing on biodiversity and fair labor practices.",
  },
  {
    id: 7,
    name: "Transport",
    companyId: "four-abiyan",
    categorySector: "Transport / Logistics",
    description: "Vehicles and transportation equipment.",
    image: "/images/transport.jpg",
    details: "Vehicles and transportation equipment for freight and passenger transport services.",
  },
]
export const slides = [
  {
    id: 1,
    title: "Global Import Solutions",
    description: "Bringing the world's finest products to your doorstep",
    image: "/images/hero-slide-1.jpg",
    cta: "Explore Import Services",
    link: "/sectors/import",
  },
  {
    id: 2,
    title: "Export Excellence",
    description: "Delivering local quality to global markets",
    image: "/images/hero-slide-2.jpg",
    cta: "Discover Export Services",
    link: "/sectors/export",
  },
  {
    id: 3,
    title: "Manufacturing Innovation",
    description: "Creating tomorrow's products with today's technology",
    image: "/images/hero-slide-3.jpg",
    cta: "View Manufacturing",
    link: "/sectors/manufacturing",
  },
  {
    id: 4,
    title: "Agricultural Excellence",
    description: "Sustainable farming for a better future",
    image: "/images/hero-slide-4.jpg",
    cta: "Learn About Agriculture",
    link: "/sectors/agriculture",
  },
]
export const USERS = [
  {
    id: 1,
    name: "John Smith",
    email: "john.smith@example.com",
    role: "Admin",
    status: "Active",
    lastLogin: "2023-05-01T12:00:00Z",
    avatar: "/images/executive-1.jpg",
  },
  {
    id: 2,
    name: "Emily Johnson",
    email: "emily.johnson@example.com",
    role: "Editor",
    status: "Active",
    lastLogin: "2023-04-28T15:30:00Z",
    avatar: "/images/manager-1.jpg",
  },
  {
    id: 3,
    name: "David Lee",
    email: "david.lee@example.com",
    role: "Viewer",
    status: "Inactive",
    lastLogin: "2023-04-20T08:45:00Z",
    avatar: "/images/department-1.jpg",
  },
]

export const COMPANY = {
  name: "Import-Export Business Group",
}

export const NAVIGATION = {
  main: [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/#about-us" },
    { name: "Products", href: "/#products-services" },
    { name: "Blog", href: "/#blog" },
    { name: "Gallery", href: "/#gallery-videos" },
    { name: "Contact", href: "/#contact" },
  ],
  admin: [
    { title: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard" },
    { title: "Hero Slider", href: "/admin/dashboard/hero-slider", icon: "ImageIcon" },
    { title: "Companies", href: "/admin/dashboard/companies", icon: "Building2" },
    { title: "Sectors", href: "/admin/dashboard/sectors", icon: "Globe" },
    { title: "Products", href: "/admin/dashboard/products", icon: "Package" },
    { title: "Blog", href: "/admin/dashboard/blog", icon: "FileText" },
    { title: "Gallery", href: "/admin/dashboard/gallery", icon: "ImageIcon" },
    { title: "Jobs", href: "/admin/dashboard/jobs", icon: "Briefcase" },
    { title: "Applications", href: "/admin/dashboard/applications", icon: "UserCheck" },
    { title: "Staff", href: "/admin/dashboard/staff", icon: "Users" },
    { title: "Users", href: "/admin/dashboard/users", icon: "User" },
    { title: "Messages", href: "/admin/dashboard/messages", icon: "Mail" },
    { title: "About", href: "/admin/dashboard/about", icon: "Info" },
    { title: "Settings", href: "/admin/dashboard/settings", icon: "Settings" },
  ],
}

// lib/constants.tsx

// lib/constants.tsx

export const COMPANIES = [
  {
    id: "biniyam-abebe",
    name: "Biniyam Abebe Import and Export",
    slug: "biniyam-abebe",
    shortDescription: "Pioneering import and export solutions since 2005.",
    fullDescription: `Biniyam Abebe Import and Export was established in 2005 as the flagship company of our business group. Specializing in international trade, the company has built strong relationships with partners across Africa, Europe, Asia, and the Middle East. With a focus on quality and reliability, Biniyam Abebe Import and Export has become a trusted name in the industry.`,
    // CORRECTED: This field MUST be named `sectorIds` to match the database schema.
    sectorIds: ["import", "export"],
    founded: 2005,
    headquarters: "Addis Ababa, Ethiopia",
    employees: "150+",
    leadership: {
      name: "Samuel Negash",
      title: "Managing Director",
      bio: "Samuel Negash leads the operations of Biniyam Abebe Import and Export, focusing on international trade relationships and market expansion.",
    },
    stats: [
      { label: "Founded", value: "2005" },
      { label: "Employees", value: "150+" },
      { label: "Sectors", value: "2" },
      { label: "Countries", value: "15+" },
    ],
    achievements: [
      { year: "2018", title: "Excellence in Trade", description: "Awarded by the Ethiopian Chamber of Commerce for outstanding performance." },
      { year: "2021", title: "Digital Transformation Leader", description: "Recognized for pioneering digital solutions in the import-export sector." },
    ],
    clients: [
      { name: "Global Trade Inc.", logo: "/images/clients/client-1.png" },
      { name: "Ethio Logistics", logo: "/images/clients/client-2.png" },
    ],
    displayLogo: <Building className="h-6 w-6" />,
    buttonThemeColor: "bg-blue-500",
  },
  {
    id: "yasbin-trading",
    name: "Yasbin Trading PLC",
    slug: "yasbin-trading",
    shortDescription: "Specialized in agricultural commodities and consumer goods.",
    fullDescription: `Yasbin Trading PLC was founded in 2010 as a specialized trading company focusing on agricultural commodities and consumer goods. The company has developed expertise in sourcing high-quality agricultural products from local farmers and distributing them to international markets.`,
    // CORRECTED: This field MUST be named `sectorIds`.
    sectorIds: ["agriculture", "import"],
    founded: 2010,
    headquarters: "Addis Ababa, Ethiopia",
    employees: "120+",
    leadership: {
      name: "Hanna Mekonnen",
      title: "Managing Director",
      bio: "Hanna Mekonnen oversees Yasbin Trading PLC, specializing in agricultural commodities and consumer goods trading.",
    },
    stats: [
      { label: "Founded", value: "2010" },
      { label: "Employees", value: "120+" },
      { label: "Sectors", value: "2" },
      { label: "Fair Trade Partners", value: "50+" },
    ],
    achievements: [
      { year: "2019", title: "Top Agricultural Exporter", description: "Awarded for the highest volume of quality coffee and oilseed exports." },
      { year: "2022", title: "Sustainable Farming Award", description: "Recognized for commitment to sustainable and fair trade practices." },
    ],
    clients: [
      { name: "AgriCorp Global", logo: "/images/clients/client-3.png" },
      { name: "Fresh Produce Co.", logo: "/images/clients/client-4.png" },
    ],
    displayLogo: <Building2 className="h-6 w-6" />,
    buttonThemeColor: "bg-green-500",
  },
  {
    id: "four-abiyan",
    name: "Four Abiyan Trading PLC",
    slug: "four-abiyan",
    shortDescription: "Focused on manufacturing, transport, and logistics solutions.",
    fullDescription: `Four Abiyan Trading PLC was established in 2015 to expand the group's operations into manufacturing, transport, and logistics. The company has invested in modern manufacturing facilities, a fleet of transport vehicles, and state-of-the-art logistics infrastructure.`,
    // CORRECTED: This field MUST be named `sectorIds`.
    sectorIds: ["manufacturing", "transport", "logistics"],
    founded: 2015,
    headquarters: "Addis Ababa, Ethiopia",
    employees: "200+",
    leadership: {
      name: "Dawit Haile",
      title: "Managing Director",
      bio: "Dawit Haile manages Four Abiyan Trading PLC, focusing on manufacturing, transport, and logistics operations.",
    },
    stats: [
      { label: "Founded", value: "2015" },
      { label: "Employees", value: "200+" },
      { label: "Sectors", value: "3" },
      { label: "Logistics Fleet", value: "50+ Vehicles" },
    ],
    achievements: [
      { year: "2020", title: "Logistics Innovator of the Year", description: "Recognized for implementing a state-of-the-art supply chain management system." },
      { year: "2023", title: "Manufacturing Excellence", description: "Awarded for quality and efficiency in processed food manufacturing." },
    ],
    clients: [
      { name: "Mega Warehousing", logo: "/images/clients/client-5.png" },
      { name: "Speedy Transport", logo: "/images/clients/client-6.png" },
    ],
    displayLogo: <Users className="h-6 w-6" />,
    buttonThemeColor: "bg-amber-500",
  },
];

export const SECTORS = [
  {
    id: "import",
    name: "Import",
    description: "Importing goods from international markets to meet local demand.",
    icon: "ArrowDown",
    color: "from-blue-500/20 to-blue-500/5",
    stats: [
      { label: "Import Volume", value: "1500+" },
      { label: "Partner Companies", value: "75+" },
    ],
  },
  {
    id: "export",
    name: "Export",
    description: "Exporting local products to international markets.",
    icon: "ArrowUp",
    color: "from-green-500/20 to-green-500/5",
    stats: [
      { label: "Export Volume", value: "1200+" },
      { label: "Partner Companies", value: "60+" },
    ],
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    description: "Manufacturing products for local and international markets.",
    icon: "Factory",
    color: "from-amber-500/20 to-amber-500/5",
    stats: [
      { label: "Manufacturing Capacity", value: "800+" },
      { label: "Product Types", value: "45+" },
    ],
  },
  {
    id: "agriculture",
    name: "Agriculture",
    description: "Producing agricultural products for local and international markets.",
    icon: "Wheat",
    color: "from-lime-500/20 to-lime-500/5",
    stats: [
      { label: "Production Volume", value: "2000+" },
      { label: "Farming Locations", value: "30+" },
    ],
  },
  {
    id: "transport",
    name: "Transport",
    description: "Providing transport services for goods and people.",
    icon: "Truck",
    color: "from-purple-500/20 to-purple-500/5",
    stats: [
      { label: "Vehicles", value: "300+" },
      { label: "Delivery Routes", value: "100+" },
    ],
  },
  {
    id: "logistics",
    name: "Logistics",
    description: "Providing logistics services for goods and people.",
    icon: "Package",
    color: "from-red-500/20 to-red-500/5",
    stats: [
      { label: "Warehouses", value: "10+" },
      { label: "Clients", value: "200+" },
    ],
  },
]

export const BLOG_POSTS = [
  {
    id: 1,
    title: "The Future of Import-Export in Africa",
    author: "Samuel Negash",
    category: "Trade",
    status: "Published",
    date: "2023-05-03",
    image: "/images/blog-1.jpg",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    snippet: "A look at the trends and challenges facing import-export businesses in Africa.",
  },
  {
    id: 2,
    title: "Sustainable Agriculture Practices",
    author: "Hanna Mekonnen",
    category: "Agriculture",
    status: "Published",
    date: "2023-04-28",
    image: "/images/blog-2.jpg",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    snippet: "Exploring sustainable agriculture practices for a better future.",
  },
  {
    id: 3,
    title: "The Role of Technology in Logistics",
    author: "Dawit Haile",
    category: "Logistics",
    status: "Published",
    date: "2023-04-20",
    image: "/images/blog-3.jpg",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    snippet: "How technology is transforming the logistics industry.",
  },
  {
    id: 4,
    title: "Navigating Global Trade Regulations",
    author: "Samuel Negash",
    category: "Trade",
    status: "Draft",
    date: "2023-04-15",
    image: "/images/blog-4.jpg",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    snippet: "Understanding and complying with global trade regulations.",
  },
  {
    id: 5,
    title: "The Impact of Manufacturing on Local Economies",
    author: "Dawit Haile",
    category: "Manufacturing",
    status: "Draft",
    date: "2023-04-10",
    image: "/images/blog-5.jpg",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    snippet: "The positive impact of manufacturing on local economies.",
  },
  {
    id: 6,
    title: "The Future of Transportation",
    author: "Dawit Haile",
    category: "Transport",
    status: "Draft",
    date: "2023-04-05",
    image: "/images/blog-6.jpg",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    snippet: "Exploring the future of transportation and its impact on the world.",
  },
]

export const GALLERY = {
  images: [
    {
      id: 1,
      type: "image",
      title: "Warehouse Interior",
      thumbnail: "/images/gallery-1.jpg",
      fullSize: "/images/gallery-1.jpg",
      category: "Logistics",
      uploadDate: "2023-05-01",
    },
    {
      id: 2,
      type: "image",
      title: "Coffee Bean Sorting",
      thumbnail: "/images/gallery-2.jpg",
      fullSize: "/images/gallery-2.jpg",
      category: "Agriculture",
      uploadDate: "2023-04-28",
    },
    {
      id: 3,
      type: "image",
      title: "Textile Production Line",
      thumbnail: "/images/gallery-3.jpg",
      fullSize: "/images/gallery-3.jpg",
      category: "Manufacturing",
      uploadDate: "2023-04-20",
    },
    {
      id: 4,
      type: "image",
      title: "Shipping Port",
      thumbnail: "/images/gallery-4.jpg",
      fullSize: "/images/gallery-4.jpg",
      category: "Logistics",
      uploadDate: "2023-04-15",
    },
    {
      id: 5,
      type: "image",
      title: "Electronics Assembly",
      thumbnail: "/images/gallery-5.jpg",
      fullSize: "/images/gallery-5.jpg",
      category: "Manufacturing",
      uploadDate: "2023-04-10",
    },
    {
      id: 6,
      type: "image",
      title: "Harvesting Season",
      thumbnail: "/images/gallery-6.jpg",
      fullSize: "/images/gallery-6.jpg",
      category: "Agriculture",
      uploadDate: "2023-04-05",
    },
    {
      id: 7,
      type: "image",
      title: "Textile Design",
      thumbnail: "/images/gallery-7.jpg",
      fullSize: "/images/gallery-7.jpg",
      category: "Manufacturing",
      uploadDate: "2023-04-01",
    },
    {
      id: 8,
      type: "image",
      title: "Coffee Processing",
      thumbnail: "/images/gallery-8.jpg",
      fullSize: "/images/gallery-8.jpg",
      category: "Agriculture",
      uploadDate: "2023-03-25",
    },
    {
      id: 9,
      type: "image",
      title: "Warehouse Exterior",
      thumbnail: "/images/gallery-9.jpg",
      fullSize: "/images/gallery-9.jpg",
      category: "Logistics",
      uploadDate: "2023-03-20",
    },
    {
      id: 10,
      type: "image",
      title: "Textile Quality Control",
      thumbnail: "/images/gallery-10.jpg",
      fullSize: "/images/gallery-10.jpg",
      category: "Manufacturing",
      uploadDate: "2023-03-15",
    },
    {
      id: 11,
      type: "image",
      title: "Coffee Packaging",
      thumbnail: "/images/gallery-11.jpg",
      fullSize: "/images/gallery-11.jpg",
      category: "Agriculture",
      uploadDate: "2023-03-10",
    },
    {
      id: 12,
      type: "image",
      title: "Logistics Operations",
      thumbnail: "/images/gallery-12.jpg",
      fullSize: "/images/gallery-12.jpg",
      category: "Logistics",
      uploadDate: "2023-03-05",
    },
  ],
  categories: ["All", "Logistics", "Agriculture", "Manufacturing"],
}

export const JOBS = [
  {
    id: 1,
    title: "Logistics Coordinator",
    company: "Four Abiyan Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "May 1, 2023",
    deadline: "May 30, 2023",
    description: "Coordinate logistics operations, manage transportation, and ensure timely delivery of goods.",
  },
  {
    id: 2,
    title: "Export Manager",
    company: "Biniyam Abebe Import and Export",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 25, 2023",
    deadline: "May 25, 2023",
    description:
      "Develop and implement export strategies, manage international sales, and build relationships with overseas clients.",
  },
  {
    id: 3,
    title: "Agricultural Production Manager",
    company: "Yasbin Trading PLC",
    location: "Hawassa",
    type: "Full-time",
    postDate: "April 20, 2023",
    deadline: "May 20, 2023",
    description: "Oversee agricultural production, manage crop cultivation, and ensure quality control.",
  },
  {
    id: 4,
    title: "Marketing Specialist",
    company: "Four Abiyan Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 15, 2023",
    deadline: "May 15, 2023",
    description: "Develop and implement marketing strategies, manage social media, and create marketing materials.",
  },
  {
    id: 5,
    title: "Financial Analyst",
    company: "Biniyam Abebe Import and Export",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 10, 2023",
    deadline: "May 10, 2023",
    description: "Analyze financial data, prepare financial reports, and provide financial advice.",
  },
  {
    id: 6,
    title: "Quality Control Specialist",
    company: "Yasbin Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 5, 2023",
    deadline: "May 5, 2023",
    description: "Ensure product quality, conduct quality control tests, and implement quality control procedures.",
  },
  {
    id: 7,
    title: "Human Resources Manager",
    company: "Four Abiyan Trading PLC",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "April 1, 2023",
    deadline: "May 1, 2023",
    description: "Manage human resources functions, including recruitment, training, and employee relations.",
  },
  {
    id: 8,
    title: "IT Systems Administrator",
    company: "Biniyam Abebe Import and Export",
    location: "Addis Ababa",
    type: "Full-time",
    postDate: "March 25, 2023",
    deadline: "April 25, 2023",
    description: "Manage IT systems, maintain network infrastructure, and provide technical support.",
  },
]

export const STAFF = [
  {
    id: 1,
    name: "Abebe Kebede",
    position: "CEO",
    category: "Executive Leadership",
    department: null,
    email: "abebe.kebede@importexportgroup.com",
    phone: "+251 911 223344",
    image: "/images/executive-1.jpg",
    bio: "Abebe Kebede is the CEO of Import-Export Business Group, leading the company's strategic direction and growth.",
    linkedin: "https://linkedin.com/in/abebe-kebede",
  },
  {
    id: 2,
    name: "Fatuma Ali",
    position: "CFO",
    category: "Executive Leadership",
    department: null,
    email: "fatuma.ali@importexportgroup.com",
    phone: "+251 912 345678",
    image: "/images/executive-2.jpg",
    bio: "Fatuma Ali is the CFO of Import-Export Business Group, managing the company's financial operations and strategy.",
    linkedin: "https://linkedin.com/in/fatuma-ali",
  },
  {
    id: 3,
    name: "Getachew Tesfaye",
    position: "COO",
    category: "Executive Leadership",
    department: null,
    email: "getachew.tesfaye@importexportgroup.com",
    phone: "+251 913 456789",
    image: "/images/executive-3.jpg",
    bio: "Getachew Tesfaye is the COO of Import-Export Business Group, overseeing the company's day-to-day operations.",
    linkedin: "https://linkedin.com/in/getachew-tesfaye",
  },
  {
    id: 4,
    name: "Tigist Lemma",
    position: "Marketing Manager",
    category: "Management",
    department: "Marketing",
    email: "tigist.lemma@importexportgroup.com",
    phone: "+251 914 567890",
    image: "/images/manager-1.jpg",
    bio: "Tigist Lemma is the Marketing Manager of Import-Export Business Group, leading the company's marketing efforts.",
    linkedin: "https://linkedin.com/in/tigist-lemma",
  },
  {
    id: 5,
    name: "Yonas Haile",
    position: "Sales Manager",
    category: "Management",
    department: "Sales",
    email: "yonas.haile@importexportgroup.com",
    phone: "+251 915 678901",
    image: "/images/manager-2.jpg",
    bio: "Yonas Haile is the Sales Manager of Import-Export Business Group, leading the company's sales team.",
    linkedin: "https://linkedin.com/in/yonas-haile",
  },
  {
    id: 6,
    name: "Sara Getu",
    position: "Logistics Manager",
    category: "Management",
    department: "Logistics",
    email: "sara.getu@importexportgroup.com",
    phone: "+251 916 789012",
    image: "/images/manager-3.jpg",
    bio: "Sara Getu is the Logistics Manager of Import-Export Business Group, overseeing the company's logistics operations.",
    linkedin: "https://linkedin.com/in/sara-getu",
  },
  {
    id: 7,
    name: "Elias Negash",
    position: "Import Specialist",
    category: "Departments",
    department: "Import",
    email: "elias.negash@importexportgroup.com",
    phone: "+251 917 890123",
    image: "/images/department-1.jpg",
    bio: "Elias Negash is an Import Specialist at Import-Export Business Group, managing import operations.",
    linkedin: "https://linkedin.com/in/elias-negash",
  },
  {
    id: 8,
    name: "Rahel Lemma",
    position: "Export Specialist",
    category: "Departments",
    department: "Export",
    email: "rahel.lemma@importexportgroup.com",
    phone: "+251 918 901234",
    image: "/images/department-2.jpg",
    bio: "Rahel Lemma is an Export Specialist at Import-Export Business Group, managing export operations.",
    linkedin: "https://linkedin.com/in/rahel-lemma",
  },
  {
    id: 9,
    name: "Biruk Tesfaye",
    position: "Accountant",
    category: "Departments",
    department: "Finance",
    email: "biruk.tesfaye@importexportgroup.com",
    phone: "+251 919 012345",
    image: "/images/department-3.jpg",
    bio: "Biruk Tesfaye is an Accountant at Import-Export Business Group, managing financial records.",
    linkedin: "https://linkedin.com/in/biruk-tesfaye",
  },
]

export const STAFF_CATEGORIES = [
  {
    id: "executive-leadership",
    title: "Executive Leadership",
    description: "Meet our executive leaders",
    members: STAFF.filter((member) => member.category === "Executive Leadership"),
  },
  {
    id: "management",
    title: "Management",
    description: "Meet our management team",
    members: STAFF.filter((member) => member.category === "Management"),
  },
  {
    id: "departments",
    title: "Departments",
    description: "Meet our department staff",
    members: STAFF.filter((member) => member.category === "Departments"),
  },
]

export const ADMIN_CONFIG = {
  siteName: "Import-Export Group Admin",
  statuses: {
    job: ["Active", "Inactive", "Expired"],
    application: ["New", "Reviewing", "Interviewing", "Hired", "Rejected"],
  },
}

export const DASHBOARD_STATS = {
  visitors: {
    chartData: [
      { name: "Jan", value: 4000 },
      { name: "Feb", value: 3000 },
      { name: "Mar", value: 2000 },
      { name: "Apr", value: 2780 },
      { name: "May", value: 1890 },
      { name: "Jun", value: 2390 },
      { name: "Jul", value: 3490 },
      { name: "Aug", value: 4000 },
      { name: "Sep", value: 3000 },
      { name: "Oct", value: 2000 },
      { name: "Nov", value: 2780 },
      { name: "Dec", value: 3490 },
    ],
  },
  recentActivities: [
    {
      id: 1,
      title: "New user registered",
      time: "2 hours ago",
      icon: "UserPlus",
      type: "user",
      details: { name: "Abebe Bikila", email: "abebe.bikila@example.com", date: "May 3, 2023" },
    },
    {
      id: 2,
      title: "New product added",
      time: "5 hours ago",
      icon: "PackagePlus",
      type: "product",
      details: { name: "Premium Coffee Beans", category: "Agriculture", addedBy: "Admin User" },
    },
    {
      id: 3,
      title: "New blog post published",
      time: "1 day ago",
      icon: "FileText",
      type: "blog",
      details: { title: "The Future of Import-Export", author: "Samuel Negash", published: "May 1, 2023" },
    },
    {
      id: 4,
      title: "New images uploaded to gallery",
      time: "3 days ago",
      icon: "ImageIcon",
      type: "gallery",
      details: { album: "Warehouse Photos", images: "5", uploadedBy: "Admin User" },
    },
  ],
  recentApplications: [
    { name: "Abebe Kebede", position: "Marketing Manager", date: "May 3, 2023", status: "New" },
    { name: "Fatuma Ali", position: "Sales Manager", date: "May 2, 2023", status: "Reviewing" },
    { name: "Getachew Tesfaye", position: "Logistics Coordinator", date: "May 1, 2023", status: "Interviewing" },
  ],
  recentMessages: [
    {
      name: "Abebe Kebede",
      email: "abebe.kebede@example.com",
      subject: "Inquiry about partnership",
      date: "May 3, 2023",
      read: false,
    },
    {
      name: "Fatuma Ali",
      email: "fatuma.ali@example.com",
      subject: "Feedback on your services",
      date: "May 2, 2023",
      read: true,
    },
    {
      name: "Getachew Tesfaye",
      email: "getachew.tesfaye@example.com",
      subject: "Job application",
      date: "May 1, 2023",
      read: true,
    },
  ],
}

export const achievements = [
  {
    icon: <Globe className="h-10 w-10 text-primary" />,
    title: "Global Reach",
    description: "Operations in 15+ countries across 4 continents",
  },
  {
    icon: <TrendingUp className="h-10 w-10 text-primary" />,
    title: "Consistent Growth",
    description: "20% average annual growth over the past decade",
  },
  {
    icon: <Award className="h-10 w-10 text-primary" />,
    title: "Industry Recognition",
    description: "Multiple awards for excellence in international trade",
  },
  {
    icon: <Briefcase className="h-10 w-10 text-primary" />,
    title: "Employment Impact",
    description: "Creating over 500 jobs across our operations",
  },
];

export const getAllCompanies = () => {
  return COMPANIES
}

export const getAllBlogPosts = () => {
  return BLOG_POSTS
}

// in lib/constants.tsx

// in lib/constants.tsx

export const getCompanyProductsBySector = (companyId: string, sector: string) => {
  return PRODUCTS.filter((product) => {
    // Condition 1: The product must belong to the current company.
    // This part is crucial and remains the same.
    if (product.companyId !== companyId) {
      return false;
    }

    // Condition 2: The product's associated sectors must include the currently active sector tab.
    // Let's correctly parse the "categorySector" string.
    // e.g., "Export / Agriculture" -> ["export", "agriculture"]
    const productSectors = product.categorySector
      .split(" / ")
      .map(s => s.trim().toLowerCase());

    // Now, we check if the array of sectors for the product includes the sector from the tab.
    // The 'sector' variable (e.g., "import", "agriculture") is already lowercase.
    return productSectors.includes(sector);
  });
};

export const getCompanyAchievements = (companyId: string) => {
  return [
    { year: "2018", title: "Excellence in Trade", description: "Awarded by the Ethiopian Chamber of Commerce" },
    {
      year: "2020",
      title: "Sustainable Business Practices",
      description: "Recognized for commitment to sustainability",
    },
  ]
}

export const getCompanyClients = (companyId: string) => {
  return [
    { name: "Ethio Telecom", logo: "/images/department-1.jpg" },
    { name: "Dashen Bank", logo: "/images/department-2.jpg" },
    { name: "BGI Ethiopia", logo: "/images/department-3.jpg" },
    { name: "Habesha Breweries", logo: "/images/department-4.jpg" },
    { name: "Awash Bank", logo: "/images/department-5.jpg" },
    { name: "United Bank", logo: "/images/department-6.jpg" },
  ]
}

export const getCompanyStats = (companyId: string) => {
  return [
    { label: "Employees", value: "150+" },
    { label: "Sectors", value: "6" },
    { label: "Years in Business", value: "18" },
    { label: "Countries", value: "15+" },
  ]
}

export const getSectorName = (sectorId: string) => {
  const sector = SECTORS.find((sector) => sector.id === sectorId)
  return sector ? sector.name : null
}

export const getAllGalleryItems = () => {
  return GALLERY.images
}

export const getAllSectors = () => {
  return SECTORS
}

export const getAllSlides = () => {
  return slides
}

export const getAllJobs = () => {
  return JOBS
}

export const getSectorProducts = (sectorId: string) => {
  return PRODUCTS.filter((product) => product.categorySector.includes(sectorId))
}

export const getSectorById = (sectorId: string) => {
  return SECTORS.find((sector) => sector.id === sectorId)
}

export const getAllStaffCategories = () => {
  return STAFF_CATEGORIES
}

export const GALLERY_ITEMS = [
  {
    id: 1,
    type: "image" as const,
    title: "Warehouse Interior",
    thumbnail: "/images/gallery-1.jpg",
    fullSize: "/images/gallery-1.jpg",
  },
  {
    id: 2,
    type: "image" as const,
    title: "Coffee Bean Sorting",
    thumbnail: "/images/gallery-2.jpg",
    fullSize: "/images/gallery-2.jpg",
  },
  {
    id: 3,
    type: "image" as const,
    title: "Textile Production Line",
    thumbnail: "/images/gallery-3.jpg",
    fullSize: "/images/gallery-3.jpg",
  },
  {
    id: 4,
    type: "image" as const,
    title: "Shipping Port",
    thumbnail: "/images/gallery-4.jpg",
    fullSize: "/images/gallery-4.jpg",
  },
  {
    id: 5,
    type: "image" as const,
    title: "Electronics Assembly",
    thumbnail: "/images/gallery-5.jpg",
    fullSize: "/images/gallery-5.jpg",
  },
  {
    id: 6,
    type: "image" as const,
    title: "Harvesting Season",
    thumbnail: "/images/gallery-6.jpg",
    fullSize: "/images/gallery-6.jpg",
  },
  {
    id: 7,
    type: "image" as const,
    title: "Textile Design",
    thumbnail: "/images/gallery-7.jpg",
    fullSize: "/images/gallery-7.jpg",
  },
  {
    id: 8,
    type: "image" as const,
    title: "Coffee Processing",
    thumbnail: "/images/gallery-8.jpg",
    fullSize: "/images/gallery-8.jpg",
  },
  {
    id: 9,
    type: "image" as const,
    title: "Warehouse Exterior",
    thumbnail: "/images/gallery-9.jpg",
    fullSize: "/images/gallery-9.jpg",
  },
  {
    id: 10,
    type: "image" as const,
    title: "Textile Quality Control",
    thumbnail: "/images/gallery-10.jpg",
    fullSize: "/images/gallery-10.jpg",
  },
  {
    id: 11,
    type: "image" as const,
    title: "Coffee Packaging",
    thumbnail: "/images/gallery-11.jpg",
    fullSize: "/images/gallery-11.jpg",
  },
  {
    id: 12,
    type: "image" as const,
    title: "Logistics Operations",
    thumbnail: "/images/gallery-12.jpg",
    fullSize: "/images/gallery-12.jpg",
  },
  // --- Example of a video item for the future ---
  // {
  //   id: 13,
  //   type: "video" as const,
  //   title: "Manufacturing Process Overview",
  //   thumbnail: "/images/video-thumb-1.jpg",
  //   videoUrl: "/videos/manufacturing-process.mp4",
  // },
];

export const SITE_CONTENT_DATA = [
  // From the old SITE_CONTENT_ABOUT
  {
    key: "about_us_vision",
    title: "About Us Page - Vision",
    content: {
      title: "Our Vision",
      text: "To be the leading import-export business group in East Africa, recognized for excellence, innovation, and integrity in all our operations. We aim to create sustainable value for our stakeholders while contributing to the economic development of the regions we serve."
    }
  },
  {
    key: "about_us_mission",
    title: "About Us Page - Mission",
    content: {
      title: "Our Mission",
      text: "To provide high-quality products and services across our six business sectors through efficient operations, innovative solutions, and sustainable practices. We are committed to meeting the needs of our customers, developing our employees, and creating positive impact in the communities where we operate."
    }
  },
  {
    key: "about_us_achievements",
    title: "About Us Page - Key Achievements",
    content: [
      { icon: "Globe", title: "Global Reach", description: "Operations in 15+ countries across 4 continents" },
      { icon: "TrendingUp", title: "Consistent Growth", description: "20% average annual growth over the past decade" },
      { icon: "Award", title: "Industry Recognition", description: "Multiple awards for excellence in international trade" },
      { icon: "Briefcase", title: "Employment Impact", description: "Creating over 500 jobs across our operations" },
    ]
  },
  // From the old SITE_CONTENT_CONTACT
  {
    key: "contact_information",
    title: "Contact Page Information",
    content: {
      address: { title: "Main Office", street: "123 Business Avenue, Addis Ababa, Ethiopia" },
      phone: { title: "Phone", numbers: ["Main: +251 123 456 789", "Customer Service: +251 123 456 790"] },
      email: { title: "Email", addresses: ["General Inquiries: info@importexportgroup.com", "Customer Support: support@importexportgroup.com", "Business Development: business@importexportgroup.com"] },
      hours: { title: "Business Hours", schedule: ["Monday - Friday: 8:30 AM - 5:30 PM", "Saturday: 9:00 AM - 1:00 PM", "Sunday: Closed"] },
      mapSrc: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126766.39636892315!2d38.6868808!3d9.010793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85cef5ab402d%3A0x8467b6b037a24d49!2sAddis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2sus!4v1651234567890!5m2!1sen!2sus",
    },
  },
  // From the old SITE_IDENTITY
  {
    key: "site_identity",
    title: "Site Identity (Name, Slogan)",
    content: {
      brandName: "Import-Export Group",
      slogan: "A leading business group with a diverse portfolio across six key sectors, committed to excellence and innovation",
    }
  },
];
export const SITE_CONTENT_CONTACT = {
  key: "contact_information",
  title: "Contact Page Information",
  content: {
    address: {
      title: "Main Office",
      street: "123 Business Avenue, Addis Ababa, Ethiopia"
    },
    phone: {
      title: "Phone",
      numbers: [
        "Main: +251 123 456 789",
        "Customer Service: +251 123 456 790"
      ]
    },
    email: {
      title: "Email",
      addresses: [
        "General Inquiries: info@importexportgroup.com",
        "Customer Support: support@importexportgroup.com",
        "Business Development: business@importexportgroup.com"
      ]
    },
    hours: {
      title: "Business Hours",
      schedule: [
        "Monday - Friday: 8:30 AM - 5:30 PM",
        "Saturday: 9:00 AM - 1:00 PM",
        "Sunday: Closed"
      ]
    },
    mapSrc: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126766.39636892315!2d38.6868808!3d9.010793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85cef5ab402d%3A0x8467b6b037a24d49!2sAddis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2sus!4v1651234567890!5m2!1sen!2sus"
  }
};