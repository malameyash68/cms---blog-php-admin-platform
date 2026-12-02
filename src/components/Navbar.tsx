import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PublicRoute } from '../types';

interface NavbarProps {
  siteTitle: string;
  route: PublicRoute;
  onNavigate: (route: PublicRoute) => void;
  isAuthenticated: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  siteTitle,
  route,
  onNavigate,
  isAuthenticated,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: PublicRoute; active: boolean }[] = [
    { label: 'Home', target: { view: 'home' }, active: route.view === 'home' },
    {
      label: 'Blogs',
      target: { view: 'blogs' },
      active: route.view === 'blogs' || route.view === 'post',
    },
    { label: 'About', target: { view: 'about' }, active: route.view === 'about' },
    { label: 'Contact', target: { view: 'contact' }, active: route.view === 'contact' },
    {
      label: 'Project Kit',
      target: { view: 'project-kit', tab: 'code' },
      active: route.view === 'project-kit',
    },
  ];

  const handleSelect = (target: PublicRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E5DFD5] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect({ view: 'home' })}
          className="font-serif text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1E3A8A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded"
        >
          {siteTitle || 'Inkwell CS'}
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleSelect(item.target)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded ${
                item.active
                  ? 'text-[#1C1917] border-b-2 border-[#1E3A8A]'
                  : 'text-[#57534E] hover:text-[#1C1917] border-b-2 border-transparent hover:border-[#D6CEBE]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect({ view: 'admin' })}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1E3A8A]"
          >
            {isAuthenticated ? 'Admin Dashboard' : 'Admin Panel'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#1C1917] hover:bg-[#EBE6DF] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5DFD5] bg-[#FBF9F5] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleSelect(item.target)}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                item.active
                  ? 'bg-[#EBE6DF] text-[#1C1917]'
                  : 'text-[#57534E] hover:bg-[#F3EFE8] hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5DFD5]">
            <button
              type="button"
              onClick={() => handleSelect({ view: 'admin' })}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1C1917] rounded-md hover:bg-[#1E3A8A] transition-colors"
            >
              {isAuthenticated ? 'Admin Dashboard' : 'Admin Panel'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
