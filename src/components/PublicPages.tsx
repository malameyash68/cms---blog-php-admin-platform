import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderCode,
  Mail,
  MapPin,
  Phone,
  Search,
} from 'lucide-react';
import { Category, Comment, Post, PublicRoute, SiteContent } from '../types';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface ArticleImageProps {
  src: string;
  alt: string;
  className?: string;
}

const ArticleImage: React.FC<ArticleImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#EBE6DF] via-[#E5DFD5] to-[#D6CEBE] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <BookOpen className="w-8 h-8 text-[#57534E] mb-2" />
        <span className="font-serif text-sm text-[#44403C] line-clamp-2 max-w-xs">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface HomeViewProps {
  siteContent: SiteContent;
  posts: Post[];
  categories: Category[];
  loading: boolean;
  onNavigate: (route: PublicRoute) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  siteContent,
  posts,
  categories,
  loading,
  onNavigate,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const leadPost = useMemo(
    () => posts.find((p) => p.isFeatured) || posts[0] || null,
    [posts]
  );

  const filteredLatest = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? posts
        : posts.filter((p) => p.categorySlug === activeCategory);
    return base.slice(0, 6);
  }, [posts, activeCategory]);

  return (
    <div>
      {/* Editorial Masthead */}
      <section className="border-b border-[#E5DFD5] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-3">
              {siteContent.heroEyebrow}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight text-[#1C1917] leading-[1.12] mb-5">
              {siteContent.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed mb-8 max-w-2xl">
              {siteContent.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'blogs' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer"
              >
                Read All Articles
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'project-kit', tab: 'code' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#1C1917] bg-[#FBF9F5] border border-[#D6CEBE] hover:border-[#1C1917] rounded-md transition-colors cursor-pointer"
              >
                <FolderCode className="w-4 h-4" />
                Open PHP &amp; MySQL Project Kit
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Tier 1: Lead Featured Story */}
      {loading ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="h-80 rounded-lg bg-[#EBE6DF]/60 animate-pulse" />
        </section>
      ) : (
        leadPost && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#78716C] mb-4">
              Featured Essay
            </div>
            <article className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E5DFD5] rounded-lg overflow-hidden items-stretch">
              <div className="lg:col-span-7 min-h-[260px] lg:min-h-[380px] bg-[#EBE6DF]">
                <ArticleImage
                  src={leadPost.featuredImage}
                  alt={leadPost.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] mb-3">
                    <span className="font-semibold text-[#9A3412]">
                      {leadPost.categoryName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(leadPost.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadPost.readTimeMinutes} min read</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-snug mb-4">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'post', slug: leadPost.slug })
                      }
                      className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                    >
                      {leadPost.title}
                    </button>
                  </h2>
                  <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-6">
                    {leadPost.excerpt}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#EBE6DF] flex items-center justify-between gap-4">
                  <div className="text-xs text-[#57534E]">
                    By <span className="font-semibold text-[#1C1917]">{leadPost.authorName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ view: 'post', slug: leadPost.slug })
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Read Essay
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          </section>
        )
      )}

      {/* Tier 2 & 3: Latest Posts Section + Category Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E5DFD5]">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Latest Publications
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              Curated technical essays, architecture notes, and database guides.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 bg-[#EBE6DF]/70 p-1 rounded-lg"
            role="tablist"
            aria-label="Filter articles by category"
          >
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat.slug
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {filteredLatest.length === 0 ? (
          <div className="bg-white border border-[#E5DFD5] rounded-lg p-12 text-center">
            <p className="text-sm text-[#57534E] mb-4">
              No published articles exist in this category yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1C1917] rounded-md hover:bg-[#1E3A8A] transition-colors cursor-pointer"
            >
              Show All Articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredLatest.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-[#E5DFD5] rounded-lg overflow-hidden flex flex-col hover:border-[#C7BEB0] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'post', slug: post.slug })}
                  className="aspect-[4/3] w-full bg-[#EBE6DF] overflow-hidden cursor-pointer block"
                >
                  <ArticleImage
                    src={post.featuredImage}
                    alt={post.title}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                  />
                </button>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#78716C] mb-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'blogs', categorySlug: post.categorySlug })
                      }
                      className="font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                    >
                      {post.categoryName}
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(post.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTimeMinutes} min</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug mb-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'post', slug: post.slug })}
                      className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed line-clamp-3 flex-1 mb-5">
                    {post.excerpt}
                  </p>
                  <div className="pt-4 border-t border-[#EBE6DF] flex items-center justify-between text-xs text-[#78716C]">
                    <span>By {post.authorName}</span>
                    <span className="tabular-nums">{post.views} reads</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

interface BlogsViewProps {
  posts: Post[];
  categories: Category[];
  initialCategorySlug?: string;
  initialQuery?: string;
  loading: boolean;
  onNavigate: (route: PublicRoute) => void;
}

export const BlogsView: React.FC<BlogsViewProps> = ({
  posts,
  categories,
  initialCategorySlug = 'all',
  initialQuery = '',
  loading,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    setSelectedCategory(initialCategorySlug || 'all');
  }, [initialCategorySlug]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const catMatch =
        selectedCategory === 'all' || p.categorySlug === selectedCategory;
      const queryMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        (p.categoryName && p.categoryName.toLowerCase().includes(q));
      return catMatch && queryMatch;
    });
  }, [posts, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / perPage));
  const paginatedPosts = filteredPosts.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#E5DFD5] pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-2">
          Publication Archive
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              All Blog Articles
            </h1>
            <p className="text-sm text-[#57534E] mt-2">
              Browse {filteredPosts.length} published essays across{' '}
              {categories.length} departments.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, topics, keywords..."
              aria-label="Search blog posts"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D6CEBE] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-6">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#1C1917] text-white border-[#1C1917]'
                : 'bg-white text-[#57534E] border-[#E5DFD5] hover:border-[#1C1917]'
            }`}
          >
            All ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                  : 'bg-white text-[#57534E] border-[#E5DFD5] hover:border-[#1C1917]'
              }`}
            >
              {cat.name} ({cat.postCount ?? 0})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-lg bg-[#EBE6DF]/60 animate-pulse" />
          ))}
        </div>
      ) : paginatedPosts.length === 0 ? (
        <div className="bg-white border border-[#E5DFD5] rounded-lg p-12 text-center">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
            No matching articles found
          </h2>
          <p className="text-sm text-[#57534E] mb-6">
            Try adjusting your search keywords or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1C1917] rounded-md hover:bg-[#1E3A8A] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {paginatedPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-[#E5DFD5] rounded-lg overflow-hidden flex flex-col hover:border-[#C7BEB0] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'post', slug: post.slug })}
                  className="aspect-[4/3] w-full bg-[#EBE6DF] overflow-hidden cursor-pointer block"
                >
                  <ArticleImage
                    src={post.featuredImage}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#78716C] mb-2">
                    <span className="font-semibold text-[#1E3A8A]">
                      {post.categoryName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug mb-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'post', slug: post.slug })}
                      className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </h2>
                  <p className="text-sm text-[#57534E] leading-relaxed line-clamp-3 flex-1 mb-4">
                    {post.excerpt}
                  </p>
                  <div className="pt-4 border-t border-[#EBE6DF] flex items-center justify-between text-xs text-[#78716C]">
                    <span>By {post.authorName}</span>
                    <span className="tabular-nums">{post.views} reads</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 text-xs font-semibold rounded-md border tabular-nums transition-colors cursor-pointer ${
                    p === page
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-white text-[#57534E] border-[#E5DFD5] hover:border-[#1C1917]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface BlogDetailViewProps {
  slug: string;
  onNavigate: (route: PublicRoute) => void;
}

export const BlogDetailView: React.FC<BlogDetailViewProps> = ({
  slug,
  onNavigate,
}) => {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Comment form state
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [commentFeedback, setCommentFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/posts/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Article not found.');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setPost(data.post);
          setComments(data.comments || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load article.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docHeight)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    setSubmitting(true);
    setCommentFeedback(null);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          authorEmail,
          content: commentText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommentFeedback({
          type: 'error',
          message: data.error || 'Could not post comment.',
        });
      } else {
        setComments((prev) => [data, ...prev]);
        setAuthorName('');
        setAuthorEmail('');
        setCommentText('');
        setCommentFeedback({
          type: 'success',
          message: 'Your comment has been published.',
        });
      }
    } catch {
      setCommentFeedback({
        type: 'error',
        message: 'Network error while posting comment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-6">
        <div className="h-8 w-40 bg-[#EBE6DF] rounded animate-pulse" />
        <div className="h-14 w-full bg-[#EBE6DF] rounded animate-pulse" />
        <div className="h-72 w-full bg-[#EBE6DF] rounded animate-pulse" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold mb-3">
          Article Not Found
        </h1>
        <p className="text-sm text-[#57534E] mb-6">{error}</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'blogs' })}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#1C1917] rounded-md cursor-pointer"
        >
          Return to Blogs
        </button>
      </div>
    );
  }

  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div>
      {/* Thin Reading Depth Bar */}
      <div className="fixed top-16 left-0 right-0 h-0.5 bg-transparent z-30 pointer-events-none no-print">
        <div
          className="h-full bg-[#1E3A8A] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'blogs' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Archive
        </button>

        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] mb-3">
            <button
              type="button"
              onClick={() =>
                onNavigate({ view: 'blogs', categorySlug: post.categorySlug })
              }
              className="font-semibold text-[#9A3412] hover:underline cursor-pointer"
            >
              {post.categoryName}
            </button>
            <span aria-hidden="true">·</span>
            <span>{formatDate(post.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.views} reads</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1C1917] leading-[1.15] mb-4">
            {post.title}
          </h1>
          <p className="text-lg text-[#57534E] leading-relaxed mb-6">
            {post.excerpt}
          </p>

          <div className="py-4 border-y border-[#E5DFD5] flex items-center justify-between text-xs text-[#57534E]">
            <span>
              Written by{' '}
              <strong className="text-[#1C1917] font-semibold">
                {post.authorName}
              </strong>
            </span>
            <span>Published in {post.categoryName}</span>
          </div>
        </header>

        {post.featuredImage && (
          <figure className="mb-10">
            <div className="aspect-[16/9] rounded-lg overflow-hidden bg-[#EBE6DF] border border-[#E5DFD5]">
              <ArticleImage
                src={post.featuredImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-xs font-serif italic text-[#78716C] mt-2.5">
              Fig. 1 — {post.title}
            </figcaption>
          </figure>
        )}

        <div className="space-y-6 text-[#292524] text-[1.0625rem] leading-[1.8]">
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#1C1917]'
                  : ''
              }
            >
              {para}
            </p>
          ))}
        </div>

        {/* Comments Section */}
        <section className="mt-14 pt-10 border-t border-[#E5DFD5]">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-6">
            Reader Discussion ({comments.length})
          </h2>

          <form
            onSubmit={handleSubmitComment}
            className="bg-white border border-[#E5DFD5] rounded-lg p-6 mb-8"
          >
            <h3 className="text-sm font-semibold text-[#1C1917] mb-4">
              Leave a Comment
            </h3>
            {commentFeedback && (
              <div
                className={`mb-4 px-4 py-2.5 rounded-md text-xs font-medium ${
                  commentFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {commentFeedback.message}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                Comment
              </label>
              <textarea
                rows={3}
                required
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share your perspective on this article..."
                className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Post Comment'}
            </button>
          </form>

          {comments.length === 0 ? (
            <p className="text-sm text-[#78716C]">
              No comments yet. Be the first reader to start the discussion.
            </p>
          ) : (
            <div className="divide-y divide-[#E5DFD5]">
              {comments.map((comment) => (
                <div key={comment.id} className="py-5">
                  <div className="flex items-center justify-between text-xs text-[#78716C] mb-1.5">
                    <span className="font-semibold text-[#1C1917]">
                      {comment.authorName}
                    </span>
                    <span>{formatDate(comment.createdAt)}</span>
                  </div>
                  <p className="text-sm text-[#44403C] leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </article>
    </div>
  );
};

interface AboutViewProps {
  siteContent: SiteContent;
  onNavigate: (route: PublicRoute) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  siteContent,
  onNavigate,
}) => {
  const paragraphs = siteContent.aboutBody
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-2">
          About the Platform
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-tight mb-5">
          {siteContent.aboutHeading}
        </h1>
        <p className="text-lg text-[#57534E] leading-relaxed">
          {siteContent.aboutLead}
        </p>
      </div>

      <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#E5DFD5] bg-[#EBE6DF] mb-12">
        <ArticleImage
          src="/src/assets/images/about_editorial_team_1796195178987.jpg"
          alt="Students collaborating on system architecture"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5 text-base text-[#292524] leading-[1.8]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E5DFD5] rounded-lg p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917] mb-4">
              Core Engineering Stack
            </h2>
            <dl className="divide-y divide-[#EBE6DF] text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#78716C]">PHP Deliverable</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  Core PHP 8+ (PDO)
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#78716C]">Relational Schema</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  MySQL (blog_cms)
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#78716C]">Frontend Grid</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  HTML5, CSS3, Bootstrap 5
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#78716C]">Local Environment</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  XAMPP + VS Code
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'project-kit', tab: 'code' })}
              className="mt-6 w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer"
            >
              Inspect Complete PHP Source &amp; Docs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ContactViewProps {
  siteContent: SiteContent;
}

export const ContactView: React.FC<ContactViewProps> = ({ siteContent }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not send message.',
        });
      } else {
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setFeedback({
          type: 'success',
          text: 'Your message has been delivered to the Admin Inbox.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while sending message.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-2">
            Editorial Desk
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mb-4">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-8">
            Send article pitches, project evaluation notes, or technical questions
            directly to the editorial team. All inquiries appear immediately in the
            Admin Messages inbox.
          </p>

          <div className="bg-white border border-[#E5DFD5] rounded-lg p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#1E3A8A] mt-1 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#78716C]">Email</div>
                <div className="text-sm font-medium text-[#1C1917]">
                  {siteContent.contactEmail}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#1E3A8A] mt-1 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#78716C]">Phone</div>
                <div className="text-sm font-medium text-[#1C1917] tabular-nums">
                  {siteContent.contactPhone}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#1E3A8A] mt-1 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#78716C]">
                  Department Address
                </div>
                <div className="text-sm font-medium text-[#1C1917]">
                  {siteContent.contactAddress}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E5DFD5] rounded-lg p-6 sm:p-8"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-6">
              Send a Direct Inquiry
            </h2>

            {feedback && (
              <div
                className={`mb-5 px-4 py-3 rounded-md text-sm flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {feedback.type === 'success' && (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-[#57534E] mb-1.5">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="mb-6">
              <label className="block text-xs font-semibold text-[#57534E] mb-1.5">
                Message
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6CEBE] rounded-md bg-[#FBF9F5] focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
