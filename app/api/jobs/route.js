import { NextResponse } from 'next/server';

const SENIOR_BLOCKLIST = /\b(senior|sr\.?|lead|principal|staff|director|vp|vice president|head of|manager|architect|chief|partner|distinguished)\b/i;

function classifyCategory(title = '', desc = '') {
  const t = `${title} ${desc}`.toLowerCase();
  if (/intern|trainee|apprentice|campus/.test(t)) return 'Internships';
  if (/electrical|power systems|plc|scada|embedded|firmware|vlsi|mechanical|civil|autocad|solidworks|eee|ece/.test(t)) return 'Core Engineering';
  if (/data analyst|data scientist|machine learning|analytics|power bi|business intelligence|\bai\b|\bml\b/.test(t)) return 'Data & AI';
  if (/sales|business development|account executive|inside sales|presales/.test(t)) return 'Sales & BD';
  if (/customer support|call centre|call center|voice process|technical support|service desk|helpdesk/.test(t)) return 'Support & Call Centre';
  if (/data entry|back office|catalog|operations associate|process associate|coordinator/.test(t)) return 'Data Entry & Back Office';
  if (/bank|finance|accounting|audit|kyc|relationship officer/.test(t)) return 'Banking & Finance';
  return 'Software & IT';
}

function inferSkills(title = '', desc = '', cat = 'Software & IT') {
  const text = `${title} ${desc}`.toLowerCase();
  const vocab = [
    ['java', 'Java'], ['python', 'Python'], ['javascript', 'JavaScript'], ['react', 'React'],
    ['node', 'Node.js'], ['sql', 'SQL'], ['aws', 'AWS'], ['docker', 'Docker'], ['git', 'Git'],
    ['linux', 'Linux'], ['power bi', 'Power BI'], ['excel', 'MS Excel'], ['matlab', 'MATLAB'],
    ['plc', 'PLC'], ['scada', 'SCADA'], ['autocad', 'AutoCAD'], ['solidworks', 'SolidWorks'],
    ['embedded', 'Embedded C'], ['verilog', 'Verilog'], ['crm', 'CRM'], ['communication', 'Communication'],
    ['testing', 'QA / Testing'], ['rest', 'REST APIs'], ['data structures', 'Data Structures'],
  ];
  const found = vocab.filter(([k]) => text.includes(k)).map(([, v]) => v);
  if (found.length >= 3) return found.slice(0, 6);
  const defaults = {
    'Software & IT': ['Java', 'Python', 'SQL', 'Git', 'REST APIs'],
    'Core Engineering': ['Power Systems', 'MATLAB', 'PLC', 'AutoCAD', 'Testing'],
    'Data & AI': ['Python', 'SQL', 'MS Excel', 'Power BI', 'Statistics'],
    'Internships': ['Problem Solving', 'Git', 'Communication', 'Fundamentals'],
    'Sales & BD': ['Communication', 'CRM', 'Lead Generation', 'Negotiation'],
    'Support & Call Centre': ['Communication', 'Customer Service', 'CRM', 'Troubleshooting'],
    'Data Entry & Back Office': ['MS Excel', 'Data Entry', 'Accuracy', 'Documentation'],
    'Banking & Finance': ['Financial Analysis', 'MS Excel', 'KYC Compliance', 'Communication'],
  };
  return Array.from(new Set([...found, ...(defaults[cat] || ['Communication', 'Problem Solving'])])).slice(0, 6);
}

function inferBranches(cat) {
  if (cat === 'Core Engineering') return ['EEE', 'ECE', 'MECH', 'CIVIL', 'CSE'];
  if (cat === 'Software & IT' || cat === 'Data & AI' || cat === 'Internships') return ['CSE', 'ECE', 'EEE', 'MECH', 'OTHER'];
  return ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'OTHER'];
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') || 'fresher engineer').trim();
  const city = (searchParams.get('city') || '').trim();
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const jobs = [];
  let source = 'live-ats-fallback';

  // 1. Primary: Adzuna India API (pulls TCS, Infosys, Deloitte, ABB, Siemens, Amazon, SMEs with direct apply links!)
  const adzunaId = process.env.ADZUNA_APP_ID;
  const adzunaKey = process.env.ADZUNA_APP_KEY;
  if (adzunaId && adzunaKey) {
    try {
      const what = encodeURIComponent(`${query} fresher OR graduate OR junior OR intern`);
      const whereParam = city && city !== 'ALL' && city !== 'Remote' ? `&where=${encodeURIComponent(city)}` : '';
      const url = `https://api.adzuna.com/v1/api/jobs/in/search/${page}?app_id=${adzunaId}&app_key=${adzunaKey}&results_per_page=30&what=${what}${whereParam}&content-type=application/json`;
      const res = await fetch(url, { next: { revalidate: 900 } });
      if (res.ok) {
        const data = await res.json();
        source = 'adzuna-india';
        (data.results || []).forEach((item) => {
          if (!item.redirect_url || SENIOR_BLOCKLIST.test(item.title || '')) return;
          const cat = classifyCategory(item.title, item.description);
          jobs.push({
            id: `adz_${item.id}`,
            title: item.title,
            company: item.company?.display_name || 'Hiring Company',
            category: cat,
            location: item.location?.display_name || city || 'India',
            salary: item.salary_min ? `₹${Math.round(item.salary_min / 100000)}L – ₹${Math.round((item.salary_max || item.salary_min) / 100000)}L` : 'As per company norms',
            postedAt: item.created || new Date().toISOString(),
            batches: [2025, 2026, 2027],
            branches: inferBranches(cat),
            minCgpa: 6.0,
            skills: inferSkills(item.title, item.description, cat),
            applyUrl: item.redirect_url,
            desc: (item.description || '').replace(/<[^>]+>/g, '').slice(0, 320),
          });
        });
      }
    } catch (e) {
      console.error('Adzuna fetch error:', e.message);
    }
  }

  // 2. Secondary: JSearch RapidAPI (Google Jobs aggregator — direct apply links across MNCs + SMEs)
  const jsearchKey = process.env.RAPIDAPI_JSEARCH_KEY;
  if (jobs.length === 0 && jsearchKey) {
    try {
      const qStr = encodeURIComponent(`${query} fresher in ${city && city !== 'ALL' ? city : 'India'}`);
      const res = await fetch(`https://jsearch.p.rapidapi.com/search?query=${qStr}&page=${page}&num_pages=2&country=in`, {
        headers: {
          'X-RapidAPI-Key': jsearchKey,
          'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
        },
        next: { revalidate: 900 },
      });
      if (res.ok) {
        const data = await res.json();
        source = 'jsearch-india';
        (data.data || []).forEach((item) => {
          if (!item.job_apply_link || SENIOR_BLOCKLIST.test(item.job_title || '')) return;
          const cat = classifyCategory(item.job_title, item.job_description);
          jobs.push({
            id: `js_${item.job_id}`,
            title: item.job_title,
            company: item.employer_name || 'Hiring Company',
            category: cat,
            location: item.job_city || item.job_country || 'India',
            salary: 'Direct Apply Listing',
            postedAt: item.job_posted_at_datetime_utc || new Date().toISOString(),
            batches: [2025, 2026, 2027],
            branches: inferBranches(cat),
            minCgpa: 6.0,
            skills: inferSkills(item.job_title, item.job_description, cat),
            applyUrl: item.job_apply_link,
            desc: (item.job_description || '').slice(0, 320),
          });
        });
      }
    } catch (e) {
      console.error('JSearch fetch error:', e.message);
    }
  }

  // 3. Zero-key fallback: Live Greenhouse India ATS boards + Remotive (fresher-filtered!)
  if (jobs.length === 0) {
    const boards = [
      { token: 'razorpay', name: 'Razorpay' },
      { token: 'browserstack', name: 'BrowserStack' },
      { token: 'postman', name: 'Postman' },
      { token: 'zscaler', name: 'Zscaler' },
      { token: 'cloudflare', name: 'Cloudflare' },
      { token: 'mongodb', name: 'MongoDB' },
      { token: 'stripe', name: 'Stripe' },
      { token: 'databricks', name: 'Databricks' },
    ];
    const settled = await Promise.allSettled(
      boards.map(async (b) => {
        const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${b.token}/jobs`, { next: { revalidate: 1800 } });
        if (!res.ok) return [];
        const data = await res.json();
        return (data.jobs || [])
          .filter((j) => j.absolute_url && !SENIOR_BLOCKLIST.test(j.title || '') && /india|bengaluru|bangalore|hyderabad|pune|chennai|noida|mumbai|remote/i.test(j.location?.name || ''))
          .slice(0, 15)
          .map((j) => {
            const cat = classifyCategory(j.title, '');
            return {
              id: `gh_${b.token}_${j.id}`,
              title: j.title,
              company: b.name,
              category: cat,
              location: j.location?.name || 'India',
              salary: 'Direct ATS Posting',
              postedAt: j.updated_at || new Date().toISOString(),
              batches: [2025, 2026, 2027],
              branches: inferBranches(cat),
              minCgpa: 6.0,
              skills: inferSkills(j.title, '', cat),
              applyUrl: j.absolute_url,
              desc: `Live opening at ${b.name} (${j.location?.name || 'India'}). Click Direct Apply to open the official application page.`,
            };
          });
      })
    );
    settled.forEach((r) => {
      if (r.status === 'fulfilled') jobs.push(...r.value);
    });
  }

  return NextResponse.json({
    source,
    hasApiKeys: Boolean((adzunaId && adzunaKey) || jsearchKey),
    count: jobs.length,
    jobs,
  });
}
