'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Building2, Briefcase } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Resume Studio', icon: FileText, match: (p) => p === '/' || p === '/resume-studio' },
  { href: '/guides', label: 'Company Portals', icon: Building2, match: (p) => p.startsWith('/guides') },
  { href: '/jobs', label: 'Job Explorer', icon: Briefcase, match: (p) => p.startsWith('/jobs') },
];

export default function Navbar() {
  const pathname = usePathname() || '/';

  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.match(pathname);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 sm:px-5 md:px-6 py-2.5 md:py-3 rounded-xl text-xs sm:text-sm md:text-[15px] font-bold transition-all ${
              isActive
                ? 'bg-indigo-600 text-white border-2 border-indigo-600 shadow-md ring-2 ring-indigo-200'
                : 'bg-slate-100 hover:bg-indigo-50 text-slate-800 hover:text-indigo-700 border-2 border-slate-200 hover:border-indigo-300 shadow-sm'
            }`}
          >
            <Icon className={`w-4 h-4 hidden sm:inline-block ${isActive ? 'text-white' : 'text-indigo-600'}`} />
            <span>{item.label}</span>
            {isActive && (
              <span className="hidden md:inline-block w-2 h-2 rounded-full bg-emerald-300" aria-hidden="true" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
