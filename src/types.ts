export type PublicRoute =
  | { view: 'home' }
  | { view: 'blogs'; categorySlug?: string; query?: string }
  | { view: 'post'; slug: string }
  | { view: 'about' }
  | { view: 'contact' }
  | { view: 'admin' }
  | { view: 'project-kit'; tab?: ProjectKitTab };

export type ProjectKitTab =
  | 'code'
  | 'diagrams'
  | 'slides'
  | 'report'
  | 'setup'
  | 'testing';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  postCount?: number;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'editor' | 'author' | 'reader';
  status: 'active' | 'inactive';
  bio: string;
  createdAt: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  authorId: number;
  authorName?: string;
  status: 'published' | 'draft';
  isFeatured: boolean;
  readTimeMinutes: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: number;
  postId: number;
  postTitle?: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: 'approved' | 'hidden';
  createdAt: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SiteContent {
  siteTitle: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutLead: string;
  aboutBody: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  footerText: string;
}

export interface AdminStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalCategories: number;
  totalUsers: number;
  totalComments: number;
  approvedComments: number;
  unreadMessages: number;
  totalMessages: number;
  totalViews: number;
}

export interface AuthStatus {
  needsSetup: boolean;
  hasEnvOverride: boolean;
  authenticated: boolean;
  admin?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface PhpProjectFile {
  path: string;
  language: 'php' | 'sql' | 'css' | 'js' | 'markdown' | 'htaccess';
  module: string;
  description: string;
  code: string;
}
