import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  FileText,
  FolderTree,
  Globe,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  Users as UsersIcon,
} from 'lucide-react';
import {
  AdminStats,
  AuthStatus,
  Category,
  Comment,
  ContactMessage,
  Post,
  PublicRoute,
  SiteContent,
  User,
} from '../types';

type AdminTab =
  | 'dashboard'
  | 'posts'
  | 'categories'
  | 'users'
  | 'comments'
  | 'messages'
  | 'content'
  | 'password';

interface AdminPanelProps {
  authStatus: AuthStatus;
  token: string | null;
  siteContent: SiteContent;
  onAuthSuccess: (token: string, admin: { id: number; name: string; email: string }) => void;
  onLogout: () => void;
  onRefreshPublic: () => Promise<void>;
  onNavigate: (route: PublicRoute) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  authStatus,
  token,
  siteContent,
  onAuthSuccess,
  onLogout,
  onRefreshPublic,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Auth form state
  const [loginEmail, setLoginEmail] = useState('admin@inkwellcs.edu');
  const [loginPassword, setLoginPassword] = useState('');
  const [setupName, setSetupName] = useState('Department Editorial Admin');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Admin data states
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Post Editor Modal / Inline State
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategoryId, setPostCategoryId] = useState<number>(1);
  const [postAuthorId, setPostAuthorId] = useState<number>(1);
  const [postStatus, setPostStatus] = useState<'published' | 'draft'>('published');
  const [postFeatured, setPostFeatured] = useState(false);
  const [postImage, setPostImage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<number | null>(null);

  // User Form State
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<'editor' | 'author' | 'reader'>('author');
  const [userBio, setUserBio] = useState('');

  // Website Content Form State
  const [contentForm, setContentForm] = useState<SiteContent>(siteContent);

  // Password Change State
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  useEffect(() => {
    setContentForm(siteContent);
  }, [siteContent]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token || ''}`,
    }),
    [token]
  );

  const fetchAdminBundle = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const [sRes, pRes, cRes, uRes, cmRes, mRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: authHeaders() }),
        fetch('/api/admin/posts', { headers: authHeaders() }),
        fetch('/api/admin/categories', { headers: authHeaders() }),
        fetch('/api/admin/users', { headers: authHeaders() }),
        fetch('/api/admin/comments', { headers: authHeaders() }),
        fetch('/api/admin/messages', { headers: authHeaders() }),
      ]);
      if (sRes.status === 401) {
        onLogout();
        return;
      }
      const [sData, pData, cData, uData, cmData, mData] = await Promise.all([
        sRes.json(),
        pRes.json(),
        cRes.json(),
        uRes.json(),
        cmRes.json(),
        mRes.json(),
      ]);
      setStats(sData);
      setPosts(pData);
      setCategories(cData);
      setUsers(uData);
      setComments(cmData);
      setMessages(mData);
    } catch {
      showNotice('error', 'Failed to load admin records.');
    } finally {
      setLoadingData(false);
    }
  }, [token, authHeaders, onLogout]);

  useEffect(() => {
    if (token && authStatus.authenticated) {
      fetchAdminBundle();
    }
  }, [token, authStatus.authenticated, fetchAdminBundle]);

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (setupPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (setupPassword !== setupConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: setupName,
          email: loginEmail,
          password: setupPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
      } else {
        onAuthSuccess(data.token, data.admin);
      }
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials.');
      } else {
        setLoginPassword('');
        onAuthSuccess(data.token, data.admin);
      }
    } catch {
      setAuthError('Network error during login.');
    } finally {
      setAuthLoading(false);
    }
  };

  // --- Post CRUD ---
  const openNewPostForm = () => {
    setEditingPost(null);
    setPostTitle('');
    setPostExcerpt('');
    setPostContent('');
    setPostCategoryId(categories[0]?.id || 1);
    setPostAuthorId(users[0]?.id || 1);
    setPostStatus('published');
    setPostFeatured(false);
    setPostImage('/src/assets/images/hero_editorial_desk_1796195177487.jpg');
    setShowPostForm(true);
  };

  const openEditPostForm = (post: Post) => {
    setEditingPost(post);
    setPostTitle(post.title);
    setPostExcerpt(post.excerpt);
    setPostContent(post.content);
    setPostCategoryId(post.categoryId);
    setPostAuthorId(post.authorId);
    setPostStatus(post.status);
    setPostFeatured(post.isFeatured);
    setPostImage(post.featuredImage);
    setShowPostForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice('error', data.error || 'Image upload failed.');
      } else {
        setPostImage(data.url);
        showNotice('success', 'Image uploaded and verified.');
      }
    } catch {
      showNotice('error', 'Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: postTitle,
      excerpt: postExcerpt,
      content: postContent,
      categoryId: postCategoryId,
      authorId: postAuthorId,
      status: postStatus,
      isFeatured: postFeatured,
      featuredImage: postImage,
    };

    const url = editingPost
      ? `/api/admin/posts/${editingPost.id}`
      : '/api/admin/posts';
    const method = editingPost ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice('error', data.error || 'Could not save post.');
      return;
    }

    setShowPostForm(false);
    await fetchAdminBundle();
    await onRefreshPublic();
    showNotice('success', editingPost ? 'Post updated.' : 'New post published.');
  };

  const handleDeletePost = async (id: number) => {
    const res = await fetch(`/api/admin/posts/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await fetchAdminBundle();
      await onRefreshPublic();
      showNotice('success', 'Post deleted.');
    }
  };

  // --- Categories CRUD ---
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCatId
      ? `/api/admin/categories/${editingCatId}`
      : '/api/admin/categories';
    const method = editingCatId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders(),
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice('error', data.error || 'Category operation failed.');
      return;
    }
    setCatName('');
    setCatDesc('');
    setEditingCatId(null);
    await fetchAdminBundle();
    await onRefreshPublic();
    showNotice('success', editingCatId ? 'Category updated.' : 'Category created.');
  };

  const handleDeleteCategory = async (id: number) => {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice('error', data.error || 'Cannot delete category.');
      return;
    }
    await fetchAdminBundle();
    await onRefreshPublic();
    showNotice('success', 'Category deleted.');
  };

  // --- Users CRUD ---
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        name: userName,
        email: userEmail,
        role: userRole,
        bio: userBio,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice('error', data.error || 'Could not add user.');
      return;
    }
    setUserName('');
    setUserEmail('');
    setUserBio('');
    await fetchAdminBundle();
    showNotice('success', 'User added.');
  };

  const handleToggleUserStatus = async (user: User) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await fetchAdminBundle();
      showNotice('success', `User marked ${nextStatus}.`);
    }
  };

  const handleDeleteUser = async (id: number) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice('error', data.error || 'Could not delete user.');
      return;
    }
    await fetchAdminBundle();
    showNotice('success', 'User removed.');
  };

  // --- Comments Moderation ---
  const handleToggleComment = async (comment: Comment) => {
    const nextStatus = comment.status === 'approved' ? 'hidden' : 'approved';
    const res = await fetch(`/api/admin/comments/${comment.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await fetchAdminBundle();
      showNotice('success', `Comment ${nextStatus}.`);
    }
  };

  const handleDeleteComment = async (id: number) => {
    const res = await fetch(`/api/admin/comments/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await fetchAdminBundle();
      showNotice('success', 'Comment deleted.');
    }
  };

  // --- Messages ---
  const handleToggleMessageRead = async (msg: ContactMessage) => {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (res.ok) {
      await fetchAdminBundle();
    }
  };

  const handleDeleteMessage = async (id: number) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await fetchAdminBundle();
      showNotice('success', 'Message deleted.');
    }
  };

  // --- Website Content ---
  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/site-content', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(contentForm),
    });
    if (res.ok) {
      await onRefreshPublic();
      showNotice('success', 'Website content updated live.');
    } else {
      showNotice('error', 'Failed to save website content.');
    }
  };

  // --- Change Password ---
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 6 || newPass !== confirmNewPass) {
      showNotice('error', 'New passwords must match and be at least 6 characters.');
      return;
    }
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        currentPassword: currPass,
        newPassword: newPass,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice('error', data.error || 'Could not update password.');
      return;
    }
    setCurrPass('');
    setNewPass('');
    setConfirmNewPass('');
    showNotice('success', 'Admin password updated.');
  };

  // Unauthenticated Gate (First-Run Setup or Sign In)
  if (!authStatus.authenticated || !token) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white border border-[#E5DFD5] rounded-lg p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E3A8A] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Administrator Access</span>
          </div>

          {authStatus.needsSetup ? (
            <>
              <h1 className="font-serif text-2xl font-semibold text-[#1C1917] mb-2">
                Claim Admin Account
              </h1>
              <p className="text-sm text-[#57534E] mb-6">
                No admin password has been set yet. Create your administrator
                password below to unlock the CMS dashboard.
              </p>

              {authError && (
                <div className="mb-4 px-3.5 py-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                  {authError}
                </div>
              )}

              <form onSubmit={handleSetupAdmin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    Administrator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    Choose Password (min. 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={setupConfirm}
                    onChange={(e) => setSetupConfirm(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer"
                >
                  {authLoading ? 'Securing Account...' : 'Create Admin Password'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="font-serif text-2xl font-semibold text-[#1C1917] mb-2">
                Admin Panel Sign In
              </h1>
              <p className="text-sm text-[#57534E] mb-6">
                Enter your administrator credentials to manage posts, categories,
                users, and website settings.
              </p>

              {authError && (
                <div className="mb-4 px-3.5 py-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#D6CEBE] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer"
                >
                  {authLoading ? 'Signing In...' : 'Sign In to Dashboard'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  const sidebarItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'posts', label: 'Blog Posts', icon: <FileText className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'users', label: 'Users', icon: <UsersIcon className="w-4 h-4" /> },
    { id: 'comments', label: 'Comments', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <Mail className="w-4 h-4" /> },
    { id: 'content', label: 'Website Content', icon: <Globe className="w-4 h-4" /> },
    { id: 'password', label: 'Change Password', icon: <KeyRound className="w-4 h-4" /> },
  ];

  const activeLabel = sidebarItems.find((i) => i.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-[#0F172A] text-slate-200 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800">
          <div className="text-sm font-semibold text-white">CMS Control Room</div>
          <div className="text-xs text-slate-400 truncate mt-0.5">
            {authStatus.admin?.email}
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setShowPostForm(false);
              }}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 border border-slate-700 hover:bg-slate-800 rounded-md cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            View Public Site
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-red-200 bg-red-950/60 hover:bg-red-900/80 border border-red-900/50 rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0">
        {/* Top Breadcrumb Bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-500">
            <span>Admin</span>
            <span className="mx-2">/</span>
            <span className="font-semibold text-slate-900">{activeLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('posts');
              openNewPostForm();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Post
          </button>
        </div>

        <div className="p-6 lg:p-8 max-w-6xl">
          {toast && (
            <div
              className={`mb-6 px-4 py-3 rounded-md text-xs font-medium flex items-center gap-2 ${
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {toast.type === 'success' && <Check className="w-4 h-4 shrink-0" />}
              <span>{toast.text}</span>
            </div>
          )}

          {loadingData && !stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-24 bg-slate-200/70 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {/* TAB: DASHBOARD */}
              {activeTab === 'dashboard' && stats && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="text-xs font-medium text-slate-500">Total Blog Posts</div>
                      <div className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                        {stats.totalPosts}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 tabular-nums">
                        {stats.publishedPosts} published / {stats.draftPosts} draft
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="text-xs font-medium text-slate-500">Categories &amp; Users</div>
                      <div className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                        {stats.totalCategories} / {stats.totalUsers}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Active departments &amp; contributors
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="text-xs font-medium text-slate-500">Total Article Reads</div>
                      <div className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                        {stats.totalViews}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 tabular-nums">
                        {stats.totalComments} reader comments
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="text-xs font-medium text-slate-500">Unread Inquiries</div>
                      <div className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                        {stats.unreadMessages}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 tabular-nums">
                        {stats.totalMessages} total messages
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">Recent Articles</h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('posts')}
                          className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          Manage all
                        </button>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {posts.slice(0, 5).map((p) => (
                          <div
                            key={p.id}
                            className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-900 truncate">
                                {p.title}
                              </div>
                              <div className="text-xs text-slate-500">
                                {p.categoryName} · {p.status === 'published' ? 'Published' : 'Draft'}
                              </div>
                            </div>
                            <div className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
                              {p.views} views
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">Latest Contact Messages</h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('messages')}
                          className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          Open inbox
                        </button>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {messages.slice(0, 5).map((m) => (
                          <div key={m.id} className="px-5 py-3 hover:bg-slate-50">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium text-slate-900 truncate">
                                {m.subject}
                              </span>
                              <span
                                className={`text-xs font-medium shrink-0 ${
                                  m.isRead ? 'text-slate-500' : 'text-amber-700'
                                }`}
                              >
                                {m.isRead ? 'Read' : 'Unread'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {m.name} ({m.email})
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: POSTS */}
              {activeTab === 'posts' && (
                <div>
                  {showPostForm ? (
                    <form
                      onSubmit={handleSavePost}
                      className="bg-white border border-slate-200 rounded-lg p-6 space-y-5"
                    >
                      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                        <h2 className="text-lg font-semibold text-slate-900">
                          {editingPost ? 'Edit Blog Post' : 'Create New Blog Post'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setShowPostForm(false)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Post Title
                        </label>
                        <input
                          type="text"
                          required
                          value={postTitle}
                          onChange={(e) => setPostTitle(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Category
                          </label>
                          <select
                            value={postCategoryId}
                            onChange={(e) => setPostCategoryId(Number(e.target.value))}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Author
                          </label>
                          <select
                            value={postAuthorId}
                            onChange={(e) => setPostAuthorId(Number(e.target.value))}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                          >
                            {users.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Publication Status
                          </label>
                          <select
                            value={postStatus}
                            onChange={(e) =>
                              setPostStatus(e.target.value as 'published' | 'draft')
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Short Excerpt
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={postExcerpt}
                          onChange={(e) => setPostExcerpt(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Article Body
                        </label>
                        <textarea
                          rows={9}
                          required
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Upload Featured Image (JPEG / PNG / WebP)
                          </label>
                          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingImage ? 'Uploading...' : 'Choose Image File'}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleImageUpload}
                              className="sr-only"
                            />
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Or Image Path / URL
                          </label>
                          <input
                            type="text"
                            value={postImage}
                            onChange={(e) => setPostImage(e.target.value)}
                            className="w-full px-3.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={postFeatured}
                          onChange={(e) => setPostFeatured(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        Feature as Lead Story on Homepage
                      </label>

                      <div className="pt-2 flex items-center gap-3">
                        <button
                          type="submit"
                          className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                        >
                          {editingPost ? 'Save Changes' : 'Publish Article'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPostForm(false)}
                          className="px-4 py-2.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-900">
                          All Blog Posts ({posts.length})
                        </h2>
                        <button
                          type="button"
                          onClick={openNewPostForm}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Post
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                            <tr>
                              <th className="py-3 px-4 font-semibold">Title</th>
                              <th className="py-3 px-4 font-semibold">Category</th>
                              <th className="py-3 px-4 font-semibold">Status</th>
                              <th className="py-3 px-4 font-semibold text-right">Views</th>
                              <th className="py-3 px-4 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {posts.map((post) => (
                              <tr key={post.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4 font-medium text-slate-900 max-w-xs truncate">
                                  {post.title}
                                </td>
                                <td className="py-3 px-4 text-slate-600">
                                  {post.categoryName}
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`text-xs font-medium ${
                                      post.status === 'published'
                                        ? 'text-emerald-700'
                                        : 'text-amber-700'
                                    }`}
                                  >
                                    {post.status === 'published' ? 'Published' : 'Draft'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                                  {post.views}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditPostForm(post)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePost(post.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: CATEGORIES */}
              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleSaveCategory}
                    className="bg-white border border-slate-200 rounded-lg p-5"
                  >
                    <h2 className="text-sm font-semibold text-slate-900 mb-4">
                      {editingCatId ? 'Rename Category' : 'Add New Category'}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Category Name"
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        className="md:col-span-4 px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        placeholder="Short description"
                        value={catDesc}
                        onChange={(e) => setCatDesc(e.target.value)}
                        className="md:col-span-6 px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                      <button
                        type="submit"
                        className="md:col-span-2 py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                      >
                        {editingCatId ? 'Update' : 'Add'}
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Category Name</th>
                          <th className="py-3 px-4 font-semibold">Slug</th>
                          <th className="py-3 px-4 font-semibold text-right">Posts</th>
                          <th className="py-3 px-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {categories.map((cat) => (
                          <tr key={cat.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-medium text-slate-900">
                              {cat.name}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-500">
                              {cat.slug}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                              {cat.postCount ?? 0}
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCatId(cat.id);
                                  setCatName(cat.name);
                                  setCatDesc(cat.description);
                                }}
                                className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB: USERS */}
              {activeTab === 'users' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddUser}
                    className="bg-white border border-slate-200 rounded-lg p-5"
                  >
                    <h2 className="text-sm font-semibold text-slate-900 mb-4">
                      Add Contributor / User
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="md:col-span-3 px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="md:col-span-3 px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                      <select
                        value={userRole}
                        onChange={(e) =>
                          setUserRole(e.target.value as 'editor' | 'author' | 'reader')
                        }
                        className="md:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="author">Author</option>
                        <option value="editor">Editor</option>
                        <option value="reader">Reader</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Short Bio"
                        value={userBio}
                        onChange={(e) => setUserBio(e.target.value)}
                        className="md:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                      <button
                        type="submit"
                        className="md:col-span-2 py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                      >
                        Add User
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Name</th>
                          <th className="py-3 px-4 font-semibold">Email</th>
                          <th className="py-3 px-4 font-semibold">Role</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-medium text-slate-900">{u.name}</td>
                            <td className="py-3 px-4 text-slate-600">{u.email}</td>
                            <td className="py-3 px-4 capitalize text-slate-700">{u.role}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`text-xs font-medium ${
                                  u.status === 'active'
                                    ? 'text-emerald-700'
                                    : 'text-slate-500'
                                }`}
                              >
                                {u.status === 'active' ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => handleToggleUserStatus(u)}
                                className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                              >
                                Toggle Status
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB: COMMENTS */}
              {activeTab === 'comments' && (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-base font-semibold text-slate-900">
                      Reader Comments ({comments.length})
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {comments.map((c) => (
                      <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-xs text-slate-500 mb-1">
                            <strong className="text-slate-900">{c.authorName}</strong> ({c.authorEmail}) on{' '}
                            <span className="font-medium text-slate-700">{c.postTitle}</span>
                          </div>
                          <p className="text-sm text-slate-700">{c.content}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-medium mr-2 ${
                              c.status === 'approved' ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {c.status === 'approved' ? 'Approved' : 'Hidden'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleComment(c)}
                            className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                          >
                            {c.status === 'approved' ? 'Hide' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(c.id)}
                            className="px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: MESSAGES */}
              {activeTab === 'messages' && (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-base font-semibold text-slate-900">
                      Contact Messages ({messages.length})
                    </h2>
                  </div>
                  {messages.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No messages received yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {messages.map((m) => (
                        <div key={m.id} className="p-5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                            <div>
                              <h3 className="text-sm font-semibold text-slate-900">
                                {m.subject}
                              </h3>
                              <div className="text-xs text-slate-500">
                                From {m.name} ({m.email}) ·{' '}
                                <span
                                  className={
                                    m.isRead ? 'text-slate-500' : 'text-amber-700 font-semibold'
                                  }
                                >
                                  {m.isRead ? 'Read' : 'Unread'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleMessageRead(m)}
                                className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                              >
                                {m.isRead ? 'Mark Unread' : 'Mark Read'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMessage(m.id)}
                                className="px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: WEBSITE CONTENT */}
              {activeTab === 'content' && (
                <form
                  onSubmit={handleSaveSiteContent}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
                    Manage Website Content
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Website Title
                      </label>
                      <input
                        type="text"
                        value={contentForm.siteTitle}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, siteTitle: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Hero Eyebrow
                      </label>
                      <input
                        type="text"
                        value={contentForm.heroEyebrow}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroEyebrow: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Homepage Hero Headline
                    </label>
                    <input
                      type="text"
                      value={contentForm.heroTitle}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, heroTitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Homepage Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={contentForm.heroSubtitle}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, heroSubtitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      About Page Heading
                    </label>
                    <input
                      type="text"
                      value={contentForm.aboutHeading}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, aboutHeading: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      About Page Content
                    </label>
                    <textarea
                      rows={4}
                      value={contentForm.aboutBody}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, aboutBody: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        value={contentForm.contactEmail}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, contactEmail: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="text"
                        value={contentForm.contactPhone}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, contactPhone: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Address
                      </label>
                      <input
                        type="text"
                        value={contentForm.contactAddress}
                        onChange={(e) =>
                          setContentForm({
                            ...contentForm,
                            contactAddress: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Footer Copyright Text
                    </label>
                    <input
                      type="text"
                      value={contentForm.footerText}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, footerText: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                  >
                    Save Website Content
                  </button>
                </form>
              )}

              {/* TAB: CHANGE PASSWORD */}
              {activeTab === 'password' && (
                <form
                  onSubmit={handleChangePassword}
                  className="bg-white border border-slate-200 rounded-lg p-6 max-w-md space-y-4"
                >
                  <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
                    Change Administrator Password
                  </h2>
                  {authStatus.hasEnvOverride ? (
                    <p className="text-xs text-slate-600">
                      Password is currently controlled by the server{' '}
                      <code className="font-mono">ADMIN_PASSCODE</code> environment
                      secret.
                    </p>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Current Password
                        </label>
                        <input
                          type="password"
                          required
                          value={currPass}
                          onChange={(e) => setCurrPass(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          New Password (min. 6 characters)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={confirmNewPass}
                          onChange={(e) => setConfirmNewPass(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                      >
                        Update Password
                      </button>
                    </>
                  )}
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
