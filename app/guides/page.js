export const metadata = {
  title: 'Indian Fresher Career Guides & Placement Roadmaps',
  description: 'Step-by-step hiring roadmaps for B.Tech, EEE, ECE, Mechanical, and Software freshers in India.',
};

const GUIDES = [
  {
    tag: 'Off-Campus 2026',
    title: 'Indian Fresher Hiring Calendar: IT, Core & PSUs',
    body: 'Track TCS NQT, Infosys SP/DSE, Accenture, Deloitte USI, GATE PSU notifications, and summer internship windows across India.',
  },
  {
    tag: 'ATS Resume Strategy',
    title: 'How to Pass ATS Screening as a College Fresher',
    body: 'Use a clean single-column layout, lead with target-role skills, quantify 3 relevant projects, and always prep architecture Q&A before interviews.',
  },
  {
    tag: 'Core Engineering (EEE/ECE/Mech)',
    title: 'Landing Roles at ABB, Siemens, L&T, Bosch & Qualcomm',
    body: 'Showcase PLC/SCADA ladder logic, MATLAB/Simulink microgrid models, Embedded C/RTOS firmware, or SolidWorks/ANSYS FEA studies.',
  },
];

export default function GuidesPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-tight">Fresher Career Guides & Roadmaps</h1>
        <p className="text-sm text-slate-500 mt-1">Server-rendered SEO guides designed to help students discover CampusVala on Google.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {GUIDES.map((g) => (
          <article key={g.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">{g.tag}</span>
            <h2 className="text-base font-bold leading-snug">{g.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{g.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
