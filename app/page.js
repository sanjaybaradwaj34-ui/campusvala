'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ExternalLink, Wand2, Bookmark, ShieldCheck, RefreshCw, AlertTriangle, Building2 } from 'lucide-react';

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

const FEATURED_COMPANIES = [
  { name: 'TCS', url: 'https://www.tcs.com/careers/india', query: 'TCS fresher' },
  { name: 'Infosys', url: 'https://www.infosys.com/careers/', query: 'Infosys fresher' },
  { name: 'Wipro', url: 'https://careers.wipro.com/', query: 'Wipro fresher' },
  { name: 'Deloitte', url: 'https://usijobs.deloitte.com/en_US/careersUSI', query: 'Deloitte India fresher' },
  { name: 'Capgemini', url: 'https://www.capgemini.com/in-en/careers/', query: 'Capgemini India fresher' },
  { name: 'ABB', url: 'https://careers.abb/global/en/home', query: 'ABB India graduate' },
  { name: 'Siemens', url: 'https://jobs.siemens.com/', query: 'Siemens India fresher' },
  { name: 'Schneider Electric', url: 'https://www.se.com/in/en/about-us/careers/overview/', query: 'Schneider Electric India' },
  { name: 'BHEL', url: 'https://www.bhel.com/career-bhel', query: 'BHEL trainee' },
  { name: 'Amazon India', url: 'https://jobs.amazon.in/', query: 'Amazon India fresher' },
  { name: 'Genpact', url: 'https://www.genpact.com/careers', query: 'Genpact India fresher' },
  { name: 'HDFC Bank', url: 'https://www.hdfc.bank.in/careers', query: 'HDFC Bank fresher' },
  { name: 'ICICI Bank', url: 'https://www.icicicareers.com/', query: 'ICICI Bank fresher' },
];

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
    try {
      const savedBranch = localStorage.getItem('campusvala_branch');
      const savedCgpa = localStorage.getItem('campusvala_cgpa');
      if (savedBranch) setBranch(savedBranch);
      if (savedCgpa) setCgpa(parseFloat(savedCgpa) || 7.0);
    } catch (e) {}
    loadJobs('fresher engineer', 'ALL');
  }, []);

  async function loadJobs(qText = 'fresher engineer', loc = city) {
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
    const queryMap = {
      ALL: 'fresher engineer',
      CSE: 'software engineer fresher',
      EEE: 'electrical engineer graduate trainee',
      ECE: 'electronics embedded engineer fresher',
      MECH: 'mechanical engineer graduate trainee',
      CIVIL: 'civil engineer graduate trainee',
      OTHER: 'fresher graduate analyst support',
    };
    if (!search.trim()) {
      loadJobs(queryMap[val] || 'fresher engineer', city);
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
            Live India Fresher Jobs • Direct Company Links (No BeBee Spam)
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
            loadJobs(search || 'fresher engineer', city);
          }}
          className="flex flex-col sm:flex-row gap-2.5 pt-1 max-w-3xl"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, or skill (e.g., EEE, Java, TCS, Analyst, Support)..."
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              loadJobs(search || 'fresher engineer', e.target.value);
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

      {/* Official Indian MNC & Core Company Portals */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-indigo-600" /> Top Indian MNC & Core Engineering Official Career Portals
          </h2>
          <span className="text-[11px] text-slate-400 hidden sm:inline">Click a company to open its official site</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {FEATURED_COMPANIES.map((co) => (
            <a
              key={co.name}
              href={co.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-slate-800 hover:text-indigo-700 transition flex items-center gap-1"
            >
              {co.name} <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          ))}
        </div>
      </section>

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
            onClick={() => loadJobs(search || 'fresher engineer', city)}
            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold flex items-center gap-1 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Reload Jobs
          </button>
        </div>
        <span className="text-slate-500 font-semibold">
          Showing {filtered.length} verified India roles {source ? `(${source})` : ''}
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
          Loading live India fresher jobs...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500 space-y-2">
          <p className="font-semibold text-slate-700">No jobs matched this exact stream & filter.</p>
          <p className="text-xs">Try clicking <strong>All Roles</strong> or <strong>Reload Jobs</strong>.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((job) => {
            const saved = Boolean(savedIds[job.id]);
            return (
              <article key={job.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                      {job.category}
                    </span>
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
