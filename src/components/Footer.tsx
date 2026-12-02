import React from 'react';
import { Category, PublicRoute, SiteContent } from '../types';

interface FooterProps {
  siteContent: SiteContent;
  categories: Category[];
  onNavigate: (route: PublicRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteContent,
  categories,
  onNavigate,
}) => {
  return (
    <footer className="bg-white border-t border-[#E5DFD5] mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#EBE6DF]">
          <div className="md:col-span-5">
            <div className="font-serif text-xl font-bold text-[#1C1917] mb-2">
              {siteContent.siteTitle}
            </div>
            <p className="text-sm text-[#57534E] leading-relaxed max-w-md">
              {siteContent.heroSubtitle}
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-3">
              Navigation
            </div>
            <ul className="space-y-2 text-sm text-[#57534E]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' })}
                  className="hover:text-[#1C1917] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'blogs' })}
                  className="hover:text-[#1C1917] transition-colors cursor-pointer"
                >
                  All Articles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'about' })}
                  className="hover:text-[#1C1917] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'contact' })}
                  className="hover:text-[#1C1917] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-3">
              Departments &amp; Tools
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#57534E] mb-4">
              {categories.slice(0, 4).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'blogs', categorySlug: cat.slug })}
                  className="hover:text-[#1E3A8A] transition-colors cursor-pointer"
                >
                  {cat.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 text-sm font-medium">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'project-kit', tab: 'code' })}
                className="text-[#1E3A8A] hover:underline cursor-pointer"
              >
                PHP &amp; MySQL Project Kit
              </button>
              <span aria-hidden="true" className="text-[#D6CEBE]">
                /
              </span>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'admin' })}
                className="text-[#1C1917] hover:underline cursor-pointer"
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#78716C]">
          <p>{siteContent.footerText}</p>
          <p>{siteContent.contactEmail}</p>
        </div>
      </div>
    </footer>
  );
};
