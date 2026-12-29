'use client';

import { useState, useMemo } from 'react';
import { ExternalLink, Building2, Search } from 'lucide-react';

export default function PortalsDirectory({ branches }) {
  const [activeBranch, setActiveBranch] = useState(branches[0]?.id || 'cse');
  const [query, setQuery] = useState('');

  const totalCount = useMemo(
    () => branches.reduce((acc, b) => acc + b.companies.length, 0),
    [branches]
  );

  const visibleBranches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = activeBranch === 'all' ? branches : branches.filter((b) => b.id === activeBranch);
    if (!q) return base;
    return base
      .map((b) => ({
        ...b,
        companies: b.companies.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.role.toLowerCase().includes(q)
        ),
      }))
      .filter((b) => b.companies.length > 0);
  }, [branches, activeBranch, query]);

  return (
    <section id="portals" className="space-y-5 scroll-mt-24">
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-300" />
              <h2 className="text-xl font-extrabold">
                Official Company Career Portals by Branch ({totalCount} Companies)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-indigo-100">
              Select your branch or search any company below to open its official careers page directly.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company or role (e.g. TCS, ABB, PSU)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder:text-indigo-200/70 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {branches.map((b) => {
            const selected = activeBranch === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBranch(b.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  selected
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {b.label} ({b.companies.length})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveBranch('all')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeBranch === 'all'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            All Streams ({totalCount})
          </button>
        </div>
      </div>

      {visibleBranches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No companies matched &ldquo;{query}&rdquo; in this branch. Try switching to <strong>All Streams</strong>.
        </div>
      ) : (
        <div className="space-y-6">
          {visibleBranches.map((branch) => (
            <div
              key={branch.id}
              id={branch.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4 scroll-mt-24"
            >
              <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{branch.label}</h3>
                  <p className="text-xs text-slate-500">{branch.subtitle}</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700">
                  {branch.companies.length} Official Portals
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {branch.companies.map((c) => (
                  <a
                    key={`${branch.id}-${c.name}`}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 group-hover:text-indigo-700 truncate">
                        {c.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{c.role}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
