import { ExternalLink, Building2 } from 'lucide-react';

export const metadata = {
  title: 'Career Guides & Official Company Career Portals by Branch',
  description:
    'Browse official career portals for CSE/IT, EEE, ECE, Mechanical, Civil, and Non-Engineering freshers in India—plus placement roadmaps and ATS resume tips.',
};

const GUIDES = [
  {
    tag: 'Off-Campus 2026',
    title: 'Indian Fresher Hiring Calendar: IT, Core & PSUs',
    body: 'Track TCS NQT, Infosys SP/DSE, Accenture, Deloitte USI, GATE PSU notifications (NTPC, BHEL, PGCIL), and summer internship windows across India.',
  },
  {
    tag: 'ATS Resume Strategy',
    title: 'How to Pass ATS Screening as a College Fresher',
    body: 'Use a clean single-column layout, lead with target-role skills, showcase 3 strong relevant projects, and prep architecture Q&A before interviews.',
  },
  {
    tag: 'Core Engineering (EEE/ECE/Mech/Civil)',
    title: 'Landing Roles at ABB, Siemens, L&T, Bosch & Qualcomm',
    body: 'Highlight PLC/SCADA, MATLAB/Simulink, Embedded C/VLSI, SolidWorks/ANSYS, or AutoCAD/Structural projects aligned to the exact job description.',
  },
];

const BRANCH_PORTALS = [
  {
    id: 'cse',
    label: 'CSE / IT',
    subtitle: 'Software, Cloud, Data, QA & Product Engineering',
    companies: [
      { name: 'TCS India', role: 'Software / Ninja / Digital', url: 'https://www.tcs.com/careers/india' },
      { name: 'Infosys', role: 'SE / DSE / SP', url: 'https://www.infosys.com/careers/' },
      { name: 'Wipro', role: 'Project Engineer / Turbo', url: 'https://careers.wipro.com/' },
      { name: 'Deloitte India / USI', role: 'Analyst / Tech Consulting', url: 'https://usijobs.deloitte.com/en_US/careersUSI' },
      { name: 'Capgemini India', role: 'Software Engineer / Analyst', url: 'https://www.capgemini.com/in-en/careers/' },
      { name: 'Accenture India', role: 'ASE / Packaged App Dev', url: 'https://www.accenture.com/in-en/careers' },
      { name: 'Cognizant', role: 'GenC / GenC Next', url: 'https://careers.cognizant.com/india-en/' },
      { name: 'HCLTech', role: 'Graduate Engineer Trainee', url: 'https://www.hcltech.com/careers' },
      { name: 'Tech Mahindra', role: 'Associate Software Engineer', url: 'https://careers.techmahindra.com/' },
      { name: 'IBM India', role: 'Application Developer', url: 'https://www.ibm.com/in-en/employment/' },
      { name: 'Amazon India', role: 'SDE / Support / Intern', url: 'https://jobs.amazon.in/' },
      { name: 'Microsoft India', role: 'SWE / Explore Intern', url: 'https://careers.microsoft.com/' },
      { name: 'Google India', role: 'SWE / STEP Intern', url: 'https://careers.google.com/' },
      { name: 'Zoho', role: 'Software Developer', url: 'https://www.zoho.com/careers/' },
      { name: 'Razorpay', role: 'Backend / Frontend / Data', url: 'https://razorpay.com/jobs/' },
      { name: 'PhonePe', role: 'Software / QA Engineer', url: 'https://www.phonepe.com/careers/' },
    ],
  },
  {
    id: 'eee',
    label: 'EEE (Electrical)',
    subtitle: 'Power Systems, PLC/SCADA, Switchgear, EV & PSUs',
    companies: [
      { name: 'ABB India', role: 'GET Electrical / Automation', url: 'https://careers.abb/global/en/home' },
      { name: 'Siemens India', role: 'GET Electrical / Energy', url: 'https://jobs.siemens.com/' },
      { name: 'Schneider Electric', role: 'GET Power / Industrial', url: 'https://www.se.com/in/en/about-us/careers/overview/' },
      { name: 'BHEL', role: 'Engineer Trainee (Electrical)', url: 'https://www.bhel.com/career-bhel' },
      { name: 'NTPC', role: 'Executive Trainee (GATE)', url: 'https://careers.ntpc.co.in/' },
      { name: 'Tata Power', role: 'GET Power / Renewables', url: 'https://www.tatapower.com/career-compass' },
      { name: 'Power Grid (PGCIL)', role: 'Engineer Trainee (Electrical)', url: 'https://www.powergrid.in/careers' },
      { name: 'Larsen & Toubro (L&T)', role: 'GET Electrical / EPC', url: 'https://www.larsentoubro.com/corporate/careers/' },
      { name: 'Hitachi Energy', role: 'Grid / Transformer Trainee', url: 'https://www.hitachienergy.com/careers' },
      { name: 'GE Vernova', role: 'Power & Grid Trainee', url: 'https://careers.gevernova.com/' },
      { name: 'Bosch India', role: 'GET Electrical / EV', url: 'https://www.bosch.in/careers/' },
      { name: 'Crompton Greaves', role: 'Electrical / R&D Trainee', url: 'https://www.crompton.co.in/careers/' },
      { name: 'Havells India', role: 'Switchgear / Plant GET', url: 'https://havells.com/careers' },
    ],
  },
  {
    id: 'ece',
    label: 'ECE (Electronics)',
    subtitle: 'Semiconductors, VLSI, Embedded Systems & Telecom',
    companies: [
      { name: 'Qualcomm India', role: 'Associate Hardware / Firmware', url: 'https://www.qualcomm.com/company/careers' },
      { name: 'Texas Instruments', role: 'Analog / Digital / Embedded', url: 'https://careers.ti.com/en/sites/CX/pages/ti-india' },
      { name: 'Intel India', role: 'Hardware / Verification Intern', url: 'https://jobs.intel.com/' },
      { name: 'Bosch India', role: 'Embedded C / Automotive ECU', url: 'https://www.bosch.in/careers/students-and-graduates/' },
      { name: 'Honeywell India', role: 'Embedded / Avionics Trainee', url: 'https://careers.honeywell.com/' },
      { name: 'Siemens India', role: 'Automation / Electronics GET', url: 'https://jobs.siemens.com/' },
      { name: 'Samsung R&D India', role: 'Firmware / Modem / SWE', url: 'https://www.samsung.com/in/about-us/careers/' },
      { name: 'Micron India', role: 'Memory / Test Engineer', url: 'https://careers.micron.com/' },
      { name: 'Ericsson India', role: '5G / Network Trainee', url: 'https://www.ericsson.com/en/careers' },
      { name: 'Nokia India', role: 'Telecom / Network Engineer', url: 'https://www.nokia.com/about-us/careers/' },
      { name: 'BEL (Bharat Electronics)', role: 'Probationary Engineer', url: 'https://bel-india.in/careers/' },
    ],
  },
  {
    id: 'mech',
    label: 'Mechanical',
    subtitle: 'Automotive, CAD/SolidWorks, Manufacturing & Thermal',
    companies: [
      { name: 'Tata Motors', role: 'GET Mechanical / EV', url: 'https://www.tatamotors.com/careers/' },
      { name: 'Mahindra & Mahindra', role: 'GET Automotive / R&D', url: 'https://jobs.mahindracareers.com/' },
      { name: 'Larsen & Toubro (L&T)', role: 'GET Mechanical / Piping', url: 'https://www.larsentoubro.com/corporate/careers/' },
      { name: 'Bosch India', role: 'GET Mechanical / Plant', url: 'https://www.bosch.in/careers/' },
      { name: 'Ashok Leyland', role: 'GET Powertrain / Mfg', url: 'https://www.ashokleyland.com/careers' },
      { name: 'Maruti Suzuki', role: 'GET Production / Quality', url: 'https://www.marutisuzuki.com/corporate/careers' },
      { name: 'Caterpillar India', role: 'Design / Manufacturing GET', url: 'https://careers.caterpillar.com/' },
      { name: 'Cummins India', role: 'Engine / Thermal GET', url: 'https://careers.cummins.com/' },
      { name: 'Thermax India', role: 'Energy / Process GET', url: 'https://www.thermaxglobal.com/careers/' },
      { name: 'BHEL', role: 'Engineer Trainee (Mech)', url: 'https://www.bhel.com/career-bhel' },
    ],
  },
  {
    id: 'civil',
    label: 'Civil',
    subtitle: 'Infrastructure, Construction, Structural & Site Engineering',
    companies: [
      { name: 'L&T Construction', role: 'GET Civil / Site Engineer', url: 'https://www.larsentoubro.com/corporate/careers/' },
      { name: 'Tata Projects', role: 'GET Civil / Infra', url: 'https://www.tataprojects.com/careers/' },
      { name: 'Shapoorji Pallonji', role: 'GET Structural / Site', url: 'https://www.shapoorjipallonji.com/careers' },
      { name: 'UltraTech Cement', role: 'GET Civil / Technical', url: 'https://www.ultratechcement.com/about-us/careers' },
      { name: 'Afcons Infrastructure', role: 'GET Bridges / Metro', url: 'https://www.afcons.com/careers' },
      { name: 'NCC Limited', role: 'Civil / Project Trainee', url: 'https://ncclimited.com/careers.html' },
      { name: 'AECOM India', role: 'Graduate Civil / Design', url: 'https://aecom.com/careers/' },
      { name: 'CBRE India', role: 'Project Mgmt / Facilities', url: 'https://www.cbre.co.in/careers' },
      { name: 'JLL India', role: 'Site / Real Estate Trainee', url: 'https://www.jll.co.in/en/careers' },
    ],
  },
  {
    id: 'non-engg',
    label: 'Non-Engg / Other',
    subtitle: 'BCA, MCA, B.Sc, B.Com, BBA — Analyst, Support, Sales & Banking',
    companies: [
      { name: 'Amazon India', role: 'Customer Service / Ops / Data', url: 'https://jobs.amazon.in/' },
      { name: 'Genpact', role: 'Process Associate / Analyst', url: 'https://www.genpact.com/careers' },
      { name: 'Deloitte India / USI', role: 'Audit / Tax / Advisory', url: 'https://usijobs.deloitte.com/en_US/careersUSI' },
      { name: 'HDFC Bank', role: 'Relationship / Banking Officer', url: 'https://www.hdfc.bank.in/careers' },
      { name: 'ICICI Bank', role: 'PO / Sales / Operations', url: 'https://www.icicicareers.com/' },
      { name: 'Axis Bank', role: 'Young Bankers / Operations', url: 'https://www.axisbank.com/careers' },
      { name: 'Kotak Mahindra Bank', role: 'Associate / Branch Banking', url: 'https://www.kotak.com/en/about-us/careers.html' },
      { name: 'EY India', role: 'Assurance / Business Analyst', url: 'https://www.ey.com/en_in/careers' },
      { name: 'KPMG India', role: 'Analyst / Audit Associate', url: 'https://kpmg.com/in/en/home/careers.html' },
      { name: 'PwC India', role: 'Associate / Risk / Tax', url: 'https://www.pwc.in/careers.html' },
      { name: 'TCS BPS', role: 'Finance / Back Office / Support', url: 'https://www.tcs.com/careers/india' },
      { name: 'Infosys BPM', role: 'Process Executive / Support', url: 'https://www.infosysbpm.com/careers/' },
      { name: 'Flipkart', role: 'Operations / Catalog / Support', url: 'https://www.flipkartcareers.com/' },
    ],
  },
];

export default function GuidesPage() {
  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Career Guides &amp; Official Company Career Portals
        </h1>
        <p className="text-sm text-slate-600">
          Direct official career pages for every major Indian MNC, Core Engineering company, PSU, and Banking employer—organized by branch.
        </p>
      </div>

      {/* Placement Guides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {GUIDES.map((g) => (
          <article key={g.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              {g.tag}
            </span>
            <h2 className="text-base font-bold leading-snug">{g.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{g.body}</p>
          </article>
        ))}
      </div>

      {/* Branch-Wise Official Company Career Portals Directory */}
      <section id="portals" className="space-y-5 scroll-mt-24">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-300" />
            <h2 className="text-xl font-extrabold">Official Company Career Portals by Branch</h2>
          </div>
          <p className="text-xs sm:text-sm text-indigo-100">
            Jump straight to your branch below and apply directly on each company&apos;s official career website (zero spammy redirect sites).
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {BRANCH_PORTALS.map((b) => (
              <a
                key={b.id}
                href={`#${b.id}`}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white hover:text-slate-900 text-white text-xs font-bold transition"
              >
                {b.label} ({b.companies.length})
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {BRANCH_PORTALS.map((branch) => (
            <div
              key={branch.id}
              id={branch.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4 scroll-mt-24"
            >
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-lg font-extrabold text-slate-900">{branch.label}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{branch.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {branch.companies.map((co) => (
                  <a
                    key={co.name}
                    href={co.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 truncate">
                        {co.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{co.role}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
