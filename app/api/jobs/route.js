import { NextResponse } from 'next/server';

const SENIOR_BLOCKLIST =
  /\b(senior|sr\.?|lead|principal|staff|director|vp|vice president|head of|manager|architect|chief|partner|distinguished|enterprise|federal|fed civilian|disa|dod|dow)\b/i;

// Block titles explicitly asking for 2+ / 3+ / 5+ / 6+ years experience
const EXPERIENCE_BLOCKLIST =
  /\b([2-9]|1\d)\s*(?:\+|-|–|to)?\s*(?:\d+\s*)?(?:years?|yrs?)\b/i;

const SPAM_AGGREGATOR_HOSTS =
  /(bebee\.com|myinternship|jobrapido|jooble|talent\.com|careerjet|snagajob|learn4good|clickindia|trabajo\.org|neuvoo|whatjobs|adzuna)/i;

const EXCLUDE_PUBLISHERS =
  'BeBee,Jobrapido,Jooble,MyInternship,MyInternships,SimplyHired,Talent.com,Careerjet,Learn4Good,Snagajob,Trabajo,WhatJobs';

const MAJOR_COMPANIES =
  /\b(tcs|tata consultancy|infosys|wipro|deloitte|accenture|capgemini|cognizant|hcl|tech mahindra|ibm|amazon|microsoft|google|meta|apple|oracle|cisco|adobe|zoho|razorpay|phonepe|flipkart|swiggy|zomato|cred|meesho|abb|siemens|schneider|l&t|larsen|bhel|ntpc|pgcil|power grid|tata power|ge vernova|hitachi|bosch|honeywell|qualcomm|texas instruments|intel|samsung|micron|ericsson|nokia|bel|tata motors|mahindra|ashok leyland|maruti|hyundai|bajaj|cummins|caterpillar|ultratech|shapoorji|tata projects|genpact|ey|kpmg|pwc|hdfc|icici|axis bank|kotak|sbi|jpmorgan|goldman|morgan stanley|barclays|zscaler|mongodb|stripe|postman|browserstack|cloudflare|databricks)\b/i;

const INDIA_LOCATION_ALLOW =
  /\b(india|ind|bengaluru|bangalore|hyderabad|pune|chennai|noida|gurgaon|gurugram|mumbai|new delhi|delhi|kolkata|ahmedabad|kochi|jaipur|indore|coimbatore|visakhapatnam|bhubaneswar|trivandrum|thiruvananthapuram|chandigarh|nagpur|vadodara|surat|mysuru|mysore)\b/i;

const FOREIGN_LOCATION_BLOCK =
  /\b(usa|united states|u\.s\.|uk|united kingdom|england|london|canada|germany|munich|berlin|japan|tokyo|osaka|australia|sydney|perth|melbourne|brazil|sao paulo|china|shanghai|beijing|austria|vienna|france|paris|ireland|dublin|spain|madrid|italy|netherlands|amsterdam|poland|mexico|chicago|new york|nyc|texas|ohio|oregon|california|pennsylvania|new jersey|minnesota|nebraska|wisconsin|north carolina|washington|d\.c\.|arizona|illinois|houston|san francisco|seattle|boston)\b/i;

function isIndiaLocation(loc = '') {
  const s = String(loc || '').trim();
  if (!s) return false;
  if (FOREIGN_LOCATION_BLOCK.test(s) && !INDIA_LOCATION_ALLOW.test(s)) return false;
  return INDIA_LOCATION_ALLOW.test(s);
}

function classifyCategory(title = '', desc = '') {
  const t = `${title} ${desc}`.toLowerCase();
  if (/\b(intern|internship|trainee|apprentice|campus|graduate engineer)\b/.test(t)) return 'Internships';
  if (/\b(electrical|power systems|plc|scada|embedded|firmware|vlsi|mechanical|civil engineer|civil engineering|autocad|solidworks|eee|ece|substation|switchgear|pcb|matlab)\b/.test(t)) return 'Core Engineering';
  if (/\b(data analyst|data scientist|machine learning|analytics|power bi|business intelligence|ai|ml)\b/.test(t)) return 'Data & AI';
  if (/\b(sales|business development|account executive|inside sales|presales|bdr|sdr)\b/.test(t)) return 'Sales & BD';
  if (/\b(customer support|call centre|call center|voice process|technical support|service desk|helpdesk)\b/.test(t)) return 'Support & Call Centre';
  if (/\b(data entry|back office|catalog|operations associate|process associate|coordinator)\b/.test(t)) return 'Data Entry & Back Office';
  if (/\b(bank|finance|accounting|audit|kyc|relationship officer|accounts payable)\b/.test(t)) return 'Banking & Finance';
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
    ['pcb', 'PCB Design'], ['simulink', 'Simulink'], ['etap', 'ETAP'],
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

function pickCleanApplyLink(item) {
  const options = Array.isArray(item.apply_options) ? item.apply_options : [];
  const direct = options.find(
    (opt) => opt?.is_direct && opt?.apply_link && !SPAM_AGGREGATOR_HOSTS.test(opt.apply_link)
  );
  if (direct) return { url: direct.apply_link, label: 'Official Company Site' };

  const cleanOpt = options.find(
    (opt) => opt?.apply_link && !SPAM_AGGREGATOR_HOSTS.test(opt.apply_link)
  );
  if (cleanOpt) return { url: cleanOpt.apply_link, label: cleanOpt.publisher ? `Via ${cleanOpt.publisher}` : 'Direct Apply' };

  const primary = item.job_apply_link || item.apply_link || '';
  if (primary && !SPAM_AGGREGATOR_HOSTS.test(primary)) {
    return { url: primary, label: item.job_publisher ? `Via ${item.job_publisher}` : 'Direct Apply' };
  }
  return null;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') || 'fresher engineer').trim();
  const city = (searchParams.get('city') || '').trim();
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const jobs = [];
  let source = 'live-india-ats';
  let jsearchStatus = 'not-configured';

  const jsearchKey = (process.env.RAPIDAPI_JSEARCH_KEY || '').trim();
  if (jsearchKey) {
    const targetLoc = city && city !== 'ALL' ? city : 'India';
    const qStr = encodeURIComponent(`${query} jobs in ${targetLoc}`);
    const excl = encodeURIComponent(EXCLUDE_PUBLISHERS);
    const endpoints = [
      `https://jsearch.p.rapidapi.com/search-v2?query=${qStr}&num_pages=2&country=in&date_posted=all&exclude_job_publishers=${excl}`,
      `https://jsearch.p.rapidapi.com/search?query=${qStr}&page=${page}&num_pages=2&country=in&date_posted=all&exclude_job_publishers=${excl}`,
    ];

    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          headers: {
            'X-RapidAPI-Key': jsearchKey,
            'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
          },
          next: { revalidate: 3600 },
        });

        if (res.status === 404) {
          jsearchStatus = `http-404 (${url.includes('search-v2') ? 'search-v2' : 'search'})`;
          continue;
        }

        if (res.ok) {
          const data = await res.json();
          const rows = Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.data?.jobs)
              ? data.data.jobs
              : Array.isArray(data?.jobs)
                ? data.jobs
                : [];

          if (rows.length === 0) {
            jsearchStatus = 'ok-empty';
          } else {
            jsearchStatus = `ok-${rows.length}`;
            source = 'jsearch-india';
            rows.forEach((item, idx) => {
              const chosen = pickCleanApplyLink(item);
              const title = item.job_title || item.title || '';
              if (!chosen || !title) return;
              if (SENIOR_BLOCKLIST.test(title) || EXPERIENCE_BLOCKLIST.test(title)) return;
              const company = item.employer_name || item.company_name || 'Hiring Company';
              const desc = item.job_description || item.description || '';
              const loc =
                [item.job_city, item.job_state, item.job_country].filter(Boolean).join(', ') ||
                item.job_location ||
                targetLoc;
              const cat = classifyCategory(title, desc);
              jobs.push({
                id: `js_${item.job_id || idx}`,
                title,
                company,
                isMajorCompany: MAJOR_COMPANIES.test(company),
                category: cat,
                location: loc,
                salary: item.job_is_remote ? `Remote • ${chosen.label}` : chosen.label,
                postedAt: item.job_posted_at_datetime_utc || new Date().toISOString(),
                batches: [2025, 2026, 2027],
                branches: inferBranches(cat),
                minCgpa: 6.0,
                skills: inferSkills(title, desc, cat),
                applyUrl: chosen.url,
                desc: String(desc).slice(0, 320),
              });
            });
          }
          break;
        } else {
          const errBody = await res.text().catch(() => '');
          jsearchStatus = `http-${res.status}: ${errBody.slice(0, 120)}`;
          break;
        }
      } catch (e) {
        jsearchStatus = `error: ${e.message}`;
      }
    }
  }

  // Fallback: Live Greenhouse India ATS boards (recognized companies only, India only)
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
      { token: 'meesho', name: 'Meesho' },
      { token: 'phonepe', name: 'PhonePe' },
      { token: 'cred', name: 'CRED' },
      { token: 'swiggy', name: 'Swiggy' },
    ];
    const settled = await Promise.allSettled(
      boards.map(async (b) => {
        const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${b.token}/jobs`, {
          next: { revalidate: 1800 },
        });
        if (!res.ok) return [];
        const data = await res.json();
        return (data.jobs || [])
          .filter(
            (j) =>
              j.absolute_url &&
              !SENIOR_BLOCKLIST.test(j.title || '') &&
              !EXPERIENCE_BLOCKLIST.test(j.title || '') &&
              isIndiaLocation(j.location?.name || '')
          )
          .slice(0, 12)
          .map((j) => {
            const cat = classifyCategory(j.title, '');
            return {
              id: `gh_${b.token}_${j.id}`,
              title: j.title,
              company: b.name,
              isMajorCompany: true,
              category: cat,
              location: j.location?.name || 'India',
              salary: 'Official Company Site',
              postedAt: j.updated_at || new Date().toISOString(),
              batches: [2025, 2026, 2027],
              branches: inferBranches(cat),
              minCgpa: 6.0,
              skills: inferSkills(j.title, '', cat),
              applyUrl: j.absolute_url,
              desc: `Live India opening at ${b.name} (${j.location?.name || 'India'}). Click Direct Apply to open the official application page.`,
            };
          });
      })
    );
    settled.forEach((r) => {
      if (r.status === 'fulfilled') jobs.push(...r.value);
    });
  }

  // Always sort recognized major Indian/global companies to the top!
  jobs.sort((a, b) => Number(Boolean(b.isMajorCompany)) - Number(Boolean(a.isMajorCompany)));

  return NextResponse.json({
    source,
    hasApiKeys: Boolean(jsearchKey),
    jsearchStatus,
    count: jobs.length,
    jobs,
  });
}
