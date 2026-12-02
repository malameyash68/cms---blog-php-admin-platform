import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface AdminRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string | null;
  createdAt: string;
}

interface CategoryRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
}

interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: 'editor' | 'author' | 'reader';
  status: 'active' | 'inactive';
  bio: string;
  createdAt: string;
}

interface PostRecord {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  categoryId: number;
  authorId: number;
  status: 'published' | 'draft';
  isFeatured: boolean;
  readTimeMinutes: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

interface CommentRecord {
  id: number;
  postId: number;
  authorName: string;
  authorEmail: string;
  content: string;
  status: 'approved' | 'hidden';
  createdAt: string;
}

interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface SiteContentRecord {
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

interface DatabaseSchema {
  admin: AdminRecord;
  categories: CategoryRecord[];
  users: UserRecord[];
  posts: PostRecord[];
  comments: CommentRecord[];
  contactMessages: ContactMessageRecord[];
  siteContent: SiteContentRecord;
  nextIds: {
    categories: number;
    users: number;
    posts: number;
    comments: number;
    contactMessages: number;
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const actualBuffer = crypto.scryptSync(password, salt, 64);
  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

function verifyEnvPasscode(candidate: string, configured: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSeedDatabase(): DatabaseSchema {
  const now = new Date();
  const iso = (daysAgo: number) =>
    new Date(now.getTime() - daysAgo * 86400_000).toISOString();

  return {
    admin: {
      id: 1,
      name: 'Department Editorial Admin',
      email: 'admin@inkwellcs.edu',
      passwordHash: null,
      createdAt: iso(30),
    },
    categories: [
      {
        id: 1,
        name: 'Systems & Architecture',
        slug: 'systems-architecture',
        description: 'Distributed systems, memory models, and clean backend architecture.',
        createdAt: iso(25),
      },
      {
        id: 2,
        name: 'Database Engineering',
        slug: 'database-engineering',
        description: 'Relational modeling, B-Tree indexing, PDO prepared queries, and ACID guarantees.',
        createdAt: iso(24),
      },
      {
        id: 3,
        name: 'Web Security',
        slug: 'web-security',
        description: 'Authentication design, XSS prevention, CSRF protection, and upload hardening.',
        createdAt: iso(22),
      },
      {
        id: 4,
        name: 'Software Craft',
        slug: 'software-craft',
        description: 'Testing discipline, readable APIs, and undergraduate engineering methodologies.',
        createdAt: iso(20),
      },
    ],
    users: [
      {
        id: 1,
        name: 'Aarav Kulkarni',
        email: 'aarav.k@inkwellcs.edu',
        role: 'editor',
        status: 'active',
        bio: 'Final Year B.Sc. CS researcher focused on relational databases and PHP backend architecture.',
        createdAt: iso(25),
      },
      {
        id: 2,
        name: 'Meera Deshmukh',
        email: 'meera.d@inkwellcs.edu',
        role: 'author',
        status: 'active',
        bio: 'Writes about secure session management, cryptography primitives, and OWASP defenses.',
        createdAt: iso(21),
      },
      {
        id: 3,
        name: 'Rohan Nair',
        email: 'rohan.n@inkwellcs.edu',
        role: 'author',
        status: 'active',
        bio: 'Systems programming enthusiast exploring caching layers and query planners.',
        createdAt: iso(18),
      },
      {
        id: 4,
        name: 'Ananya Sharma',
        email: 'ananya.s@inkwellcs.edu',
        role: 'reader',
        status: 'active',
        bio: 'Undergraduate Computer Science student and contributor to campus peer reviews.',
        createdAt: iso(10),
      },
    ],
    posts: [
      {
        id: 1,
        title: 'Designing Normalized Relational Schemas for Content Management Platforms',
        slug: 'designing-normalized-relational-schemas-for-cms',
        excerpt:
          'How third normal form, foreign-key cascade rules, and composite indexes eliminate redundant state in modern PHP and MySQL publishing systems.',
        content: `Every durable Content Management System begins long before the first line of HTML or PHP is written. It begins in the Entity-Relationship model—deciding where entities separate, how ownership is enforced, and which constraints belong inside the database engine rather than application memory.

In a naive blog prototype, developers frequently store category names or author emails directly inside the articles table. Within weeks of operation, renaming a single category requires scanning thousands of rows, and orphaned comments accumulate whenever a draft is discarded. By normalizing the schema into distinct tables—admins, users, categories, posts, comments, and contact_messages—each fact lives in exactly one place.

Foreign key constraints turn business rules into structural guarantees. Linking posts.category_id to categories.id with ON DELETE RESTRICT prevents an administrator from accidentally wiping out a category that still holds published essays. Meanwhile, linking comments.post_id to posts.id with ON DELETE CASCADE ensures that deleting a post cleanly removes its dependent comment tree without leaving dangling rows.

Performance follows directly from thoughtful indexing. Adding a B-Tree index on posts.slug turns article lookup from a full table scan into a logarithmic operation, while a composite index on (status, created_at) accelerates the homepage latest-posts query even as the archive grows past tens of thousands of entries.

When paired with PDO prepared statements and strict server-side validation, a normalized MySQL schema becomes the quiet backbone of a maintainable, fast, and auditable publishing platform.`,
        featuredImage: '/src/assets/images/hero_editorial_desk_1796195177487.jpg',
        categoryId: 2,
        authorId: 1,
        status: 'published',
        isFeatured: true,
        readTimeMinutes: 6,
        views: 418,
        createdAt: iso(14),
        updatedAt: iso(14),
      },
      {
        id: 2,
        title: 'Anatomy of Prepared Statements: Stopping SQL Injection at the Protocol Layer',
        slug: 'anatomy-of-prepared-statements-stopping-sql-injection',
        excerpt:
          'Why string interpolation fails under adversarial input and how parameterized PDO queries separate SQL syntax trees from untrusted user data.',
        content: `SQL Injection remains one of the oldest and most devastating web vulnerabilities precisely because string concatenation feels effortless to write. When a search bar or login form builds a query by gluing user input directly into SQL text, the database parser cannot distinguish between the programmer's command structure and the visitor's payload.

Prepared statements solve this problem at the database protocol level rather than relying on fragile character blacklists. When PHP sends a parameterized template via PDO::prepare(), MySQL parses, compiles, and optimizes the execution plan before any user value is ever transmitted.

During the bind phase, user-supplied strings are sent strictly as typed scalar parameters. Even if an attacker submits quotes, semicolons, or tautology clauses into a search field, the database engine treats those characters purely as literal bytes to compare against column values—never as executable SQL tokens.

For complete protection in Core PHP applications, always disable emulated prepares with PDO::ATTR_EMULATE_PREPARES => false so native MySQL binary preparation is enforced, and pair parameterized queries with explicit output escaping via htmlspecialchars() when rendering dynamic content back to HTML.`,
        featuredImage: '/src/assets/images/post_database_architecture_1796195178108.jpg',
        categoryId: 3,
        authorId: 2,
        status: 'published',
        isFeatured: false,
        readTimeMinutes: 5,
        views: 312,
        createdAt: iso(11),
        updatedAt: iso(11),
      },
      {
        id: 3,
        title: 'Hand-Crafted State Transitions: Building Predictable Admin Workflows',
        slug: 'hand-crafted-state-transitions-admin-workflows',
        excerpt:
          'Separating draft curation, media upload validation, and public publication into deterministic server-side transitions.',
        content: `An editorial CMS lives or dies by how calmly an administrator can move an article from an early draft to a published essay. When every action in the admin panel maps to an explicit, verifiable state transition, editors work with confidence and readers never encounter half-saved pages.

File uploads deserve special discipline. Rather than trusting the browser-reported filename or Content-Type header, a resilient backend inspects the true MIME signature of uploaded bytes using finfo_file(), enforces a strict allowlist of image formats (JPEG, PNG, WebP), caps file size, and writes the verified asset under a freshly generated cryptographic filename.

Inside the editorial dashboard, pairing clear tabular metrics with clean publish/draft toggles lets writers iterate quietly before exposing an essay to the public index and search results.`,
        featuredImage: '/src/assets/images/post_distributed_systems_1796195178461.jpg',
        categoryId: 1,
        authorId: 3,
        status: 'published',
        isFeatured: false,
        readTimeMinutes: 4,
        views: 245,
        createdAt: iso(7),
        updatedAt: iso(7),
      },
      {
        id: 4,
        title: 'Session Hardening & Adaptive Password Hashing in Modern PHP',
        slug: 'session-hardening-and-adaptive-password-hashing',
        excerpt:
          'Understanding why password_hash(), session_regenerate_id(), and CSRF tokens form the essential triad of administrative security.',
        content: `Authentication failures rarely stem from exotic cryptographic breaks; they stem from skipped fundamentals. Storing plain MD5 or SHA-1 digests leaves user credentials vulnerable to precomputed rainbow tables and GPU cracking within seconds.

PHP's built-in password_hash() function wraps bcrypt and Argon2 with automatic per-password random salts and tunable cost factors. During login, password_verify() performs constant-time comparison so timing side channels cannot leak partial matches.

Equally vital is session lifecycle hygiene. Calling session_regenerate_id(true) immediately upon successful admin authentication defeats session fixation attacks, while configuring HttpOnly and SameSite cookie attributes prevents client-side scripts from reading session identifiers.`,
        featuredImage: '/src/assets/images/post_security_engineering_1796195178930.jpg',
        categoryId: 3,
        authorId: 2,
        status: 'published',
        isFeatured: false,
        readTimeMinutes: 5,
        views: 289,
        createdAt: iso(4),
        updatedAt: iso(4),
      },
      {
        id: 5,
        title: 'Writing Comprehensive Test Matrices for Undergraduate Software Projects',
        slug: 'writing-comprehensive-test-matrices-for-software-projects',
        excerpt:
          'How structured unit, integration, and security test cases transform a college submission into verifiable engineering.',
        content: `Too many student projects treat testing as an afterthought written hours before viva presentation. Yet a disciplined test matrix is one of the fastest ways to uncover subtle edge cases in form validation, empty search states, and permission boundaries.

A thorough test suite documents exact preconditions, concrete test inputs, expected outcomes, and verified results across four layers: authentication checks, CRUD persistence, input sanitization, and responsive layout integrity.

By testing negative paths—such as invalid image extensions, expired sessions, and duplicate category slugs—engineers demonstrate mastery over system reliability rather than just happy-path screenshots.`,
        featuredImage: '/src/assets/images/about_editorial_team_1796195178987.jpg',
        categoryId: 4,
        authorId: 1,
        status: 'published',
        isFeatured: false,
        readTimeMinutes: 4,
        views: 174,
        createdAt: iso(2),
        updatedAt: iso(2),
      },
    ],
    comments: [
      {
        id: 1,
        postId: 1,
        authorName: 'Prof. Vikram Joshi',
        authorEmail: 'v.joshi@csdept.edu',
        content:
          'Excellent breakdown of ON DELETE RESTRICT vs CASCADE. Every B.Sc. CS student designing a CMS should apply this exact constraint discipline.',
        status: 'approved',
        createdAt: iso(12),
      },
      {
        id: 2,
        postId: 2,
        authorName: 'Sneha Patel',
        authorEmail: 'sneha.p@student.edu',
        content:
          'Disabling PDO::ATTR_EMULATE_PREPARES was a crucial detail I missed in my earlier XAMPP lab exercises. Very clear explanation!',
        status: 'approved',
        createdAt: iso(9),
      },
      {
        id: 3,
        postId: 4,
        authorName: 'Karan Mehta',
        authorEmail: 'karan.m@devmail.org',
        content:
          'Combining session_regenerate_id(true) with CSRF tokens keeps the admin login flow crisp and defensible.',
        status: 'approved',
        createdAt: iso(3),
      },
    ],
    contactMessages: [
      {
        id: 1,
        name: 'Dr. Priya Nair',
        email: 'priya.nair@university.edu',
        subject: 'Final Year Project Viva Schedule & Evaluation Rubric',
        message:
          'Please ensure the ER diagram, Level 1 DFD, and PDO security test matrix are included in the final documentation package before Friday.',
        isRead: false,
        createdAt: iso(1),
      },
      {
        id: 2,
        name: 'Siddharth Rao',
        email: 'siddharth.rao@alumnidev.org',
        subject: 'Guest Article Submission: Indexing MySQL Full-Text Search',
        message:
          'Would love to contribute an essay comparing LIKE queries with MySQL FULLTEXT indexes for student CMS builds.',
        isRead: true,
        createdAt: iso(5),
      },
    ],
    siteContent: {
      siteTitle: 'Inkwell CS',
      heroEyebrow: 'Computer Science & Engineering Journal',
      heroTitle: 'Clear writing on systems, databases, and software craft.',
      heroSubtitle:
        'An editorial Blog & Content Management System engineered for clean long-form reading, structured knowledge sharing, and secure full-stack administration.',
      aboutHeading: 'Built for rigorous learning and lasting editorial clarity.',
      aboutLead:
        'Inkwell CS bridges modern editorial publishing with transparent full-stack engineering—designed as a complete B.Sc. Computer Science Final Year Capstone.',
      aboutBody:
        'Our platform pairs an uncluttered, reader-first public journal with a structured administrative control room. Every article, category, user role, reader comment, and contact inquiry flows through normalized relational principles and strict server-side security.\n\nAlongside the live interactive CMS experience, the integrated Project Kit provides the complete Core PHP, Bootstrap 5, and MySQL source package ready for XAMPP and Visual Studio Code—complete with UML diagrams, test matrices, a 10-slide presentation deck, and an academic project report.',
      contactEmail: 'editorial@inkwellcs.edu',
      contactPhone: '+91 20 2560 4410',
      contactAddress: 'Department of Computer Science, Academic Block B, Pune 411007',
      footerText: '© 2026 Inkwell CS — Blog + CMS Platform & Final Year B.Sc. Computer Science Project.',
    },
    nextIds: {
      categories: 5,
      users: 5,
      posts: 6,
      comments: 4,
      contactMessages: 3,
    },
  };
}

function loadDb(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function saveDb(db: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90) || `item-${Date.now()}`;
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '/src/assets/images/hero_editorial_desk_1796195177487.jpg';
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '/src/assets/images/hero_editorial_desk_1796195177487.jpg';
}

function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

interface SessionEntry {
  adminId: number;
  name: string;
  email: string;
  expiresAt: number;
}

const sessions = new Map<string, SessionEntry>();

function createSession(admin: AdminRecord): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    adminId: admin.id,
    name: admin.name,
    email: admin.email,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  });
  return token;
}

function getSessionFromRequest(req: Request): SessionEntry | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  const entry = sessions.get(token);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return entry;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in as Administrator.' });
    return;
  }
  (req as Request & { adminSession?: SessionEntry }).adminSession = session;
  next();
}

function enrichPosts(db: DatabaseSchema, posts: PostRecord[]) {
  const categoryMap = new Map(db.categories.map((c) => [c.id, c]));
  const userMap = new Map(db.users.map((u) => [u.id, u]));
  return posts.map((post) => {
    const cat = categoryMap.get(post.categoryId);
    const author = userMap.get(post.authorId);
    return {
      ...post,
      categoryName: cat?.name ?? 'Uncategorized',
      categorySlug: cat?.slug ?? 'uncategorized',
      authorName: author?.name ?? db.admin.name,
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded media safely
  app.use('/uploads', express.static(UPLOADS_DIR, { dotfiles: 'deny', index: false }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // --- Auth Routes ---
  app.get('/api/auth/status', (req, res) => {
    const db = loadDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const hasEnvOverride = envPasscode.length > 0;
    const needsSetup = !hasEnvOverride && !db.admin.passwordHash;
    const session = getSessionFromRequest(req);

    res.json({
      needsSetup,
      hasEnvOverride,
      authenticated: Boolean(session),
      admin: session
        ? { id: session.adminId, name: session.name, email: session.email }
        : undefined,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const db = loadDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0 || db.admin.passwordHash) {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' && req.body.name.trim()
      ? req.body.name.trim().slice(0, 80)
      : db.admin.name;
    const email = typeof req.body?.email === 'string' && req.body.email.trim()
      ? req.body.email.trim().slice(0, 120)
      : db.admin.email;

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    db.admin.name = name;
    db.admin.email = email;
    db.admin.passwordHash = hashPassword(password);
    saveDb(db);

    const token = createSession(db.admin);
    res.status(201).json({
      token,
      admin: { id: db.admin.id, name: db.admin.name, email: db.admin.email },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const db = loadDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    if (email && email !== db.admin.email.toLowerCase()) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    let valid = false;
    if (envPasscode.length > 0) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else if (db.admin.passwordHash) {
      valid = verifyPassword(password, db.admin.passwordHash);
    } else {
      res.status(400).json({ error: 'Admin password not yet initialized. Complete first-run setup.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = createSession(db.admin);
    res.json({
      token,
      admin: { id: db.admin.id, name: db.admin.name, email: db.admin.email },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      sessions.delete(auth.slice(7).trim());
    }
    res.json({ success: true });
  });

  // --- Public Website APIs ---
  app.get('/api/site-content', (_req, res) => {
    const db = loadDb();
    res.json(db.siteContent);
  });

  app.get('/api/categories', (_req, res) => {
    const db = loadDb();
    const publishedPosts = db.posts.filter((p) => p.status === 'published');
    const categories = db.categories.map((cat) => ({
      ...cat,
      postCount: publishedPosts.filter((p) => p.categoryId === cat.id).length,
    }));
    res.json(categories);
  });

  app.get('/api/posts', (req, res) => {
    const db = loadDb();
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    let posts = enrichPosts(
      db,
      db.posts.filter((p) => p.status === 'published')
    );

    if (categorySlug && categorySlug !== 'all') {
      posts = posts.filter((p) => p.categorySlug === categorySlug);
    }

    if (q) {
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
      );
    }

    posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(posts);
  });

  app.get('/api/posts/:slug', (req, res) => {
    const db = loadDb();
    const slug = String(req.params.slug || '').trim();
    const postIndex = db.posts.findIndex((p) => p.slug === slug && p.status === 'published');
    if (postIndex === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }

    db.posts[postIndex].views += 1;
    saveDb(db);

    const [enriched] = enrichPosts(db, [db.posts[postIndex]]);
    const comments = db.comments
      .filter((c) => c.postId === enriched.id && c.status === 'approved')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({ post: enriched, comments });
  });

  app.post('/api/posts/:id/comments', (req, res) => {
    const db = loadDb();
    const postId = Number(req.params.id);
    const post = db.posts.find((p) => p.id === postId && p.status === 'published');
    if (!post) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }

    const authorName = typeof req.body?.authorName === 'string' ? req.body.authorName.trim() : '';
    const authorEmail = typeof req.body?.authorEmail === 'string' ? req.body.authorEmail.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';

    if (authorName.length < 2 || authorName.length > 80) {
      res.status(400).json({ error: 'Please enter a valid name (2–80 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (content.length < 3 || content.length > 1500) {
      res.status(400).json({ error: 'Comment must be between 3 and 1500 characters.' });
      return;
    }

    const comment: CommentRecord = {
      id: db.nextIds.comments++,
      postId,
      authorName,
      authorEmail,
      content,
      status: 'approved',
      createdAt: new Date().toISOString(),
    };
    db.comments.push(comment);
    saveDb(db);

    res.status(201).json(comment);
  });

  app.post('/api/contact', (req, res) => {
    const db = loadDb();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Name must be 2–80 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (subject.length < 3 || subject.length > 150) {
      res.status(400).json({ error: 'Subject must be 3–150 characters.' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Message must be 10–3000 characters.' });
      return;
    }

    const record: ContactMessageRecord = {
      id: db.nextIds.contactMessages++,
      name,
      email,
      subject,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    db.contactMessages.push(record);
    saveDb(db);

    res.status(201).json({ success: true, message: record });
  });

  // --- Protected Admin APIs ---
  app.get('/api/admin/stats', requireAdmin, (_req, res) => {
    const db = loadDb();
    const publishedPosts = db.posts.filter((p) => p.status === 'published').length;
    const totalViews = db.posts.reduce((acc, p) => acc + p.views, 0);
    const approvedComments = db.comments.filter((c) => c.status === 'approved').length;
    const unreadMessages = db.contactMessages.filter((m) => !m.isRead).length;

    res.json({
      totalPosts: db.posts.length,
      publishedPosts,
      draftPosts: db.posts.length - publishedPosts,
      totalCategories: db.categories.length,
      totalUsers: db.users.length,
      totalComments: db.comments.length,
      approvedComments,
      unreadMessages,
      totalMessages: db.contactMessages.length,
      totalViews,
    });
  });

  app.get('/api/admin/posts', requireAdmin, (_req, res) => {
    const db = loadDb();
    const posts = enrichPosts(db, db.posts).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json(posts);
  });

  app.post('/api/admin/posts', requireAdmin, (req, res) => {
    const db = loadDb();
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const featuredImage = sanitizeImageUrl(
      typeof req.body?.featuredImage === 'string' ? req.body.featuredImage : ''
    );
    const categoryId = Number(req.body?.categoryId);
    const authorId = Number(req.body?.authorId) || db.users[0]?.id || 1;
    const status = req.body?.status === 'draft' ? 'draft' : 'published';
    const isFeatured = Boolean(req.body?.isFeatured);

    if (title.length < 3 || title.length > 180) {
      res.status(400).json({ error: 'Post title must be 3–180 characters.' });
      return;
    }
    if (content.length < 20) {
      res.status(400).json({ error: 'Post content must be at least 20 characters.' });
      return;
    }
    if (!db.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }

    let baseSlug = slugify(typeof req.body?.slug === 'string' && req.body.slug.trim() ? req.body.slug : title);
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (db.posts.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }

    if (isFeatured) {
      db.posts.forEach((p) => {
        p.isFeatured = false;
      });
    }

    const now = new Date().toISOString();
    const newPost: PostRecord = {
      id: db.nextIds.posts++,
      title,
      slug: uniqueSlug,
      excerpt: excerpt || content.slice(0, 160).trim() + '...',
      content,
      featuredImage,
      categoryId,
      authorId,
      status,
      isFeatured,
      readTimeMinutes: estimateReadTime(content),
      views: 0,
      createdAt: now,
      updatedAt: now,
    };

    db.posts.push(newPost);
    saveDb(db);
    res.status(201).json(enrichPosts(db, [newPost])[0]);
  });

  app.put('/api/admin/posts/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    const index = db.posts.findIndex((p) => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }

    const existing = db.posts[index];
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : existing.title;
    const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : existing.excerpt;
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : existing.content;
    const featuredImage =
      typeof req.body?.featuredImage === 'string'
        ? sanitizeImageUrl(req.body.featuredImage)
        : existing.featuredImage;
    const categoryId = req.body?.categoryId !== undefined ? Number(req.body.categoryId) : existing.categoryId;
    const authorId = req.body?.authorId !== undefined ? Number(req.body.authorId) : existing.authorId;
    const status = req.body?.status === 'draft' ? 'draft' : req.body?.status === 'published' ? 'published' : existing.status;
    const isFeatured = req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : existing.isFeatured;

    if (title.length < 3) {
      res.status(400).json({ error: 'Title must be at least 3 characters.' });
      return;
    }
    if (!db.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'Invalid category.' });
      return;
    }

    if (isFeatured) {
      db.posts.forEach((p) => {
        if (p.id !== id) p.isFeatured = false;
      });
    }

    db.posts[index] = {
      ...existing,
      title,
      excerpt: excerpt || content.slice(0, 160).trim() + '...',
      content,
      featuredImage,
      categoryId,
      authorId,
      status,
      isFeatured,
      readTimeMinutes: estimateReadTime(content),
      updatedAt: new Date().toISOString(),
    };

    saveDb(db);
    res.json(enrichPosts(db, [db.posts[index]])[0]);
  });

  app.delete('/api/admin/posts/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    const before = db.posts.length;
    db.posts = db.posts.filter((p) => p.id !== id);
    if (db.posts.length === before) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    db.comments = db.comments.filter((c) => c.postId !== id);
    saveDb(db);
    res.json({ success: true });
  });

  // Secure Image Upload endpoint (validates MIME, magic bytes, extension, size, and path confinement)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Invalid image payload. Allowed formats: JPEG, PNG, WebP.' });
      return;
    }

    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be under 4 MB.' });
      return;
    }

    // Magic byte verification
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    let ext = '';
    if (mimeType === 'image/jpeg' && isJpeg) ext = 'jpg';
    else if (mimeType === 'image/png' && isPng) ext = 'png';
    else if (mimeType === 'image/webp' && isWebp) ext = 'webp';
    else {
      res.status(400).json({ error: 'File contents do not match declared image type.' });
      return;
    }

    const safeName = `post_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, safeName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${safeName}` });
  });

  // --- Categories CRUD ---
  app.get('/api/admin/categories', requireAdmin, (_req, res) => {
    const db = loadDb();
    const result = db.categories.map((cat) => ({
      ...cat,
      postCount: db.posts.filter((p) => p.categoryId === cat.id).length,
    }));
    res.json(result);
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const db = loadDb();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    if (name.length < 2 || name.length > 60) {
      res.status(400).json({ error: 'Category name must be 2–60 characters.' });
      return;
    }

    const slug = slugify(name);
    if (db.categories.some((c) => c.slug === slug)) {
      res.status(409).json({ error: 'A category with this name already exists.' });
      return;
    }

    const category: CategoryRecord = {
      id: db.nextIds.categories++,
      name,
      slug,
      description: description || `${name} articles and engineering guides.`,
      createdAt: new Date().toISOString(),
    };
    db.categories.push(category);
    saveDb(db);
    res.status(201).json({ ...category, postCount: 0 });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    const index = db.categories.findIndex((c) => c.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : db.categories[index].name;
    const description =
      typeof req.body?.description === 'string'
        ? req.body.description.trim()
        : db.categories[index].description;

    if (name.length < 2) {
      res.status(400).json({ error: 'Category name must be at least 2 characters.' });
      return;
    }

    db.categories[index] = {
      ...db.categories[index],
      name,
      slug: slugify(name),
      description,
    };
    saveDb(db);
    res.json({
      ...db.categories[index],
      postCount: db.posts.filter((p) => p.categoryId === id).length,
    });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    if (db.posts.some((p) => p.categoryId === id)) {
      res.status(409).json({
        error: 'Cannot delete category while posts are assigned to it. Reassign posts first.',
      });
      return;
    }
    const before = db.categories.length;
    db.categories = db.categories.filter((c) => c.id !== id);
    if (db.categories.length === before) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    saveDb(db);
    res.json({ success: true });
  });

  // --- Users CRUD ---
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const db = loadDb();
    res.json(db.users);
  });

  app.post('/api/admin/users', requireAdmin, (req, res) => {
    const db = loadDb();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const role =
      req.body?.role === 'editor' || req.body?.role === 'author' || req.body?.role === 'reader'
        ? req.body.role
        : 'author';
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Name must be 2–80 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }

    const newUser: UserRecord = {
      id: db.nextIds.users++,
      name,
      email,
      role,
      status: 'active',
      bio: bio || 'Contributor at Inkwell CS.',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);
    res.status(201).json(newUser);
  });

  app.put('/api/admin/users/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    const index = db.users.findIndex((u) => u.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const existing = db.users[index];
    const role =
      req.body?.role === 'editor' || req.body?.role === 'author' || req.body?.role === 'reader'
        ? req.body.role
        : existing.role;
    const status =
      req.body?.status === 'active' || req.body?.status === 'inactive'
        ? req.body.status
        : existing.status;

    db.users[index] = {
      ...existing,
      name: typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim() : existing.name,
      role,
      status,
      bio: typeof req.body?.bio === 'string' ? req.body.bio.trim() : existing.bio,
    };
    saveDb(db);
    res.json(db.users[index]);
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    if (db.posts.some((p) => p.authorId === id)) {
      res.status(409).json({ error: 'Cannot delete author with existing blog posts.' });
      return;
    }
    db.users = db.users.filter((u) => u.id !== id);
    saveDb(db);
    res.json({ success: true });
  });

  // --- Comments Moderation ---
  app.get('/api/admin/comments', requireAdmin, (_req, res) => {
    const db = loadDb();
    const postMap = new Map(db.posts.map((p) => [p.id, p.title]));
    const comments = db.comments
      .map((c) => ({
        ...c,
        postTitle: postMap.get(c.postId) ?? 'Deleted Post',
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(comments);
  });

  app.put('/api/admin/comments/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    const index = db.comments.findIndex((c) => c.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }
    const status = req.body?.status === 'hidden' ? 'hidden' : 'approved';
    db.comments[index].status = status;
    saveDb(db);
    res.json(db.comments[index]);
  });

  app.delete('/api/admin/comments/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    db.comments = db.comments.filter((c) => c.id !== id);
    saveDb(db);
    res.json({ success: true });
  });

  // --- Contact Messages ---
  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    const db = loadDb();
    const messages = [...db.contactMessages].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json(messages);
  });

  app.put('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    const index = db.contactMessages.findIndex((m) => m.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    db.contactMessages[index].isRead = Boolean(req.body?.isRead);
    saveDb(db);
    res.json(db.contactMessages[index]);
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const id = Number(req.params.id);
    db.contactMessages = db.contactMessages.filter((m) => m.id !== id);
    saveDb(db);
    res.json({ success: true });
  });

  // --- Website Content Manager ---
  app.put('/api/admin/site-content', requireAdmin, (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    const fields: (keyof SiteContentRecord)[] = [
      'siteTitle',
      'heroEyebrow',
      'heroTitle',
      'heroSubtitle',
      'aboutHeading',
      'aboutLead',
      'aboutBody',
      'contactEmail',
      'contactPhone',
      'contactAddress',
      'footerText',
    ];
    for (const key of fields) {
      if (typeof body[key] === 'string' && body[key].trim()) {
        db.siteContent[key] = body[key].trim();
      }
    }
    saveDb(db);
    res.json(db.siteContent);
  });

  // --- Change Admin Password ---
  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    const db = loadDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(400).json({
        error: 'Password is managed via the ADMIN_PASSCODE environment secret.',
      });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!db.admin.passwordHash || !verifyPassword(currentPassword, db.admin.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    db.admin.passwordHash = hashPassword(newPassword);
    saveDb(db);
    res.json({ success: true });
  });

  // --- Vite / Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
