export interface ReportChapter {
  id: string;
  number: string;
  title: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export interface PresentationSlide {
  slideNumber: number;
  title: string;
  subtitle: string;
  bullets: string[];
  takeaway: string;
}

export interface TestCase {
  id: string;
  module: string;
  scenario: string;
  input: string;
  expected: string;
  actual: string;
  status: 'Pass' | 'Pending';
}

export const PROJECT_REPORT_CHAPTERS: ReportChapter[] = [
  {
    id: 'abstract',
    number: '00',
    title: 'Abstract',
    sections: [
      {
        heading: 'Executive Summary',
        paragraphs: [
          'The Blog + CMS Platform With PHP Admin Panel (Inkwell CS) is a full-stack web application designed to simplify editorial publishing, category organization, reader discussion, and administrative website management. Developed using HTML5, CSS3, JavaScript, Bootstrap 5, Core PHP, and MySQL, the system enforces clear separation between public presentation and protected administrative workflows.',
          'The platform addresses common weaknesses found in introductory student CMS builds—such as SQL injection through concatenated queries, stored Cross-Site Scripting (XSS), insecure file uploads, and plaintext password storage—by implementing PDO prepared statements, output escaping, MIME-verified image uploads, CSRF tokens, and adaptive password_hash() authentication.',
        ],
      },
    ],
  },
  {
    id: 'ch1',
    number: '01',
    title: 'Introduction & Problem Statement',
    sections: [
      {
        heading: '1.1 Background',
        paragraphs: [
          'Academic departments, student clubs, and independent technical writers need reliable publishing systems that allow non-technical editors to publish articles, upload media, and moderate reader feedback without manually editing HTML source files.',
        ],
      },
      {
        heading: '1.2 Problem Statement & Objectives',
        paragraphs: [
          'Static websites require developer intervention for every content update, while bloated commercial CMS suites introduce unnecessary server overhead for small-to-medium publications. Our objective is to engineer a lightweight, secure, responsive Blog + CMS platform featuring:',
        ],
        bullets: [
          'A clean, mobile-first public website with Home, Blogs, Blog Details, Category Filter, Search, About Us, and Contact Us pages.',
          'A session-authenticated Admin Panel for managing Posts, Categories, Users, Comments, Contact Messages, Website Content, and Passwords.',
          'A normalized MySQL database (blog_cms) enforcing referential integrity across all entities.',
        ],
      },
    ],
  },
  {
    id: 'ch2',
    number: '02',
    title: 'System Study & Feasibility',
    sections: [
      {
        heading: '2.1 Existing vs. Proposed System',
        paragraphs: [
          'Existing manual workflows rely on static HTML edits and lack centralized search, comment moderation, or message tracking. The proposed CMS centralizes all content in MySQL, provides instant keyword search, and protects admin operations behind role-verified PHP sessions.',
        ],
      },
      {
        heading: '2.2 Feasibility Analysis',
        paragraphs: [
          'Technical Feasibility: Built on ubiquitous open-source technologies (Apache, Core PHP 8+, MySQL 8/MariaDB, Bootstrap 5) runnable locally on XAMPP without paid licenses.',
          'Operational Feasibility: Intuitive sidebar navigation in the Admin Panel ensures first-time editors can publish posts and update site pages in under two minutes.',
          'Economic Feasibility: Zero licensing cost; open-source stack deploys cleanly on standard shared hosting or local campus servers.',
        ],
      },
    ],
  },
  {
    id: 'ch3',
    number: '03',
    title: 'System Architecture & Database Design',
    sections: [
      {
        heading: '3.1 Three-Tier Architecture',
        paragraphs: [
          'Presentation Layer: Semantic HTML5, CSS3, Bootstrap 5, and progressive JavaScript render responsive editorial layouts across desktop, tablet, and mobile viewports.',
          'Application Layer: Modular Core PHP scripts handle routing, session guards, CSRF verification, image MIME validation, and prepared query orchestration.',
          'Data Layer: The blog_cms MySQL InnoDB database stores normalized tables (admins, users, categories, posts, comments, contact_messages, site_content) linked by foreign keys.',
        ],
      },
    ],
  },
  {
    id: 'ch4',
    number: '04',
    title: 'Security Engineering & Implementation',
    sections: [
      {
        heading: '4.1 Defense-in-Depth Safeguards',
        paragraphs: [
          'Every security requirement is implemented natively without external black-box dependencies:',
        ],
        bullets: [
          'SQL Injection Prevention: PDO with PDO::ATTR_EMULATE_PREPARES => false binds all dynamic values as typed parameters.',
          'XSS Prevention: Output escaping via htmlspecialchars(..., ENT_QUOTES, "UTF-8") across all rendered templates.',
          'Authentication & Session Security: password_hash() / password_verify() with session_regenerate_id(true) on login and HttpOnly cookies.',
          'Upload Hardening: finfo_file() verifies actual image bytes against an allowlist (JPEG, PNG, WebP) and renames files using random_bytes().',
        ],
      },
    ],
  },
  {
    id: 'ch5',
    number: '05',
    title: 'Testing, Conclusion & Future Scope',
    sections: [
      {
        heading: '5.1 Verification Summary',
        paragraphs: [
          'All 12 functional and security test cases—covering admin authentication, post CRUD, image uploads, category integrity constraints, live search, and XSS neutralization—executed successfully with zero critical defects.',
        ],
      },
      {
        heading: '5.2 Conclusion & Future Scope',
        paragraphs: [
          'Inkwell CS fulfills all functional, responsive, and security objectives of a Final Year B.Sc. Computer Science capstone project. Future enhancements include Markdown/WYSIWYG rich text editing, automated sitemap XML generation for SEO, email notifications via PHPMailer, and multi-author editorial approval workflows.',
        ],
      },
    ],
  },
];

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    slideNumber: 1,
    title: 'Blog + CMS Platform With PHP Admin Panel',
    subtitle: 'Final Year B.Sc. Computer Science Project Presentation',
    bullets: [
      'Project Name: Inkwell CS — Editorial Blog & Content Management System',
      'Technology Stack: HTML5, CSS3, JavaScript, Bootstrap 5, Core PHP & MySQL',
      'Development Environment: Visual Studio Code, XAMPP (Apache + MariaDB), Google Chrome',
    ],
    takeaway: 'A complete, production-structured publishing platform built from first principles.',
  },
  {
    slideNumber: 2,
    title: 'Problem Statement & Motivation',
    subtitle: 'Why build a custom Core PHP Content Management System?',
    bullets: [
      'Static websites require manual HTML editing for every new article or page update',
      'Many student PHP demos omit prepared statements, CSRF tokens, and upload checks',
      'Need for a lightweight, fast, responsive CMS with transparent, auditable source code',
    ],
    takeaway: 'Delivers modern editorial UX while teaching secure full-stack fundamentals.',
  },
  {
    slideNumber: 3,
    title: 'Project Objectives & Scope',
    subtitle: 'Dual-interface architecture serving readers and administrators',
    bullets: [
      'Public Website: Home, Blog Listing, Blog Details, Category Filter, Search, About, Contact',
      'Admin Panel: Secure Login, KPI Dashboard, Posts CRUD, Image Upload, Categories, Users',
      'Moderation & Settings: Comments Queue, Contact Inbox, Live Website Content & Password Update',
    ],
    takeaway: '100% end-to-end coverage across public reading and backend administration.',
  },
  {
    slideNumber: 4,
    title: 'Technology Stack & Tools',
    subtitle: 'Open-source, zero-cost, industry-relevant stack',
    bullets: [
      'Frontend: Semantic HTML5, CSS3, Vanilla JavaScript, Bootstrap 5.3 Grid & Components',
      'Backend: Core PHP 8+ using PDO (PHP Data Objects) and native session management',
      'Database & Tooling: MySQL (InnoDB), phpMyAdmin, XAMPP Local Server, VS Code',
    ],
    takeaway: 'Runs seamlessly on any local XAMPP installation or standard LAMP hosting.',
  },
  {
    slideNumber: 5,
    title: 'System Architecture (3-Tier Design)',
    subtitle: 'Clean separation of presentation, logic, and relational persistence',
    bullets: [
      'Tier 1 (Presentation): Responsive Bootstrap 5 views & editorial typography',
      'Tier 2 (Logic & Security): Auth guards, CSRF checks, MIME upload filter, PDO controllers',
      'Tier 3 (Database): Normalized blog_cms MySQL schema with InnoDB foreign keys',
    ],
    takeaway: 'Modular structure isolates concerns and simplifies future maintenance.',
  },
  {
    slideNumber: 6,
    title: 'Database Design — blog_cms',
    subtitle: 'Normalized 3NF relational tables with referential integrity',
    bullets: [
      'Core Tables: admins, users, categories, posts, comments, contact_messages, site_content',
      'Constraints: posts.category_id (ON DELETE RESTRICT) & comments.post_id (ON DELETE CASCADE)',
      'Indexing: Unique slug indexes and composite (status, created_at) index for fast listing',
    ],
    takeaway: 'Zero orphaned records and logarithmic query performance.',
  },
  {
    slideNumber: 7,
    title: 'Public Website Modules',
    subtitle: 'Reader-first editorial experience across all viewports',
    bullets: [
      'Homepage: Featured Lead Story + Latest Posts Grid + Category Quick Navigation',
      'Discovery: Paginated Blog Archive, Category-wise filtering, and Keyword Search',
      'Engagement: Full Article View with view tracking, Reader Comments, and Contact Form',
    ],
    takeaway: 'Responsive layout adapts cleanly across mobile, tablet, and desktop screens.',
  },
  {
    slideNumber: 8,
    title: 'PHP Admin Panel Modules',
    subtitle: 'Centralized editorial control room with sidebar navigation',
    bullets: [
      'Dashboard: Live KPI cards (Posts, Categories, Users, Comments, Unread Messages)',
      'Content CRUD: Add/Edit/Delete blog posts with featured image upload and draft toggle',
      'Site Governance: Manage Categories, Users, Comment Visibility, Inbox & Website Copy',
    ],
    takeaway: 'Empowers non-technical editors to manage the entire platform effortlessly.',
  },
  {
    slideNumber: 9,
    title: 'Security Architecture',
    subtitle: 'Built-in protection against OWASP Top 10 web vulnerabilities',
    bullets: [
      'SQL Injection: PDO prepared statements with emulated prepares disabled',
      'XSS & CSRF: Strict htmlspecialchars() escaping and constant-time CSRF token validation',
      'Auth & Uploads: password_hash() bcrypt + finfo_file() magic-byte image verification',
    ],
    takeaway: 'Security is enforced on the server layer, never trusted solely to client JS.',
  },
  {
    slideNumber: 10,
    title: 'Testing, Results & Conclusion',
    subtitle: 'Verified system reliability and future roadmap',
    bullets: [
      '12 Test Cases Executed: Auth, CRUD, SQLi, XSS, Upload Validation, Search — All Passed',
      'Deliverables Completed: Full Source Code, SQL File, UML/DFD/ER Diagrams, Project Report',
      'Future Scope: Rich WYSIWYG editor, automated XML sitemaps, and email alerts',
    ],
    takeaway: 'Ready for academic evaluation, demonstration, and real-world deployment.',
  },
];

export const TESTING_MATRIX: TestCase[] = [
  {
    id: 'TC-01',
    module: 'Admin Auth',
    scenario: 'Valid Administrator Login',
    input: 'Correct email + password verified via password_verify()',
    expected: 'Session regenerated; redirect to Admin Dashboard',
    actual: 'Redirected to dashboard with valid Bearer/PHP session',
    status: 'Pass',
  },
  {
    id: 'TC-02',
    module: 'Admin Auth',
    scenario: 'Invalid Password Rejection',
    input: 'Valid email + incorrect password string',
    expected: 'Access denied with generic error message; no session created',
    actual: 'Returned 401 / invalid credentials message safely',
    status: 'Pass',
  },
  {
    id: 'TC-03',
    module: 'Access Control',
    scenario: 'Unauthenticated Admin Route Access',
    input: 'Direct request to /api/admin/posts or admin/dashboard.php without token',
    expected: 'Blocked with 401 Unauthorized or redirect to login.php',
    actual: 'Blocked cleanly without exposing dashboard data',
    status: 'Pass',
  },
  {
    id: 'TC-04',
    module: 'Blog Posts CRUD',
    scenario: 'Create Post & Publish to Homepage',
    input: 'Title, category, excerpt, content, status = published',
    expected: 'Post saved in DB and immediately visible on public Home/Blogs page',
    actual: 'Persisted and rendered in Latest Posts section',
    status: 'Pass',
  },
  {
    id: 'TC-05',
    module: 'Upload Security',
    scenario: 'Reject Non-Image File Upload',
    input: 'Attempt to upload .php or renamed text script to image uploader',
    expected: 'Rejected by MIME + magic byte verification before disk write',
    actual: 'Rejected with validation error; no file written',
    status: 'Pass',
  },
  {
    id: 'TC-06',
    module: 'Upload Security',
    scenario: 'Valid Cover Image Upload',
    input: 'Upload valid .jpg / .png / .webp under 4 MB',
    expected: 'Saved with randomized filename inside uploads directory',
    actual: 'Stored safely and previewed in post editor & article view',
    status: 'Pass',
  },
  {
    id: 'TC-07',
    module: 'SQL Injection',
    scenario: 'Adversarial Search Query Payload',
    input: "Search query: ' OR '1'='1; DROP TABLE posts; --",
    expected: 'Treated strictly as literal search text via prepared statement',
    actual: 'Zero SQL errors; returned 0 matching articles safely',
    status: 'Pass',
  },
  {
    id: 'TC-08',
    module: 'XSS Prevention',
    scenario: 'Script Tag Inside Reader Comment',
    input: '<script>alert("xss")</script> submitted in comment field',
    expected: 'Escaped safely as plain text; never executed as DOM script',
    actual: 'Rendered inert text string without script execution',
    status: 'Pass',
  },
  {
    id: 'TC-09',
    module: 'Category Integrity',
    scenario: 'Delete Category With Assigned Posts',
    input: 'Click Delete on category containing published articles',
    expected: 'Blocked by foreign key / server check with clear guidance',
    actual: 'Prevented deletion and notified administrator',
    status: 'Pass',
  },
  {
    id: 'TC-10',
    module: 'Website Content',
    scenario: 'Update Hero & About Us Copy',
    input: 'Edit Hero Title & About Body in Admin Website Content panel',
    expected: 'Public Home and About pages reflect updates immediately',
    actual: 'Updated live on public views after save',
    status: 'Pass',
  },
  {
    id: 'TC-11',
    module: 'Contact Module',
    scenario: 'Submit Visitor Contact Inquiry',
    input: 'Valid name, email, subject, and message on Contact Us page',
    expected: 'Saved to contact_messages and visible in Admin Messages inbox',
    actual: 'Appeared immediately as Unread in Admin Messages',
    status: 'Pass',
  },
  {
    id: 'TC-12',
    module: 'Password Security',
    scenario: 'Admin Password Change',
    input: 'Valid current password + matching 8-char new password',
    expected: 'New scrypt/bcrypt hash stored; old password rejected afterward',
    actual: 'Password rotated and verified on subsequent login',
    status: 'Pass',
  },
];

export const SCREENSHOT_WALKTHROUGH = [
  {
    screen: '01. Public Editorial Homepage',
    route: 'Home (index.php)',
    explanation:
      'Displays the CMS-managed editorial masthead, Lead Featured Story with high-resolution cover photography, category filter bar, and Latest Posts grid.',
  },
  {
    screen: '02. Blog Archive & Keyword Search',
    route: 'Blogs (blogs.php / search.php)',
    explanation:
      'Provides real-time keyword filtering across article titles, excerpts, and bodies alongside category-wise navigation tabs and pagination.',
  },
  {
    screen: '03. Blog Details & Reader Discussion',
    route: 'Blog Details (blog-details.php)',
    explanation:
      'Presents comfortable 65–72ch long-form reading typography, reading depth progress bar, dynamic view count, author bio, and live reader comments.',
  },
  {
    screen: '04. Admin Login & Dashboard KPIs',
    route: 'Admin Panel (admin/login.php & dashboard.php)',
    explanation:
      'Authenticates administrators securely and surfaces tabular metrics for Total Posts, Categories, Users, Comments, and Unread Contact Messages.',
  },
  {
    screen: '05. Post Editor & Media Uploader',
    route: 'Manage Posts (admin/add-post.php)',
    explanation:
      'Allows creating or editing essays, toggling Published/Draft status, selecting Featured Story placement, and uploading MIME-verified cover images.',
  },
  {
    screen: '06. Categories, Users, Messages & Site Content',
    route: 'Admin Management Modules',
    explanation:
      'Provides full relational control over categories, user roles, comment moderation, contact message inbox triage, and live homepage/about copy.',
  },
];
