export interface Company {
  id: string
  name: string
  slug?: string
  shortDescription?: string
  fullDescription?: string
  sectors?: string[]
  founded?: number | string
  headquarters?: string
  employees?: string
  leadership?: {
    name: string
    title: string
    bio: string
  }
  logo?: string
  industry?: string
  location?: string
  website?: string
}

export interface Product {
  id: number
  name: string
  categorySector: string
  description?: string
  details: string
  image?: string
}

export interface BlogPost {
  id: number
  title: string
  author: string
  category: string
  status: string
  date: string
  image: string
  content: string
  snippet?: string
  excerpt?: string
}

export interface GalleryItem {
  id: number
  type: "image" | "video"
  title: string
  thumbnail?: string
  image?: string
  fullSize?: string
  category: string
  uploadDate: string
  description?: string
  featured?: boolean
}

export interface Job {
  id: number
  title: string
  company: string
  location: string
  type: string
  postDate: string
  deadline: string
  description: string
  salary?: string
  requirements?: string
  expires?: string
  applications?: number
  status?: string
}

export interface StaffMember {
  id: number
  name: string
  position: string
  category: string
  department: string | null
  email: string
  phone: string
  image: string
  bio: string
  linkedin?: string
}

export interface User {
  id: number
  name: string
  email: string
  role: string
  status: string
  lastLogin: string
  avatar?: string
}

export interface Message {
  id: number
  name: string
  email: string
  subject: string
  message: string
  phone?: string
  date: string
  status: string
  replied: boolean
}

export interface Application {
  id: number
  name: string
  email: string
  phone: string
  job: string
  company: string
  resumeUrl: string
  coverLetter: string
  appliedDate: string
  status: string
  notes?: string
}
