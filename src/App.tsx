import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProjectKitStudio } from './components/ProjectKitStudio';
import {
  AboutView,
  BlogDetailView,
  BlogsView,
  ContactView,
  HomeView,
} from './components/PublicPages';
import { AuthStatus, Category, Post, PublicRoute, SiteContent } from './types';

const DEFAULT_SITE_CONTENT: SiteContent = {
  siteTitle: 'Inkwell CS',
  heroEyebrow: 'Computer Science & Engineering Journal',
  heroTitle: 'Clear writing on systems, databases, and software craft.',
  heroSubtitle:
    'An editorial Blog & Content Management System engineered for clean long-form reading, structured knowledge sharing, and secure full-stack administration.',
  aboutHeading: 'Built for rigorous learning and lasting editorial clarity.',
  aboutLead:
    'Inkwell CS bridges modern editorial publishing with transparent full-stack engineering—designed as a complete B.Sc. Computer Science Final Year Capstone.',
  aboutBody:
    'Our platform pairs an uncluttered, reader-first public journal with a structured administrative control room.',
  contactEmail: 'editorial@inkwellcs.edu',
  contactPhone: '+91 20 2560 4410',
  contactAddress: 'Department of Computer Science, Academic Block B, Pune 411007',
  footerText:
    '© 2026 Inkwell CS — Blog + CMS Platform & Final Year B.Sc. Computer Science Project.',
};

export default function App() {
  const [route, setRoute] = useState<PublicRoute>({ view: 'home' });
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loadingPublic, setLoadingPublic] = useState(true);

  // Admin session token held strictly in React memory (never persisted in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    needsSetup: false,
    hasEnvOverride: false,
    authenticated: false,
  });

  const loadPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [contentRes, catRes, postsRes] = await Promise.all([
        fetch('/api/site-content'),
        fetch('/api/categories'),
        fetch('/api/posts'),
      ]);
      if (contentRes.ok) {
        setSiteContent(await contentRes.json());
      }
      if (catRes.ok) {
        setCategories(await catRes.json());
      }
      if (postsRes.ok) {
        setPosts(await postsRes.json());
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const loadAuthStatus = useCallback(async (currentToken: string | null) => {
    const res = await fetch('/api/auth/status', {
      headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : {},
    });
    if (res.ok) {
      const data: AuthStatus = await res.json();
      setAuthStatus(data);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
    loadAuthStatus(null);
  }, [loadPublicData, loadAuthStatus]);

  const handleNavigate = (nextRoute: PublicRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (
    newToken: string,
    admin: { id: number; name: string; email: string }
  ) => {
    setToken(newToken);
    setAuthStatus({
      needsSetup: false,
      hasEnvOverride: authStatus.hasEnvOverride,
      authenticated: true,
      admin,
    });
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    await loadAuthStatus(null);
    setRoute({ view: 'home' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Navbar
        siteTitle={siteContent.siteTitle}
        route={route}
        onNavigate={handleNavigate}
        isAuthenticated={authStatus.authenticated}
      />

      <main className="flex-1">
        {route.view === 'home' && (
          <HomeView
            siteContent={siteContent}
            posts={posts}
            categories={categories}
            loading={loadingPublic}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'blogs' && (
          <BlogsView
            posts={posts}
            categories={categories}
            initialCategorySlug={route.categorySlug}
            initialQuery={route.query}
            loading={loadingPublic}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'post' && (
          <BlogDetailView slug={route.slug} onNavigate={handleNavigate} />
        )}

        {route.view === 'about' && (
          <AboutView siteContent={siteContent} onNavigate={handleNavigate} />
        )}

        {route.view === 'contact' && <ContactView siteContent={siteContent} />}

        {route.view === 'admin' && (
          <AdminPanel
            authStatus={authStatus}
            token={token}
            siteContent={siteContent}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onRefreshPublic={loadPublicData}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'project-kit' && (
          <ProjectKitStudio initialTab={route.tab} />
        )}
      </main>

      {route.view !== 'admin' && (
        <Footer
          siteContent={siteContent}
          categories={categories}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}
