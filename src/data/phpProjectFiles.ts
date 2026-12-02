import { PhpProjectFile } from '../types';

export const PHP_PROJECT_FILES: PhpProjectFile[] = [
  {
    path: 'database/blog_cms.sql',
    language: 'sql',
    module: 'Database',
    description: 'Complete MySQL database schema for blog_cms with primary keys, foreign keys, indexes, and sample data.',
    code: `-- ============================================================
-- Blog + CMS Platform With PHP Admin Panel
-- Database Name: blog_cms
-- Engine: InnoDB | Charset: utf8mb4
-- ============================================================

CREATE DATABASE IF NOT EXISTS blog_cms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE blog_cms;

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Users Table (Authors, Editors, Readers)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('editor', 'author', 'reader') NOT NULL DEFAULT 'author',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  bio TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Posts Table
CREATE TABLE IF NOT EXISTS posts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content LONGTEXT NOT NULL,
  featured_image VARCHAR(255) NULL,
  category_id INT UNSIGNED NOT NULL,
  author_id INT UNSIGNED NOT NULL,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  views INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_posts_status_date (status, created_at),
  CONSTRAINT fk_posts_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_posts_author
    FOREIGN KEY (author_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. Comments Table
CREATE TABLE IF NOT EXISTS comments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  post_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  author_name VARCHAR(100) NOT NULL,
  author_email VARCHAR(150) NOT NULL,
  content TEXT NOT NULL,
  status ENUM('approved', 'hidden') NOT NULL DEFAULT 'approved',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_comments_post (post_id),
  CONSTRAINT fk_comments_post
    FOREIGN KEY (post_id) REFERENCES posts(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_comments_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 6. Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 7. Website Content Settings Table (For Manage Website Content)
CREATE TABLE IF NOT EXISTS site_content (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  site_title VARCHAR(120) NOT NULL,
  hero_eyebrow VARCHAR(150) NOT NULL,
  hero_title VARCHAR(255) NOT NULL,
  hero_subtitle TEXT NOT NULL,
  about_heading VARCHAR(255) NOT NULL,
  about_body LONGTEXT NOT NULL,
  contact_email VARCHAR(150) NOT NULL,
  contact_phone VARCHAR(50) NOT NULL,
  contact_address VARCHAR(255) NOT NULL,
  footer_text VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- ============================================================
-- SAMPLE SEED DATA
-- Default XAMPP Admin Login: admin@inkwellcs.edu / Admin@123
-- (Password hashed using PHP password_hash('Admin@123', PASSWORD_DEFAULT))
-- ============================================================

INSERT INTO admins (name, email, password) VALUES
('Department Editorial Admin', 'admin@inkwellcs.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT INTO users (name, email, password, role, status, bio) VALUES
('Aarav Kulkarni', 'aarav.k@inkwellcs.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'editor', 'active', 'Final Year B.Sc. CS researcher focused on relational databases and PHP architecture.'),
('Meera Deshmukh', 'meera.d@inkwellcs.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'author', 'active', 'Writes about secure session management and OWASP defenses.'),
('Rohan Nair', 'rohan.n@inkwellcs.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'author', 'active', 'Systems programming enthusiast exploring caching layers and query planners.');

INSERT INTO categories (name, slug, description) VALUES
('Systems & Architecture', 'systems-architecture', 'Distributed systems, memory models, and clean backend architecture.'),
('Database Engineering', 'database-engineering', 'Relational modeling, indexing, PDO prepared queries, and ACID guarantees.'),
('Web Security', 'web-security', 'Authentication design, XSS prevention, CSRF protection, and upload hardening.'),
('Software Craft', 'software-craft', 'Testing discipline, readable APIs, and engineering methodologies.');

INSERT INTO posts (title, slug, excerpt, content, featured_image, category_id, author_id, status, is_featured, views) VALUES
('Designing Normalized Relational Schemas for Content Management Platforms',
 'designing-normalized-relational-schemas-for-cms',
 'How third normal form, foreign-key cascade rules, and composite indexes eliminate redundant state in PHP and MySQL publishing systems.',
 'Every durable Content Management System begins in the Entity-Relationship model. By normalizing the schema into admins, users, categories, posts, comments, and contact_messages, each fact lives in one authoritative table.\n\nForeign key constraints turn business rules into structural guarantees. Linking posts.category_id with ON DELETE RESTRICT prevents accidental deletion of active categories, while comments.post_id with ON DELETE CASCADE cleans up dependent comments automatically.\n\nWhen paired with PDO prepared statements and strict server-side validation, a normalized MySQL schema becomes the backbone of a reliable publishing platform.',
 'assets/uploads/sample-schema.jpg', 2, 1, 'published', 1, 418),

('Anatomy of Prepared Statements: Stopping SQL Injection at the Protocol Layer',
 'anatomy-of-prepared-statements-stopping-sql-injection',
 'Why string interpolation fails under adversarial input and how parameterized PDO queries separate SQL syntax trees from untrusted user data.',
 'SQL Injection occurs when user input is concatenated directly into SQL strings. Prepared statements solve this at the database protocol level.\n\nWhen PHP sends a parameterized template via PDO::prepare(), MySQL parses and compiles the execution plan before any user value arrives. Always disable PDO::ATTR_EMULATE_PREPARES so native binary preparation is enforced.',
 'assets/uploads/sample-pdo.jpg', 3, 2, 'published', 0, 312),

('Session Hardening & Adaptive Password Hashing in Modern PHP',
 'session-hardening-and-adaptive-password-hashing',
 'Understanding why password_hash(), session_regenerate_id(), and CSRF tokens form the essential triad of administrative security.',
 'PHP password_hash() wraps bcrypt with automatic per-password random salts. During login, password_verify() performs constant-time comparison.\n\nCalling session_regenerate_id(true) upon login defeats session fixation attacks, while HttpOnly and SameSite flags protect session cookies.',
 'assets/uploads/sample-security.jpg', 3, 2, 'published', 0, 289);

INSERT INTO comments (post_id, user_id, author_name, author_email, content, status) VALUES
(1, NULL, 'Prof. Vikram Joshi', 'v.joshi@csdept.edu', 'Excellent breakdown of ON DELETE RESTRICT vs CASCADE.', 'approved'),
(2, NULL, 'Sneha Patel', 'sneha.p@student.edu', 'Disabling PDO::ATTR_EMULATE_PREPARES is such an important best practice!', 'approved');

INSERT INTO contact_messages (name, email, subject, message, is_read) VALUES
('Dr. Priya Nair', 'priya.nair@university.edu', 'Final Year Project Viva Schedule', 'Please bring the ER diagram, DFD, and testing matrix to Friday viva.', 0);

INSERT INTO site_content (id, site_title, hero_eyebrow, hero_title, hero_subtitle, about_heading, about_body, contact_email, contact_phone, contact_address, footer_text) VALUES
(1,
 'Inkwell CS',
 'Computer Science & Engineering Journal',
 'Clear writing on systems, databases, and software craft.',
 'An editorial Blog & Content Management System engineered with Core PHP, MySQL, and Bootstrap 5.',
 'Built for rigorous learning and lasting editorial clarity.',
 'Inkwell CS bridges clean editorial publishing with transparent full-stack engineering as a complete B.Sc. Computer Science Final Year Project.',
 'editorial@inkwellcs.edu',
 '+91 20 2560 4410',
 'Department of Computer Science, Academic Block B, Pune 411007',
 '© 2026 Inkwell CS — Blog + CMS Platform With PHP Admin Panel.');
`,
  },
  {
    path: 'config/db.php',
    language: 'php',
    module: 'Core Config',
    description: 'Secure PDO MySQL connection plus XSS escaping, CSRF token, and slug helper functions.',
    code: `<?php
/**
 * Database Connection & Global Security Helpers
 * Location: config/db.php
 */

declare(strict_types=1);

define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'blog_cms');
define('DB_USER', 'root');
define('DB_PASS', ''); // Default XAMPP MySQL password is empty

try {
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false, // Enforce real native prepared statements
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    exit('Database connection failed. Please verify MySQL is running in XAMPP.');
}

/**
 * Escape HTML output to prevent XSS attacks.
 */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Generate or retrieve a per-session CSRF token.
 */
function csrf_token(): string
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Validate submitted CSRF token using constant-time comparison.
 */
function verify_csrf(?string $token): bool
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (empty($_SESSION['csrf_token']) || empty($token)) {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Generate URL-friendly slug from title or category name.
 */
function create_slug(string $text): string
{
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9\\s-]/', '', $slug) ?? '';
    $slug = preg_replace('/[\\s-]+/', '-', $slug) ?? '';
    return trim($slug, '-') ?: 'post-' . time();
}

/**
 * Fetch global website settings row.
 */
function get_site_content(PDO $pdo): array
{
    $stmt = $pdo->query('SELECT * FROM site_content WHERE id = 1 LIMIT 1');
    return $stmt->fetch() ?: [
        'site_title'      => 'Inkwell CS',
        'hero_eyebrow'    => 'Computer Science Journal',
        'hero_title'      => 'Clear writing on systems & software craft.',
        'hero_subtitle'   => 'A complete Blog + CMS Platform built with Core PHP & MySQL.',
        'about_heading'   => 'About Inkwell CS',
        'about_body'      => 'Built as a Final Year B.Sc. Computer Science Project.',
        'contact_email'   => 'editorial@inkwellcs.edu',
        'contact_phone'   => '+91 20 2560 4410',
        'contact_address' => 'Department of Computer Science',
        'footer_text'     => '© 2026 Inkwell CS',
    ];
}
`,
  },
  {
    path: 'includes/auth.php',
    language: 'php',
    module: 'Security & Auth',
    description: 'Session bootstrap and admin authentication guards.',
    code: `<?php
/**
 * Admin Session & Authentication Guard
 * Location: includes/auth.php
 */

declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function is_admin_logged_in(): bool
{
    return !empty($_SESSION['admin_id']) && !empty($_SESSION['admin_email']);
}

function require_admin(): void
{
    if (!is_admin_logged_in()) {
        header('Location: login.php');
        exit;
    }
}

function current_admin(): array
{
    return [
        'id'    => $_SESSION['admin_id'] ?? 0,
        'name'  => $_SESSION['admin_name'] ?? 'Admin',
        'email' => $_SESSION['admin_email'] ?? '',
    ];
}
`,
  },
  {
    path: 'includes/header.php',
    language: 'php',
    module: 'Public Layout',
    description: 'Responsive Bootstrap 5 header navigation with search bar.',
    code: `<?php
/**
 * Shared Public Header Template
 * Location: includes/header.php
 */
$site = $site ?? get_site_content($pdo);
$currentPage = basename($_SERVER['PHP_SELF']);
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($pageTitle ?? $site['site_title']) ?></title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="assets/css/style.css" rel="stylesheet">
</head>
<body class="bg-editorial text-dark d-flex flex-column min-vh-100">
<nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top py-3">
  <div class="container">
    <a class="navbar-brand fw-bold font-serif fs-4" href="index.php">
      <?= e($site['site_title']) ?>
    </a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="mainNav">
      <ul class="navbar-nav mx-auto gap-lg-3">
        <li class="nav-item">
          <a class="nav-link <?= $currentPage === 'index.php' ? 'active fw-semibold' : '' ?>" href="index.php">Home</a>
        </li>
        <li class="nav-item">
          <a class="nav-link <?= $currentPage === 'blogs.php' ? 'active fw-semibold' : '' ?>" href="blogs.php">Blogs</a>
        </li>
        <li class="nav-item">
          <a class="nav-link <?= $currentPage === 'about.php' ? 'active fw-semibold' : '' ?>" href="about.php">About Us</a>
        </li>
        <li class="nav-item">
          <a class="nav-link <?= $currentPage === 'contact.php' ? 'active fw-semibold' : '' ?>" href="contact.php">Contact</a>
        </li>
      </ul>
      <form class="d-flex me-lg-3 my-2 my-lg-0" action="search.php" method="GET">
        <input class="form-control form-control-sm me-2" type="search" name="q" placeholder="Search articles..." required>
        <button class="btn btn-outline-dark btn-sm" type="submit">Search</button>
      </form>
      <a href="admin/login.php" class="btn btn-dark btn-sm">Admin Panel</a>
    </div>
  </div>
</nav>
<main class="flex-grow-1">
`,
  },
  {
    path: 'includes/footer.php',
    language: 'php',
    module: 'Public Layout',
    description: 'Responsive Bootstrap 5 footer section with dynamic site links.',
    code: `<?php
/**
 * Shared Public Footer Template
 * Location: includes/footer.php
 */
$site = $site ?? get_site_content($pdo);
?>
</main>
<footer class="bg-white border-top py-5 mt-5">
  <div class="container">
    <div class="row gy-4 align-items-center">
      <div class="col-md-6">
        <h5 class="font-serif fw-bold mb-1"><?= e($site['site_title']) ?></h5>
        <p class="text-muted small mb-0"><?= e($site['footer_text']) ?></p>
      </div>
      <div class="col-md-6 text-md-end">
        <a href="index.php" class="text-decoration-none text-muted small me-3">Home</a>
        <a href="blogs.php" class="text-decoration-none text-muted small me-3">Blogs</a>
        <a href="about.php" class="text-decoration-none text-muted small me-3">About</a>
        <a href="contact.php" class="text-decoration-none text-muted small me-3">Contact</a>
        <a href="admin/login.php" class="text-decoration-none text-dark fw-semibold small">Admin Login</a>
      </div>
    </div>
  </div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="assets/js/main.js"></script>
</body>
</html>
`,
  },
  {
    path: 'index.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Home page displaying featured hero article, latest posts section, and category filters.',
    code: `<?php
require_once __DIR__ . '/config/db.php';

$site = get_site_content($pdo);
$pageTitle = $site['site_title'] . ' — Home';

// Fetch featured post
$featuredStmt = $pdo->query("
    SELECT p.*, c.name AS category_name, c.slug AS category_slug, u.name AS author_name
    FROM posts p
    JOIN categories c ON p.category_id = c.id
    JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published' AND p.is_featured = 1
    ORDER BY p.created_at DESC
    LIMIT 1
");
$featuredPost = $featuredStmt->fetch();

// Fetch latest 6 published posts
$latestStmt = $pdo->query("
    SELECT p.*, c.name AS category_name, c.slug AS category_slug, u.name AS author_name
    FROM posts p
    JOIN categories c ON p.category_id = c.id
    JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published'
    ORDER BY p.created_at DESC
    LIMIT 6
");
$latestPosts = $latestStmt->fetchAll();

// Fetch categories with post counts
$categories = $pdo->query("
    SELECT c.*, COUNT(p.id) AS post_count
    FROM categories c
    LEFT JOIN posts p ON p.category_id = c.id AND p.status = 'published'
    GROUP BY c.id
    ORDER BY c.name ASC
")->fetchAll();

require_once __DIR__ . '/includes/header.php';
?>

<section class="py-5 border-bottom bg-white">
  <div class="container">
    <p class="text-uppercase text-primary small fw-semibold tracking-wide mb-2"><?= e($site['hero_eyebrow']) ?></p>
    <h1 class="display-5 font-serif fw-bold mb-3" style="max-width: 780px;"><?= e($site['hero_title']) ?></h1>
    <p class="lead text-muted mb-4" style="max-width: 680px;"><?= e($site['hero_subtitle']) ?></p>
    <div class="d-flex flex-wrap gap-2">
      <a href="blogs.php" class="btn btn-dark px-4">Explore All Articles</a>
      <a href="about.php" class="btn btn-outline-secondary px-4">About This Project</a>
    </div>
  </div>
</section>

<?php if ($featuredPost): ?>
<section class="py-5">
  <div class="container">
    <div class="row g-4 align-items-center bg-white border rounded-3 p-3 p-md-4">
      <div class="col-lg-6">
        <img src="<?= e($featuredPost['featured_image'] ?: 'assets/uploads/default.jpg') ?>"
             alt="<?= e($featuredPost['title']) ?>"
             class="img-fluid rounded-2 w-100 object-fit-cover" style="max-height: 360px;">
      </div>
      <div class="col-lg-6">
        <div class="text-muted small mb-2">
          <span><?= e($featuredPost['category_name']) ?></span> &middot;
          <span><?= date('M d, Y', strtotime($featuredPost['created_at'])) ?></span> &middot;
          <span>By <?= e($featuredPost['author_name']) ?></span>
        </div>
        <h2 class="font-serif fw-bold mb-3"><?= e($featuredPost['title']) ?></h2>
        <p class="text-muted mb-4"><?= e($featuredPost['excerpt']) ?></p>
        <a href="blog-details.php?slug=<?= urlencode($featuredPost['slug']) ?>" class="btn btn-outline-dark">
          Read Featured Essay &rarr;
        </a>
      </div>
    </div>
  </div>
</section>
<?php endif; ?>

<section class="py-4">
  <div class="container">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <h2 class="font-serif fw-bold h3 mb-0">Latest Posts</h2>
      <div class="d-flex flex-wrap gap-2">
        <?php foreach ($categories as $cat): ?>
          <a href="category.php?slug=<?= urlencode($cat['slug']) ?>" class="btn btn-sm btn-outline-secondary">
            <?= e($cat['name']) ?> (<?= (int) $cat['post_count'] ?>)
          </a>
        <?php endforeach; ?>
      </div>
    </div>

    <div class="row g-4">
      <?php foreach ($latestPosts as $post): ?>
        <div class="col-md-6 col-lg-4">
          <article class="card h-100 border bg-white">
            <?php if (!empty($post['featured_image'])): ?>
              <img src="<?= e($post['featured_image']) ?>" class="card-img-top object-fit-cover" style="height: 200px;" alt="<?= e($post['title']) ?>">
            <?php endif; ?>
            <div class="card-body d-flex flex-column">
              <div class="small text-muted mb-2">
                <a href="category.php?slug=<?= urlencode($post['category_slug']) ?>" class="text-decoration-none text-primary fw-medium">
                  <?= e($post['category_name']) ?>
                </a>
                &middot; <?= date('M d, Y', strtotime($post['created_at'])) ?>
              </div>
              <h3 class="h5 font-serif fw-bold mb-2">
                <a href="blog-details.php?slug=<?= urlencode($post['slug']) ?>" class="text-decoration-none text-dark">
                  <?= e($post['title']) ?>
                </a>
              </h3>
              <p class="text-muted small flex-grow-1"><?= e($post['excerpt']) ?></p>
              <div class="pt-2 border-top d-flex justify-content-between align-items-center small text-muted">
                <span>By <?= e($post['author_name']) ?></span>
                <span><?= (int) $post['views'] ?> views</span>
              </div>
            </div>
          </article>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'blogs.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Paginated blog listing page displaying all published posts.',
    code: `<?php
require_once __DIR__ . '/config/db.php';

$site = get_site_content($pdo);
$pageTitle = 'All Articles — ' . $site['site_title'];

$perPage = 6;
$page = max(1, (int) ($_GET['page'] ?? 1));
$offset = ($page - 1) * $perPage;

$totalPosts = (int) $pdo->query("SELECT COUNT(*) FROM posts WHERE status = 'published'")->fetchColumn();
$totalPages = max(1, (int) ceil($totalPosts / $perPage));

$stmt = $pdo->prepare("
    SELECT p.*, c.name AS category_name, c.slug AS category_slug, u.name AS author_name
    FROM posts p
    JOIN categories c ON p.category_id = c.id
    JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published'
    ORDER BY p.created_at DESC
    LIMIT :limit OFFSET :offset
");
$stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$posts = $stmt->fetchAll();

require_once __DIR__ . '/includes/header.php';
?>

<div class="container py-5">
  <div class="mb-4 pb-3 border-bottom">
    <h1 class="font-serif fw-bold">Blog Archive</h1>
    <p class="text-muted mb-0">Showing <?= count($posts) ?> of <?= $totalPosts ?> published articles.</p>
  </div>

  <?php if (empty($posts)): ?>
    <div class="alert alert-light border">No articles have been published yet.</div>
  <?php else: ?>
    <div class="row g-4">
      <?php foreach ($posts as $post): ?>
        <div class="col-md-6 col-lg-4">
          <article class="card h-100 border bg-white">
            <?php if (!empty($post['featured_image'])): ?>
              <img src="<?= e($post['featured_image']) ?>" class="card-img-top object-fit-cover" style="height: 200px;" alt="<?= e($post['title']) ?>">
            <?php endif; ?>
            <div class="card-body d-flex flex-column">
              <div class="small text-muted mb-2">
                <?= e($post['category_name']) ?> &middot; <?= date('M d, Y', strtotime($post['created_at'])) ?>
              </div>
              <h2 class="h5 font-serif fw-bold">
                <a href="blog-details.php?slug=<?= urlencode($post['slug']) ?>" class="text-decoration-none text-dark">
                  <?= e($post['title']) ?>
                </a>
              </h2>
              <p class="text-muted small flex-grow-1"><?= e($post['excerpt']) ?></p>
              <a href="blog-details.php?slug=<?= urlencode($post['slug']) ?>" class="btn btn-sm btn-outline-dark align-self-start">Read More</a>
            </div>
          </article>
        </div>
      <?php endforeach; ?>
    </div>

    <?php if ($totalPages > 1): ?>
      <nav class="mt-5" aria-label="Blog pagination">
        <ul class="pagination justify-content-center">
          <?php for ($i = 1; $i <= $totalPages; $i++): ?>
            <li class="page-item <?= $i === $page ? 'active' : '' ?>">
              <a class="page-link" href="blogs.php?page=<?= $i ?>"><?= $i ?></a>
            </li>
          <?php endfor; ?>
        </ul>
      </nav>
    <?php endif; ?>
  <?php endif; ?>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'blog-details.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Single blog article view with view counter and secure PDO comment submission.',
    code: `<?php
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/auth.php';

$site = get_site_content($pdo);
$slug = trim($_GET['slug'] ?? '');

$stmt = $pdo->prepare("
    SELECT p.*, c.name AS category_name, c.slug AS category_slug, u.name AS author_name, u.bio AS author_bio
    FROM posts p
    JOIN categories c ON p.category_id = c.id
    JOIN users u ON p.author_id = u.id
    WHERE p.slug = ? AND p.status = 'published'
    LIMIT 1
");
$stmt->execute([$slug]);
$post = $stmt->fetch();

if (!$post) {
    http_response_code(404);
    exit('Article not found.');
}

// Increment view counter safely
$pdo->prepare('UPDATE posts SET views = views + 1 WHERE id = ?')->execute([$post['id']]);

$commentSuccess = '';
$commentError = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? '')) {
        $commentError = 'Invalid security token. Please refresh and try again.';
    } else {
        $authorName  = trim($_POST['author_name'] ?? '');
        $authorEmail = trim($_POST['author_email'] ?? '');
        $content     = trim($_POST['content'] ?? '');

        if (strlen($authorName) < 2 || !filter_var($authorEmail, FILTER_VALIDATE_EMAIL) || strlen($content) < 3) {
            $commentError = 'Please enter a valid name, email, and comment.';
        } else {
            $insert = $pdo->prepare("
                INSERT INTO comments (post_id, author_name, author_email, content, status)
                VALUES (?, ?, ?, ?, 'approved')
            ");
            $insert->execute([$post['id'], $authorName, $authorEmail, $content]);
            $commentSuccess = 'Your comment has been posted.';
        }
    }
}

$commentsStmt = $pdo->prepare("
    SELECT * FROM comments
    WHERE post_id = ? AND status = 'approved'
    ORDER BY created_at DESC
");
$commentsStmt->execute([$post['id']]);
$comments = $commentsStmt->fetchAll();

$pageTitle = $post['title'] . ' — ' . $site['site_title'];
require_once __DIR__ . '/includes/header.php';
?>

<article class="container py-5" style="max-width: 820px;">
  <div class="text-muted small mb-2">
    <a href="category.php?slug=<?= urlencode($post['category_slug']) ?>" class="text-decoration-none fw-medium">
      <?= e($post['category_name']) ?>
    </a>
    &middot; <?= date('F j, Y', strtotime($post['created_at'])) ?>
    &middot; <?= (int) $post['views'] + 1 ?> views
  </div>
  <h1 class="display-5 font-serif fw-bold mb-3"><?= e($post['title']) ?></h1>
  <p class="lead text-muted mb-4"><?= e($post['excerpt']) ?></p>

  <?php if (!empty($post['featured_image'])): ?>
    <img src="<?= e($post['featured_image']) ?>" alt="<?= e($post['title']) ?>" class="img-fluid rounded-3 mb-4 w-100">
  <?php endif; ?>

  <div class="fs-5 lh-lg mb-5">
    <?= nl2br(e($post['content'])) ?>
  </div>

  <div class="bg-white border rounded-3 p-4 mb-5">
    <div class="small text-muted">Written by</div>
    <h3 class="h6 fw-bold mb-1"><?= e($post['author_name']) ?></h3>
    <p class="small text-muted mb-0"><?= e($post['author_bio']) ?></p>
  </div>

  <section id="comments">
    <h2 class="h4 font-serif fw-bold mb-4">Reader Discussion (<?= count($comments) ?>)</h2>

    <?php if ($commentSuccess): ?>
      <div class="alert alert-success"><?= e($commentSuccess) ?></div>
    <?php elseif ($commentError): ?>
      <div class="alert alert-danger"><?= e($commentError) ?></div>
    <?php endif; ?>

    <form method="POST" class="bg-white border rounded-3 p-4 mb-4">
      <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label small fw-semibold">Name</label>
          <input type="text" name="author_name" class="form-control" required>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-semibold">Email</label>
          <input type="email" name="author_email" class="form-control" required>
        </div>
        <div class="col-12">
          <label class="form-label small fw-semibold">Comment</label>
          <textarea name="content" rows="3" class="form-control" required></textarea>
        </div>
        <div class="col-12">
          <button type="submit" class="btn btn-dark">Post Comment</button>
        </div>
      </div>
    </form>

    <?php foreach ($comments as $comment): ?>
      <div class="border-bottom py-3">
        <div class="d-flex justify-content-between small text-muted mb-1">
          <strong class="text-dark"><?= e($comment['author_name']) ?></strong>
          <span><?= date('M d, Y', strtotime($comment['created_at'])) ?></span>
        </div>
        <p class="mb-0"><?= nl2br(e($comment['content'])) ?></p>
      </div>
    <?php endforeach; ?>
  </section>
</article>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'category.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Category-wise blog display filtered securely by category slug.',
    code: `<?php
require_once __DIR__ . '/config/db.php';

$site = get_site_content($pdo);
$slug = trim($_GET['slug'] ?? '');

$catStmt = $pdo->prepare('SELECT * FROM categories WHERE slug = ? LIMIT 1');
$catStmt->execute([$slug]);
$category = $catStmt->fetch();

if (!$category) {
    header('Location: blogs.php');
    exit;
}

$postsStmt = $pdo->prepare("
    SELECT p.*, u.name AS author_name
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.category_id = ? AND p.status = 'published'
    ORDER BY p.created_at DESC
");
$postsStmt->execute([$category['id']]);
$posts = $postsStmt->fetchAll();

$pageTitle = $category['name'] . ' — ' . $site['site_title'];
require_once __DIR__ . '/includes/header.php';
?>

<div class="container py-5">
  <div class="mb-4 pb-3 border-bottom">
    <p class="small text-muted mb-1">Category Archive</p>
    <h1 class="font-serif fw-bold"><?= e($category['name']) ?></h1>
    <p class="text-muted mb-0"><?= e($category['description']) ?></p>
  </div>

  <?php if (empty($posts)): ?>
    <div class="alert alert-light border">No published posts in this category yet.</div>
  <?php else: ?>
    <div class="row g-4">
      <?php foreach ($posts as $post): ?>
        <div class="col-md-6 col-lg-4">
          <article class="card h-100 border bg-white">
            <div class="card-body d-flex flex-column">
              <div class="small text-muted mb-2"><?= date('M d, Y', strtotime($post['created_at'])) ?></div>
              <h2 class="h5 font-serif fw-bold">
                <a href="blog-details.php?slug=<?= urlencode($post['slug']) ?>" class="text-decoration-none text-dark">
                  <?= e($post['title']) ?>
                </a>
              </h2>
              <p class="text-muted small flex-grow-1"><?= e($post['excerpt']) ?></p>
              <span class="small text-muted">By <?= e($post['author_name']) ?></span>
            </div>
          </article>
        </div>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'search.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Prepared-statement keyword search across published articles.',
    code: `<?php
require_once __DIR__ . '/config/db.php';

$site = get_site_content($pdo);
$query = trim($_GET['q'] ?? '');
$posts = [];

if ($query !== '') {
    $like = '%' . $query . '%';
    $stmt = $pdo->prepare("
        SELECT p.*, c.name AS category_name, u.name AS author_name
        FROM posts p
        JOIN categories c ON p.category_id = c.id
        JOIN users u ON p.author_id = u.id
        WHERE p.status = 'published'
          AND (p.title LIKE ? OR p.excerpt LIKE ? OR p.content LIKE ?)
        ORDER BY p.created_at DESC
    ");
    $stmt->execute([$like, $like, $like]);
    $posts = $stmt->fetchAll();
}

$pageTitle = 'Search: ' . $query . ' — ' . $site['site_title'];
require_once __DIR__ . '/includes/header.php';
?>

<div class="container py-5">
  <h1 class="font-serif fw-bold mb-2">Search Results</h1>
  <p class="text-muted mb-4">
    Showing <?= count($posts) ?> result(s) for "<strong><?= e($query) ?></strong>"
  </p>

  <?php if (empty($posts)): ?>
    <div class="alert alert-light border">No matching articles found. Try a broader keyword.</div>
  <?php else: ?>
    <div class="list-group">
      <?php foreach ($posts as $post): ?>
        <a href="blog-details.php?slug=<?= urlencode($post['slug']) ?>" class="list-group-item list-group-item-action p-4">
          <div class="small text-muted mb-1"><?= e($post['category_name']) ?> &middot; <?= date('M d, Y', strtotime($post['created_at'])) ?></div>
          <h2 class="h5 font-serif fw-bold mb-1"><?= e($post['title']) ?></h2>
          <p class="text-muted small mb-0"><?= e($post['excerpt']) ?></p>
        </a>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'about.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Dynamic About Us page driven by admin-editable site_content.',
    code: `<?php
require_once __DIR__ . '/config/db.php';

$site = get_site_content($pdo);
$pageTitle = 'About Us — ' . $site['site_title'];
require_once __DIR__ . '/includes/header.php';
?>

<div class="container py-5" style="max-width: 820px;">
  <p class="text-uppercase text-primary small fw-semibold mb-2">About the Publication</p>
  <h1 class="display-5 font-serif fw-bold mb-4"><?= e($site['about_heading']) ?></h1>
  <div class="bg-white border rounded-3 p-4 p-md-5 fs-5 lh-lg">
    <?= nl2br(e($site['about_body'])) ?>
  </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'contact.php',
    language: 'php',
    module: 'Public Pages',
    description: 'Contact Us page validating inputs and persisting inquiries to contact_messages.',
    code: `<?php
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/auth.php';

$site = get_site_content($pdo);
$pageTitle = 'Contact Us — ' . $site['site_title'];
$successMsg = '';
$errorMsg = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? '')) {
        $errorMsg = 'Invalid security token. Please try again.';
    } else {
        $name    = trim($_POST['name'] ?? '');
        $email   = trim($_POST['email'] ?? '');
        $subject = trim($_POST['subject'] ?? '');
        $message = trim($_POST['message'] ?? '');

        if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($subject) < 3 || strlen($message) < 10) {
            $errorMsg = 'Please fill out all fields with valid details.';
        } else {
            $stmt = $pdo->prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)');
            $stmt->execute([$name, $email, $subject, $message]);
            $successMsg = 'Thank you! Your message has been received.';
        }
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<div class="container py-5">
  <div class="row g-5">
    <div class="col-lg-5">
      <h1 class="font-serif fw-bold mb-3">Contact Us</h1>
      <p class="text-muted mb-4">Have a question, guest essay pitch, or academic feedback? Send a direct note to our editorial desk.</p>
      <div class="bg-white border rounded-3 p-4">
        <p class="mb-2"><strong>Email:</strong> <?= e($site['contact_email']) ?></p>
        <p class="mb-2"><strong>Phone:</strong> <?= e($site['contact_phone']) ?></p>
        <p class="mb-0"><strong>Address:</strong> <?= e($site['contact_address']) ?></p>
      </div>
    </div>
    <div class="col-lg-7">
      <?php if ($successMsg): ?>
        <div class="alert alert-success"><?= e($successMsg) ?></div>
      <?php elseif ($errorMsg): ?>
        <div class="alert alert-danger"><?= e($errorMsg) ?></div>
      <?php endif; ?>

      <form method="POST" class="bg-white border rounded-3 p-4">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
        <div class="mb-3">
          <label class="form-label fw-semibold">Your Name</label>
          <input type="text" name="name" class="form-control" required>
        </div>
        <div class="mb-3">
          <label class="form-label fw-semibold">Email Address</label>
          <input type="email" name="email" class="form-control" required>
        </div>
        <div class="mb-3">
          <label class="form-label fw-semibold">Subject</label>
          <input type="text" name="subject" class="form-control" required>
        </div>
        <div class="mb-3">
          <label class="form-label fw-semibold">Message</label>
          <textarea name="message" rows="5" class="form-control" required></textarea>
        </div>
        <button type="submit" class="btn btn-dark px-4">Send Message</button>
      </form>
    </div>
  </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
`,
  },
  {
    path: 'admin/login.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Secure admin login using password_verify(), prepared statement, and session_regenerate_id(true).',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';

if (is_admin_logged_in()) {
    header('Location: dashboard.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email    = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    $stmt = $pdo->prepare('SELECT * FROM admins WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $admin = $stmt->fetch();

    if ($admin && password_verify($password, $admin['password'])) {
        session_regenerate_id(true);
        $_SESSION['admin_id']    = $admin['id'];
        $_SESSION['admin_name']  = $admin['name'];
        $_SESSION['admin_email'] = $admin['email'];
        header('Location: dashboard.php');
        exit;
    } else {
        $error = 'Invalid email or password.';
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Login — Inkwell CS</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light d-flex align-items-center justify-content-center min-vh-100">
  <div class="card border shadow-sm p-4" style="max-width: 420px; width: 100%;">
    <h1 class="h4 fw-bold mb-1">Admin Panel Login</h1>
    <p class="text-muted small mb-4">Sign in to manage blog posts, categories, users, and content.</p>
    <?php if ($error): ?>
      <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
    <?php endif; ?>
    <form method="POST">
      <div class="mb-3">
        <label class="form-label small fw-semibold">Email</label>
        <input type="email" name="email" class="form-control" required placeholder="admin@inkwellcs.edu">
      </div>
      <div class="mb-3">
        <label class="form-label small fw-semibold">Password</label>
        <input type="password" name="password" class="form-control" required>
      </div>
      <button type="submit" class="btn btn-dark w-100">Sign In</button>
    </form>
    <div class="text-center mt-3">
      <a href="../index.php" class="small text-muted text-decoration-none">&larr; Back to Public Website</a>
    </div>
  </div>
</body>
</html>
`,
  },
  {
    path: 'admin/logout.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Cleanly destroys session variables and redirects to login.',
    code: `<?php
require_once __DIR__ . '/../includes/auth.php';
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
}
session_destroy();
header('Location: login.php');
exit;
`,
  },
  {
    path: 'admin/sidebar.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Reusable admin sidebar navigation shared across all admin modules.',
    code: `<?php
$current = basename($_SERVER['PHP_SELF']);
$admin = current_admin();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($adminTitle ?? 'Admin Dashboard') ?> — Inkwell CS</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="d-flex min-vh-100">
  <aside class="bg-dark text-white p-3 d-flex flex-column" style="width: 250px; flex-shrink: 0;">
    <a href="dashboard.php" class="text-white text-decoration-none fs-5 fw-bold mb-4 px-2">Inkwell Admin</a>
    <ul class="nav nav-pills flex-column gap-1 mb-auto">
      <li class="nav-item"><a href="dashboard.php" class="nav-link text-white <?= $current === 'dashboard.php' ? 'active' : '' ?>">Dashboard</a></li>
      <li class="nav-item"><a href="posts.php" class="nav-link text-white <?= in_array($current, ['posts.php','add-post.php','edit-post.php']) ? 'active' : '' ?>">Blog Posts</a></li>
      <li class="nav-item"><a href="categories.php" class="nav-link text-white <?= $current === 'categories.php' ? 'active' : '' ?>">Categories</a></li>
      <li class="nav-item"><a href="users.php" class="nav-link text-white <?= $current === 'users.php' ? 'active' : '' ?>">Users</a></li>
      <li class="nav-item"><a href="comments.php" class="nav-link text-white <?= $current === 'comments.php' ? 'active' : '' ?>">Comments</a></li>
      <li class="nav-item"><a href="messages.php" class="nav-link text-white <?= $current === 'messages.php' ? 'active' : '' ?>">Messages</a></li>
      <li class="nav-item"><a href="site-content.php" class="nav-link text-white <?= $current === 'site-content.php' ? 'active' : '' ?>">Website Content</a></li>
      <li class="nav-item"><a href="change-password.php" class="nav-link text-white <?= $current === 'change-password.php' ? 'active' : '' ?>">Change Password</a></li>
    </ul>
    <hr class="border-secondary">
    <div class="px-2 small text-secondary mb-2"><?= e($admin['name']) ?></div>
    <a href="../index.php" class="btn btn-outline-light btn-sm mb-2">View Website</a>
    <a href="logout.php" class="btn btn-danger btn-sm">Logout</a>
  </aside>
  <main class="flex-grow-1 p-4">
`,
  },
  {
    path: 'admin/dashboard.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Admin dashboard showing real-time MySQL KPI statistics and recent entries.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$stats = [
    'posts'      => (int) $pdo->query('SELECT COUNT(*) FROM posts')->fetchColumn(),
    'categories' => (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn(),
    'users'      => (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
    'comments'   => (int) $pdo->query('SELECT COUNT(*) FROM comments')->fetchColumn(),
    'unread'     => (int) $pdo->query('SELECT COUNT(*) FROM contact_messages WHERE is_read = 0')->fetchColumn(),
];

$recentPosts = $pdo->query("
    SELECT p.id, p.title, p.status, p.views, p.created_at, c.name AS category_name
    FROM posts p
    JOIN categories c ON p.category_id = c.id
    ORDER BY p.created_at DESC
    LIMIT 5
")->fetchAll();

$adminTitle = 'Dashboard';
require_once __DIR__ . '/sidebar.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
  <h1 class="h3 fw-bold mb-0">Admin Dashboard</h1>
  <a href="add-post.php" class="btn btn-dark btn-sm">+ Add New Post</a>
</div>

<div class="row g-3 mb-4">
  <div class="col-md-3">
    <div class="card border p-3">
      <div class="small text-muted">Total Posts</div>
      <div class="h2 fw-bold mb-0"><?= $stats['posts'] ?></div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card border p-3">
      <div class="small text-muted">Categories</div>
      <div class="h2 fw-bold mb-0"><?= $stats['categories'] ?></div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card border p-3">
      <div class="small text-muted">Registered Users</div>
      <div class="h2 fw-bold mb-0"><?= $stats['users'] ?></div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card border p-3">
      <div class="small text-muted">Unread Messages</div>
      <div class="h2 fw-bold mb-0"><?= $stats['unread'] ?></div>
    </div>
  </div>
</div>

<div class="card border">
  <div class="card-header bg-white fw-semibold">Recent Blog Posts</div>
  <div class="table-responsive">
    <table class="table table-hover mb-0">
      <thead>
        <tr>
          <th>Title</th>
          <th>Category</th>
          <th>Status</th>
          <th class="text-end">Views</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($recentPosts as $p): ?>
          <tr>
            <td><?= e($p['title']) ?></td>
            <td><?= e($p['category_name']) ?></td>
            <td><?= e(ucfirst($p['status'])) ?></td>
            <td class="text-end"><?= (int) $p['views'] ?></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

</main></div></body></html>
`,
  },
  {
    path: 'admin/posts.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Lists all blog posts with edit and CSRF-protected delete controls.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$posts = $pdo->query("
    SELECT p.*, c.name AS category_name, u.name AS author_name
    FROM posts p
    JOIN categories c ON p.category_id = c.id
    JOIN users u ON p.author_id = u.id
    ORDER BY p.created_at DESC
")->fetchAll();

$adminTitle = 'Manage Posts';
require_once __DIR__ . '/sidebar.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
  <h1 class="h3 fw-bold mb-0">Manage Blog Posts</h1>
  <a href="add-post.php" class="btn btn-dark btn-sm">+ New Post</a>
</div>

<div class="card border">
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead>
        <tr>
          <th>Title</th>
          <th>Category</th>
          <th>Author</th>
          <th>Status</th>
          <th>Views</th>
          <th class="text-end">Actions</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($posts as $post): ?>
          <tr>
            <td class="fw-medium"><?= e($post['title']) ?></td>
            <td><?= e($post['category_name']) ?></td>
            <td><?= e($post['author_name']) ?></td>
            <td><?= e(ucfirst($post['status'])) ?></td>
            <td><?= (int) $post['views'] ?></td>
            <td class="text-end">
              <a href="edit-post.php?id=<?= (int) $post['id'] ?>" class="btn btn-sm btn-outline-primary">Edit</a>
              <form method="POST" action="delete-post.php" class="d-inline" onsubmit="return confirm('Delete this post?');">
                <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                <input type="hidden" name="id" value="<?= (int) $post['id'] ?>">
                <button type="submit" class="btn btn-sm btn-outline-danger">Delete</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

</main></div></body></html>
`,
  },
  {
    path: 'admin/add-post.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Create new blog post with secure MIME-checked image upload.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$categories = $pdo->query('SELECT * FROM categories ORDER BY name')->fetchAll();
$users = $pdo->query("SELECT id, name FROM users WHERE status = 'active' ORDER BY name")->fetchAll();
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? '')) {
        $error = 'Invalid CSRF token.';
    } else {
        $title      = trim($_POST['title'] ?? '');
        $excerpt    = trim($_POST['excerpt'] ?? '');
        $content    = trim($_POST['content'] ?? '');
        $categoryId = (int) ($_POST['category_id'] ?? 0);
        $authorId   = (int) ($_POST['author_id'] ?? 0);
        $status     = ($_POST['status'] ?? 'published') === 'draft' ? 'draft' : 'published';
        $isFeatured = isset($_POST['is_featured']) ? 1 : 0;
        $imagePath  = '';

        // Secure Image Upload Handling
        if (!empty($_FILES['featured_image']['tmp_name'])) {
            $file = $_FILES['featured_image'];
            if ($file['size'] > 4 * 1024 * 1024) {
                $error = 'Image must be smaller than 4 MB.';
            } else {
                $finfo = finfo_open(FILEINFO_MIME_TYPE);
                $mime  = finfo_file($finfo, $file['tmp_name']);
                finfo_close($finfo);

                $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
                if (!isset($allowed[$mime])) {
                    $error = 'Only JPG, PNG, and WebP images are permitted.';
                } else {
                    $uploadDir = __DIR__ . '/../assets/uploads/';
                    if (!is_dir($uploadDir)) {
                        mkdir($uploadDir, 0755, true);
                    }
                    $filename = 'post_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
                    if (move_uploaded_file($file['tmp_name'], $uploadDir . $filename)) {
                        $imagePath = 'assets/uploads/' . $filename;
                    }
                }
            }
        }

        if ($error === '' && strlen($title) >= 3 && strlen($content) >= 20) {
            if ($isFeatured) {
                $pdo->exec('UPDATE posts SET is_featured = 0');
            }
            $slug = create_slug($title) . '-' . substr(bin2hex(random_bytes(2)), 0, 4);
            $stmt = $pdo->prepare("
                INSERT INTO posts (title, slug, excerpt, content, featured_image, category_id, author_id, status, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([$title, $slug, $excerpt, $content, $imagePath, $categoryId, $authorId, $status, $isFeatured]);
            header('Location: posts.php');
            exit;
        } elseif ($error === '') {
            $error = 'Title and content are required.';
        }
    }
}

$adminTitle = 'Add Post';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Add New Blog Post</h1>
<?php if ($error): ?>
  <div class="alert alert-danger"><?= e($error) ?></div>
<?php endif; ?>

<form method="POST" enctype="multipart/form-data" class="card border p-4">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <div class="mb-3">
    <label class="form-label fw-semibold">Post Title</label>
    <input type="text" name="title" class="form-control" required>
  </div>
  <div class="row g-3 mb-3">
    <div class="col-md-4">
      <label class="form-label fw-semibold">Category</label>
      <select name="category_id" class="form-select" required>
        <?php foreach ($categories as $c): ?>
          <option value="<?= (int) $c['id'] ?>"><?= e($c['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-4">
      <label class="form-label fw-semibold">Author</label>
      <select name="author_id" class="form-select" required>
        <?php foreach ($users as $u): ?>
          <option value="<?= (int) $u['id'] ?>"><?= e($u['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-4">
      <label class="form-label fw-semibold">Status</label>
      <select name="status" class="form-select">
        <option value="published">Published</option>
        <option value="draft">Draft</option>
      </select>
    </div>
  </div>
  <div class="mb-3">
    <label class="form-label fw-semibold">Short Excerpt</label>
    <textarea name="excerpt" rows="2" class="form-control" required></textarea>
  </div>
  <div class="mb-3">
    <label class="form-label fw-semibold">Full Article Content</label>
    <textarea name="content" rows="8" class="form-control" required></textarea>
  </div>
  <div class="mb-3">
    <label class="form-label fw-semibold">Featured Image (JPG/PNG/WebP)</label>
    <input type="file" name="featured_image" class="form-control" accept="image/jpeg,image/png,image/webp">
  </div>
  <div class="form-check mb-4">
    <input type="checkbox" name="is_featured" class="form-check-input" id="featuredCheck">
    <label class="form-check-label" for="featuredCheck">Set as Featured Lead Story on Homepage</label>
  </div>
  <button type="submit" class="btn btn-dark">Publish Article</button>
</form>

</main></div></body></html>
`,
  },
  {
    path: 'admin/edit-post.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Edit existing blog post and optionally replace featured image.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$id = (int) ($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM posts WHERE id = ? LIMIT 1');
$stmt->execute([$id]);
$post = $stmt->fetch();

if (!$post) {
    header('Location: posts.php');
    exit;
}

$categories = $pdo->query('SELECT * FROM categories ORDER BY name')->fetchAll();
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $title      = trim($_POST['title'] ?? '');
    $excerpt    = trim($_POST['excerpt'] ?? '');
    $content    = trim($_POST['content'] ?? '');
    $categoryId = (int) ($_POST['category_id'] ?? $post['category_id']);
    $status     = ($_POST['status'] ?? 'published') === 'draft' ? 'draft' : 'published';
    $imagePath  = $post['featured_image'];

    if (!empty($_FILES['featured_image']['tmp_name'])) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime  = finfo_file($finfo, $_FILES['featured_image']['tmp_name']);
        finfo_close($finfo);
        $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        if (isset($allowed[$mime])) {
            $filename = 'post_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
            if (move_uploaded_file($_FILES['featured_image']['tmp_name'], __DIR__ . '/../assets/uploads/' . $filename)) {
                $imagePath = 'assets/uploads/' . $filename;
            }
        }
    }

    $update = $pdo->prepare('UPDATE posts SET title = ?, excerpt = ?, content = ?, featured_image = ?, category_id = ?, status = ? WHERE id = ?');
    $update->execute([$title, $excerpt, $content, $imagePath, $categoryId, $status, $id]);
    header('Location: posts.php');
    exit;
}

$adminTitle = 'Edit Post';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Edit Blog Post</h1>
<form method="POST" enctype="multipart/form-data" class="card border p-4">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <div class="mb-3">
    <label class="form-label fw-semibold">Title</label>
    <input type="text" name="title" class="form-control" value="<?= e($post['title']) ?>" required>
  </div>
  <div class="row g-3 mb-3">
    <div class="col-md-6">
      <label class="form-label fw-semibold">Category</label>
      <select name="category_id" class="form-select">
        <?php foreach ($categories as $c): ?>
          <option value="<?= (int) $c['id'] ?>" <?= (int) $c['id'] === (int) $post['category_id'] ? 'selected' : '' ?>>
            <?= e($c['name']) ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-6">
      <label class="form-label fw-semibold">Status</label>
      <select name="status" class="form-select">
        <option value="published" <?= $post['status'] === 'published' ? 'selected' : '' ?>>Published</option>
        <option value="draft" <?= $post['status'] === 'draft' ? 'selected' : '' ?>>Draft</option>
      </select>
    </div>
  </div>
  <div class="mb-3">
    <label class="form-label fw-semibold">Excerpt</label>
    <textarea name="excerpt" rows="2" class="form-control" required><?= e($post['excerpt']) ?></textarea>
  </div>
  <div class="mb-3">
    <label class="form-label fw-semibold">Content</label>
    <textarea name="content" rows="8" class="form-control" required><?= e($post['content']) ?></textarea>
  </div>
  <div class="mb-4">
    <label class="form-label fw-semibold">Replace Image (Optional)</label>
    <input type="file" name="featured_image" class="form-control">
  </div>
  <button type="submit" class="btn btn-dark">Save Changes</button>
</form>

</main></div></body></html>
`,
  },
  {
    path: 'admin/delete-post.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'CSRF-protected POST endpoint to delete a blog post.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $id = (int) ($_POST['id'] ?? 0);
    $stmt = $pdo->prepare('DELETE FROM posts WHERE id = ?');
    $stmt->execute([$id]);
}

header('Location: posts.php');
exit;
`,
  },
  {
    path: 'admin/categories.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Create and delete blog categories safely.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $action = $_POST['action'] ?? '';
    if ($action === 'add') {
        $name = trim($_POST['name'] ?? '');
        $desc = trim($_POST['description'] ?? '');
        if (strlen($name) >= 2) {
            $stmt = $pdo->prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)');
            $stmt->execute([$name, create_slug($name), $desc]);
        }
    } elseif ($action === 'delete') {
        $id = (int) ($_POST['id'] ?? 0);
        try {
            $pdo->prepare('DELETE FROM categories WHERE id = ?')->execute([$id]);
        } catch (PDOException $e) {
            $error = 'Cannot delete category while posts are assigned to it.';
        }
    }
}

$categories = $pdo->query("
    SELECT c.*, COUNT(p.id) AS post_count
    FROM categories c
    LEFT JOIN posts p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name
")->fetchAll();

$adminTitle = 'Manage Categories';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Manage Categories</h1>
<?php if ($error): ?>
  <div class="alert alert-danger"><?= e($error) ?></div>
<?php endif; ?>

<form method="POST" class="card border p-4 mb-4">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <input type="hidden" name="action" value="add">
  <div class="row g-3">
    <div class="col-md-4">
      <input type="text" name="name" class="form-control" placeholder="Category Name" required>
    </div>
    <div class="col-md-6">
      <input type="text" name="description" class="form-control" placeholder="Short description">
    </div>
    <div class="col-md-2">
      <button type="submit" class="btn btn-dark w-100">Add Category</button>
    </div>
  </div>
</form>

<div class="card border">
  <table class="table mb-0">
    <thead><tr><th>Name</th><th>Slug</th><th>Posts</th><th class="text-end">Action</th></tr></thead>
    <tbody>
      <?php foreach ($categories as $c): ?>
        <tr>
          <td class="fw-medium"><?= e($c['name']) ?></td>
          <td><code><?= e($c['slug']) ?></code></td>
          <td><?= (int) $c['post_count'] ?></td>
          <td class="text-end">
            <form method="POST" class="d-inline">
              <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
              <input type="hidden" name="action" value="delete">
              <input type="hidden" name="id" value="<?= (int) $c['id'] ?>">
              <button type="submit" class="btn btn-sm btn-outline-danger">Delete</button>
            </form>
          </td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
</div>

</main></div></body></html>
`,
  },
  {
    path: 'admin/users.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Manage authors, editors, and reader accounts.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $action = $_POST['action'] ?? '';
    if ($action === 'add') {
        $name  = trim($_POST['name'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $role  = in_array($_POST['role'] ?? '', ['editor','author','reader'], true) ? $_POST['role'] : 'author';
        $pass  = password_hash($_POST['password'] ?? 'User@123', PASSWORD_DEFAULT);
        $pdo->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')->execute([$name, $email, $pass, $role]);
    } elseif ($action === 'toggle') {
        $id = (int) ($_POST['id'] ?? 0);
        $pdo->prepare("UPDATE users SET status = IF(status = 'active', 'inactive', 'active') WHERE id = ?")->execute([$id]);
    }
}

$users = $pdo->query('SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC')->fetchAll();
$adminTitle = 'Manage Users';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Manage Users</h1>
<form method="POST" class="card border p-4 mb-4">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <input type="hidden" name="action" value="add">
  <div class="row g-3">
    <div class="col-md-3"><input type="text" name="name" class="form-control" placeholder="Full Name" required></div>
    <div class="col-md-3"><input type="email" name="email" class="form-control" placeholder="Email" required></div>
    <div class="col-md-2">
      <select name="role" class="form-select">
        <option value="author">Author</option>
        <option value="editor">Editor</option>
        <option value="reader">Reader</option>
      </select>
    </div>
    <div class="col-md-2"><input type="password" name="password" class="form-control" placeholder="Temp Password" required></div>
    <div class="col-md-2"><button type="submit" class="btn btn-dark w-100">Add User</button></div>
  </div>
</form>

<div class="card border">
  <table class="table mb-0">
    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th class="text-end">Action</th></tr></thead>
    <tbody>
      <?php foreach ($users as $u): ?>
        <tr>
          <td><?= e($u['name']) ?></td>
          <td><?= e($u['email']) ?></td>
          <td><?= e(ucfirst($u['role'])) ?></td>
          <td><?= e(ucfirst($u['status'])) ?></td>
          <td class="text-end">
            <form method="POST" class="d-inline">
              <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
              <input type="hidden" name="action" value="toggle">
              <input type="hidden" name="id" value="<?= (int) $u['id'] ?>">
              <button type="submit" class="btn btn-sm btn-outline-secondary">Toggle Status</button>
            </form>
          </td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
</div>

</main></div></body></html>
`,
  },
  {
    path: 'admin/comments.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Moderate reader comments (approve, hide, or delete).',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $id = (int) ($_POST['id'] ?? 0);
    $action = $_POST['action'] ?? '';
    if ($action === 'toggle') {
        $pdo->prepare("UPDATE comments SET status = IF(status = 'approved', 'hidden', 'approved') WHERE id = ?")->execute([$id]);
    } elseif ($action === 'delete') {
        $pdo->prepare('DELETE FROM comments WHERE id = ?')->execute([$id]);
    }
}

$comments = $pdo->query("
    SELECT c.*, p.title AS post_title
    FROM comments c
    JOIN posts p ON c.post_id = p.id
    ORDER BY c.created_at DESC
")->fetchAll();

$adminTitle = 'Manage Comments';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Manage Comments</h1>
<div class="card border">
  <table class="table mb-0">
    <thead><tr><th>Author</th><th>Article</th><th>Comment</th><th>Status</th><th class="text-end">Action</th></tr></thead>
    <tbody>
      <?php foreach ($comments as $c): ?>
        <tr>
          <td><?= e($c['author_name']) ?></td>
          <td><?= e($c['post_title']) ?></td>
          <td><?= e($c['content']) ?></td>
          <td><?= e(ucfirst($c['status'])) ?></td>
          <td class="text-end">
            <form method="POST" class="d-inline">
              <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
              <input type="hidden" name="id" value="<?= (int) $c['id'] ?>">
              <button name="action" value="toggle" class="btn btn-sm btn-outline-primary">Toggle</button>
              <button name="action" value="delete" class="btn btn-sm btn-outline-danger">Delete</button>
            </form>
          </td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
</div>

</main></div></body></html>
`,
  },
  {
    path: 'admin/messages.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'View contact inquiries, mark as read, or delete.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $id = (int) ($_POST['id'] ?? 0);
    $action = $_POST['action'] ?? '';
    if ($action === 'read') {
        $pdo->prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?')->execute([$id]);
    } elseif ($action === 'delete') {
        $pdo->prepare('DELETE FROM contact_messages WHERE id = ?')->execute([$id]);
    }
}

$messages = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC')->fetchAll();
$adminTitle = 'Contact Messages';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Contact Messages</h1>
<div class="list-group">
  <?php foreach ($messages as $m): ?>
    <div class="list-group-item p-4">
      <div class="d-flex justify-content-between align-items-start mb-2">
        <div>
          <h5 class="mb-1 fw-bold"><?= e($m['subject']) ?></h5>
          <div class="small text-muted">From: <?= e($m['name']) ?> (<?= e($m['email']) ?>) &middot; <?= e($m['is_read'] ? 'Read' : 'Unread') ?></div>
        </div>
        <form method="POST" class="d-flex gap-2">
          <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
          <input type="hidden" name="id" value="<?= (int) $m['id'] ?>">
          <?php if (!$m['is_read']): ?>
            <button name="action" value="read" class="btn btn-sm btn-outline-success">Mark Read</button>
          <?php endif; ?>
          <button name="action" value="delete" class="btn btn-sm btn-outline-danger">Delete</button>
        </form>
      </div>
      <p class="mb-0"><?= nl2br(e($m['message'])) ?></p>
    </div>
  <?php endforeach; ?>
</div>

</main></div></body></html>
`,
  },
  {
    path: 'admin/site-content.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Manage dynamic website title, hero copy, about page, contact info, and footer.',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$saved = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $stmt = $pdo->prepare("
        UPDATE site_content SET
          site_title = ?, hero_eyebrow = ?, hero_title = ?, hero_subtitle = ?,
          about_heading = ?, about_body = ?, contact_email = ?, contact_phone = ?,
          contact_address = ?, footer_text = ?
        WHERE id = 1
    ");
    $stmt->execute([
        trim($_POST['site_title'] ?? ''),
        trim($_POST['hero_eyebrow'] ?? ''),
        trim($_POST['hero_title'] ?? ''),
        trim($_POST['hero_subtitle'] ?? ''),
        trim($_POST['about_heading'] ?? ''),
        trim($_POST['about_body'] ?? ''),
        trim($_POST['contact_email'] ?? ''),
        trim($_POST['contact_phone'] ?? ''),
        trim($_POST['contact_address'] ?? ''),
        trim($_POST['footer_text'] ?? ''),
    ]);
    $saved = true;
}

$site = get_site_content($pdo);
$adminTitle = 'Website Content';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Manage Website Content</h1>
<?php if ($saved): ?>
  <div class="alert alert-success">Website content updated successfully.</div>
<?php endif; ?>

<form method="POST" class="card border p-4">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <div class="row g-3">
    <div class="col-md-6"><label class="form-label fw-semibold">Site Title</label><input type="text" name="site_title" class="form-control" value="<?= e($site['site_title']) ?>"></div>
    <div class="col-md-6"><label class="form-label fw-semibold">Hero Eyebrow</label><input type="text" name="hero_eyebrow" class="form-control" value="<?= e($site['hero_eyebrow']) ?>"></div>
    <div class="col-12"><label class="form-label fw-semibold">Hero Title</label><input type="text" name="hero_title" class="form-control" value="<?= e($site['hero_title']) ?>"></div>
    <div class="col-12"><label class="form-label fw-semibold">Hero Subtitle</label><textarea name="hero_subtitle" rows="2" class="form-control"><?= e($site['hero_subtitle']) ?></textarea></div>
    <div class="col-12"><label class="form-label fw-semibold">About Page Heading</label><input type="text" name="about_heading" class="form-control" value="<?= e($site['about_heading']) ?>"></div>
    <div class="col-12"><label class="form-label fw-semibold">About Page Body</label><textarea name="about_body" rows="4" class="form-control"><?= e($site['about_body']) ?></textarea></div>
    <div class="col-md-4"><label class="form-label fw-semibold">Contact Email</label><input type="email" name="contact_email" class="form-control" value="<?= e($site['contact_email']) ?>"></div>
    <div class="col-md-4"><label class="form-label fw-semibold">Contact Phone</label><input type="text" name="contact_phone" class="form-control" value="<?= e($site['contact_phone']) ?>"></div>
    <div class="col-md-4"><label class="form-label fw-semibold">Contact Address</label><input type="text" name="contact_address" class="form-control" value="<?= e($site['contact_address']) ?>"></div>
    <div class="col-12"><label class="form-label fw-semibold">Footer Text</label><input type="text" name="footer_text" class="form-control" value="<?= e($site['footer_text']) ?>"></div>
    <div class="col-12"><button type="submit" class="btn btn-dark">Save Content</button></div>
  </div>
</form>

</main></div></body></html>
`,
  },
  {
    path: 'admin/change-password.php',
    language: 'php',
    module: 'Admin Panel',
    description: 'Allows authenticated admin to change password using password_verify() and password_hash().',
    code: `<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/auth.php';
require_admin();

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? '')) {
    $current = $_POST['current_password'] ?? '';
    $next    = $_POST['new_password'] ?? '';
    $confirm = $_POST['confirm_password'] ?? '';

    $stmt = $pdo->prepare('SELECT password FROM admins WHERE id = ?');
    $stmt->execute([$_SESSION['admin_id']]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($current, $admin['password'])) {
        $error = 'Current password is incorrect.';
    } elseif (strlen($next) < 6 || $next !== $confirm) {
        $error = 'New passwords must match and be at least 6 characters.';
    } else {
        $hash = password_hash($next, PASSWORD_DEFAULT);
        $pdo->prepare('UPDATE admins SET password = ? WHERE id = ?')->execute([$hash, $_SESSION['admin_id']]);
        $message = 'Admin password updated securely.';
    }
}

$adminTitle = 'Change Password';
require_once __DIR__ . '/sidebar.php';
?>

<h1 class="h3 fw-bold mb-4">Change Admin Password</h1>
<?php if ($message): ?><div class="alert alert-success"><?= e($message) ?></div><?php endif; ?>
<?php if ($error): ?><div class="alert alert-danger"><?= e($error) ?></div><?php endif; ?>

<form method="POST" class="card border p-4" style="max-width: 480px;">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <div class="mb-3">
    <label class="form-label fw-semibold">Current Password</label>
    <input type="password" name="current_password" class="form-control" required>
  </div>
  <div class="mb-3">
    <label class="form-label fw-semibold">New Password</label>
    <input type="password" name="new_password" class="form-control" required minlength="6">
  </div>
  <div class="mb-4">
    <label class="form-label fw-semibold">Confirm New Password</label>
    <input type="password" name="confirm_password" class="form-control" required minlength="6">
  </div>
  <button type="submit" class="btn btn-dark">Update Password</button>
</form>

</main></div></body></html>
`,
  },
  {
    path: 'assets/css/style.css',
    language: 'css',
    module: 'Frontend Assets',
    description: 'Editorial typography and warm archival styling on top of Bootstrap 5.',
    code: `/* Custom Editorial Styling for Inkwell CS */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

body {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

.bg-editorial {
  background-color: #fbf9f5;
}

.font-serif {
  font-family: 'Playfair Display', Georgia, serif;
}

.card {
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(28, 25, 23, 0.06);
}
`,
  },
  {
    path: 'assets/js/main.js',
    language: 'js',
    module: 'Frontend Assets',
    description: 'Lightweight progressive enhancement scripts for search validation and reading progress.',
    code: `// Lightweight Frontend Interactivity
document.addEventListener('DOMContentLoaded', () => {
  const searchForms = document.querySelectorAll('form[action="search.php"]');
  searchForms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      const input = form.querySelector('input[name="q"]');
      if (input && input.value.trim().length < 2) {
        event.preventDefault();
        input.focus();
      }
    });
  });
});
`,
  },
  {
    path: 'README_XAMPP_SETUP.md',
    language: 'markdown',
    module: 'Documentation',
    description: 'Beginner-friendly step-by-step XAMPP & VS Code installation guide.',
    code: `# Inkwell CS — XAMPP & VS Code Setup Guide

## 1. Install Required Software
1. Download and install **XAMPP** (Apache + MySQL + PHP 8.x).
2. Download and install **Visual Studio Code** with the *PHP Intelephense* extension.

## 2. Place Project in htdocs
1. Copy the extracted \`blog_cms\` folder into:
   - Windows: \`C:\\xampp\\htdocs\\blog_cms\`
   - macOS: \`/Applications/XAMPP/htdocs/blog_cms\`

## 3. Start Apache & MySQL
1. Open **XAMPP Control Panel**.
2. Click **Start** next to **Apache** and **Start** next to **MySQL**.

## 4. Import MySQL Database
1. Open Google Chrome and visit \`http://localhost/phpmyadmin\`.
2. Click **Import** in the top menu.
3. Choose \`database/blog_cms.sql\` and click **Go**.
4. Verify the \`blog_cms\` database and all 7 tables appear cleanly.

## 5. Run Website & Admin Panel
- Public Website: \`http://localhost/blog_cms/index.php\`
- Admin Panel: \`http://localhost/blog_cms/admin/login.php\`
- Sample Admin Email: \`admin@inkwellcs.edu\` (update password immediately after first login via Change Password).
`,
  },
];
