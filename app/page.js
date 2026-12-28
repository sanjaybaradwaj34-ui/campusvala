'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ExternalLink, Wand2, Bookmark, ShieldCheck, RefreshCw, AlertTriangle, Building2, ArrowRight, BadgeCheck } from 'lucide-react';

const CATEGORIES = [
  'ALL',
  'Software & IT',
  'Core Engineering',
  'Data & AI',
  'Internships',
  'Sales & BD',
  'Support & Call Centre',
  'Data Entry & Back Office',
  'Banking & Finance',
];

const STREAM_QUERIES = {
  ALL: 'fresher graduate trainee India TCS Infosys Accenture Siemens ABB',
  CSE: 'fresher software engineer TCS Infosys Wipro Deloitte Accenture Capgemini',
  EEE: 'electrical graduate engineer trainee ABB Siemens Schneider BHEL Tata Power L&T',
  ECE: 'electronics embedded VLSI fresher Qualcomm Intel Bosch Honeywell Siemens',
  MECH: 'mechanical graduate engineer trainee Tata Motors Mahindra L&T Bosch Siemens',
  CIVIL: 'civil graduate engineer trainee L&T Tata Projects UltraTech Shapoorji',
  OTHER: 'fresher graduate analyst support banking Amazon Genpact Deloitte HDFC ICICI',
};

export default function JobExplorerPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [source, setSource] = useState('');
  const [jsearchStatus, setJsearchStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [branch, setBranch] = useState('ALL');
  const [cgpa, setCgpa] = useState(7.0);
  const [savedIds, setSavedIds] = useState({});

  useEffect(() => {
    let initialBranch = 'ALL';
    try {
      const savedBranch = localStorage.getItem('campusvala_branch');
      const savedCgpa = localStorage.getItem('campusvala_cgpa');
      if (savedBranch) {
        initialBranch = savedBranch;
        setBranch(savedBranch);
      }
      if (savedCgpa) setCgpa(parseFloat(savedCgpa) || 7.0);
    } catch (e) {}
    loadJobs(STREAM_QUERIES[initialBranch] || STREAM_QUERIES.ALL, 'ALL');
  }, []);

  async function loadJobs(qText = STREAM_QUERIES.ALL, loc = city) {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/jobs?q=${encodeURIComponent(qText || 'fresher')}&city=${encodeURIComponent(loc)}&_t=${Date.now()}`
      );
      const data = await res.json();
      setJobs(data.jobs || []);
      setSource(data.source || '');
      setJsearchStatus(data.jsearchStatus || '');
    } catch (e) {
      setJobs([]);
    }
    setLoading(false);
  }

  function handleBranchChange(val) {
    setBranch(val);
    try {
      localStorage.setItem('campusvala_branch', val);
    } catch (e) {}
    if (!search.trim()) {
      loadJobs(STREAM_QUERIES[val] || STREAM_QUERIES.ALL, city);
    }
  }

  function handleCgpaChange(val) {
    const n = parseFloat(val) || 0;
    setCgpa(n);
    try {
      localStorage.setItem('campusvala_cgpa', String(n));
    } catch (e) {}
  }

  const filtered = jobs.filter((j) => {
    if (category !== 'ALL' && j.category !== category) return false;
    if (branch !== 'ALL') {
      const branches = j.branches || [];
      if (!branches.includes(branch) && !branches.includes('OTHER')) return false;
      if (cgpa < (j.minCgpa || 6)) return false;
    }
    if (city !== 'ALL' && !`${j.location}`.toLowerCase().includes(city.toLowerCase())) return false;
    if (search.trim()) {
      const hay = `${j.title} ${j.company} ${j.skills?.join(' ')} ${j.location}`.toLowerCase();
      if (!hay.includes(search.toLowerCase().trim())) return false;
    }
    return true;
  });

  function handleTailor(job) {
    try {
      localStorage.setItem('campusvala_target_job', JSON.stringify(job));
    } catch (e) {}
    router.push('/resume-studio');
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-indigo-200">
            Fresher-Only • Major Known Companies Prioritized
          </span>
          {source === 'live-india-ats' && jsearchStatus && jsearchStatus !== 'not-configured' && (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-200 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> JSearch status: {jsearchStatus}
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight max-w-3xl">
          Real fresher jobs with <span className="text-indigo-300">direct application links</span> & an AI Dual-PDF Resume Studio.
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadJobs(search || STREAM_QUERIES[branch] || STREAM_QUERIES.ALL, city);
          }}
          className="flex flex-col sm:flex-row gap-2.5 pt-1 max-w-3xl"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, or skill (e.g., TCS, ABB, EEE, Analyst)..."
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              loadJobs(search || STREAM_QUERIES[branch] || STREAM_QUERIES.ALL, e.target.value);
            }}
            className="px-4 py-3 rounded-xl text-sm font-medium text-slate-900 bg-white"
          >
            <option value="ALL">All India</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Pune">Pune</option>
            <option value="Chennai">Chennai</option>
            <option value="Noida">Noida / NCR</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Remote">Remote</option>
          </select>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl text-sm font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition flex items-center justify-center gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Search Live
          </button>
        </form>
      </section>

      {/* Shortcut Banner to Branch-Wise Company Career Portals */}
      <Link
        href="/guides#portals"
        className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 transition"
      >
        <span className="text-xs sm:text-sm font-bold text-indigo-950 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-600" />
          Looking for TCS, Infosys, ABB, Siemens, Qualcomm, Tata Motors, L&amp;T, Deloitte or HDFC Bank?
        </span>
        <span className="text-xs font-extrabold text-indigo-700 flex items-center gap-1">
          Open All Company Career Portals by Branch <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </Link>

      {/* Quick Eligibility Bar + Reload */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Stream / Eligibility:
          </span>
          <select
            value={branch}
            onChange={(e) => handleBranchChange(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 font-semibold"
          >
            <option value="ALL">All Streams</option>
            <option value="CSE">CSE / IT</option>
            <option value="EEE">EEE</option>
            <option value="ECE">ECE</option>
            <option value="MECH">Mechanical</option>
            <option value="CIVIL">Civil</option>
            <option value="OTHER">Other / Non-Engg</option>
          </select>
          <label className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg font-semibold">
            CGPA:
            <input
              type="number"
              min="4"
              max="10"
              step="0.1"
              value={cgpa}
              onChange={(e) => handleCgpaChange(e.target.value)}
              className="w-12 bg-white px-1.5 py-0.5 rounded text-center"
            />
          </label>
          <button
            type="button"
            onClick={() => loadJobs(search || STREAM_QUERIES[branch] || STREAM_QUERIES.ALL, city)}
            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold flex items-center gap-1 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Reload Jobs
          </button>
        </div>
        <span className="text-slate-500 font-semibold">
          Showing {filtered.length} fresher roles {source ? `(${source})` : ''}
        </span>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              category === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
            }`}
          >
            {c === 'ALL' ? 'All Roles' : c}
          </button>
        ))}
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm font-semibold text-slate-500">
          Loading fresher jobs from known companies in India...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500 space-y-2">
          <p className="font-semibold text-slate-700">No fresher roles matched this exact filter right now.</p>
          <p className="text-xs">
            Try clicking <strong>All Roles</strong>, <strong>Reload Jobs</strong>, or check the{' '}
            <Link href="/guides#portals" className="text-indigo-600 font-bold underline">
              official company career portals by branch
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((job) => {
            const saved = Boolean(savedIds[job.id]);
            return (
              <article key={job.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        {job.category}
                      </span>
                      {job.isMajorCompany && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 flex items-center gap-0.5">
                          <BadgeCheck className="w-3 h-3" /> Major Company
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setSavedIds((prev) => ({ ...prev, [job.id]: !prev[job.id] }))}
                      className={`p-1.5 rounded-lg ${saved ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:bg-slate-100'}`}
                      aria-label="Save job"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{job.title}</h2>
                    <p className="text-xs font-semibold text-slate-600 mt-0.5">
                      {job.company} • <span className="font-normal text-slate-500">{job.location}</span>
                    </p>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700">{job.salary}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(job.skills || []).slice(0, 5).map((sk) => (
                      <span key={sk} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleTailor(job)}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center justify-center gap-1.5"
                  >
                    <Wand2 className="w-3.5 h-3.5" /> Tailor Resume
                  </button>
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition flex items-center justify-center gap-1.5"
                  >
                    Direct Apply <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
