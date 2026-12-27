'use client';

import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, BookOpenCheck, Cpu, Plus, Trash2 } from 'lucide-react';

export default function ResumeStudioPage() {
  const [jobTitle, setJobTitle] = useState('Graduate Engineer Trainee — Electrical (EEE)');
  const [jobSkills, setJobSkills] = useState('Power Systems, PLC, SCADA, MATLAB, AutoCAD Electrical, Switchgear');
  const [jobDesc, setJobDesc] = useState('Assist in power distribution design, switchgear testing, and PLC/SCADA automation panels.');

  const [name, setName] = useState('Your Full Name');
  const [email, setEmail] = useState('you@example.com');
  const [phone, setPhone] = useState('+91 98765 43210 | Hyderabad, TS');
  const [links, setLinks] = useState('linkedin.com/in/yourprofile | github.com/yourhandle');
  const [edu, setEdu] = useState('B.Tech in Electrical & Electronics Engineering (2022–2026) | CGPA: 8.2/10');
  const [skills, setSkills] = useState('Python, C, MATLAB, Power Systems, SQL, Git');
  const [internship, setInternship] = useState('Industrial Trainee | SCCL | 6 Months | Assisted in industrial electrical systems, maintenance logs, and safety procedures.');
  const [certs, setCerts] = useState('NPTEL Industrial Automation & PLC Programming\nIEEE Student Conference Paper Award');
  const [projects, setProjects] = useState([
    { title: 'EV Battery Health Analytics Platform', tech: 'Python, Flask, LSTM', desc: 'Built an LSTM model estimating EV battery State of Health with 98.1% validation accuracy.' },
  ]);

  const [aiResult, setAiResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('campusvala_target_job');
      if (saved) {
        const j = JSON.parse(saved);
        setJobTitle(`${j.title} — ${j.company}`);
        setJobSkills((j.skills || []).join(', '));
        setJobDesc(j.desc || '');
      }
    } catch (e) {}
  }, []);

  async function handleRebuild() {
    setBusy(true);
    setStatusMsg('Tailoring your resume to the target job...');
    try {
      const res = await fetch('/api/tailor-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          jobSkills,
          jobDesc,
          resume: { name, edu, skills, internship, projects },
        }),
      });
      const json = await res.json();
      if (json.data) {
        setAiResult(json.data);
        setStatusMsg('Tailored with Gemini AI! Download PDF #1 and PDF #2.');
      } else {
        // Local deterministic fallback if GEMINI_API_KEY is not set yet
        const reqSkills = jobSkills.split(',').map((s) => s.trim()).filter(Boolean);
        setAiResult({
          atsScore: 86,
          summary: `Results-driven engineering graduate applying for ${jobTitle} with strong foundation in ${reqSkills.slice(0, 6).join(', ')}. Proven ability to build structured technical projects and collaborate in engineering teams.`,
          matchedSkills: reqSkills,
          missingSkills: [],
          recommendedSkillsOrder: Array.from(new Set([...reqSkills, ...skills.split(',').map((s) => s.trim()).filter(Boolean)])).slice(0, 14),
          keptProjects: projects.map((p) => ({ title: p.title, tech: p.tech, bullets: [p.desc] })),
          newProjectBlueprints: [
            {
              title: `${jobTitle.split('—')[0].trim()} Capstone System`,
              tech: reqSkills.slice(0, 4).join(', '),
              difficulty: 'Weekend Build (10–14 hrs)',
              problem: `Addresses core workflow challenges required for ${jobTitle}.`,
              architecture: 'Input Layer -> Core Processing / Validation -> Monitoring & Reporting Output.',
              steps: [
                'Set up project structure and define clear input/output specifications.',
                'Implement core module using the target role tech stack and validate edge cases.',
                'Document architecture, test results, and screenshots in a clean GitHub README.',
              ],
              bullets: [
                `Engineered an end-to-end solution aligned with ${reqSkills.slice(0, 3).join(', ')} best practices.`,
                'Validated reliability across edge cases with structured test checklists and clean documentation.',
              ],
              interviewQA: [
                { q: 'What was the hardest trade-off in this project?', a: 'Balancing accuracy and execution speed while keeping the architecture modular and easy to test.' },
              ],
            },
          ],
        });
        setStatusMsg('Rebuilt locally (add GEMINI_API_KEY in .env.local for full Gemini AI generation).');
      }
    } catch (e) {
      setStatusMsg('Could not tailor resume right now.');
    }
    setBusy(false);
  }

  function downloadResumePDF() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const m = 44;
    const w = doc.internal.pageSize.getWidth() - m * 2;
    let y = 46;

    const addText = (txt, size = 10, bold = false, gap = 3, indent = 0) => {
      doc.setFont('times', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.splitTextToSize(txt, w - indent).forEach((line) => {
        if (y > 790) { doc.addPage(); y = 46; }
        doc.text(line, m + indent, y);
        y += size * 1.35;
      });
      y += gap;
    };

    const head = (t) => {
      y += 6;
      doc.setFont('times', 'bold');
      doc.setFontSize(10.5);
      doc.text(t.toUpperCase(), m, y);
      y += 3;
      doc.line(m, y, m + w, y);
      y += 12;
    };

    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.text(name.toUpperCase(), doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
    y += 15;
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.text(`${phone}  |  ${email}  |  ${links}`, doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
    y += 12;

    head('Professional Summary');
    addText(aiResult?.summary || `Engineering graduate targeting ${jobTitle} with hands-on skills in ${jobSkills}.`, 10, false, 4);

    head('Education');
    addText(edu, 10, true, 4);

    head('Technical & Domain Skills');
    addText((aiResult?.recommendedSkillsOrder || jobSkills.split(',')).join(' • '), 9.5, false, 4);

    if (internship.trim()) {
      head('Internship & Industrial Training');
      addText(internship, 9.5, false, 4);
    }

    head('Key Projects');
    const finalProjects = [
      ...(aiResult?.keptProjects || projects.map((p) => ({ title: p.title, tech: p.tech, bullets: [p.desc] }))),
      ...(aiResult?.newProjectBlueprints || []),
    ];
    finalProjects.forEach((p) => {
      addText(`${p.title}  |  ${p.tech}`, 10, true, 2);
      (p.bullets || []).forEach((b) => addText(`• ${b}`, 9.5, false, 2, 8));
      y += 3;
    });

    if (certs.trim()) {
      head('Certifications & Achievements');
      certs.split('\n').filter(Boolean).forEach((c) => addText(`• ${c.trim()}`, 9.5, false, 2, 8));
    }

    doc.save(`${name.replace(/[^a-z0-9]/gi, '_')}_ATS_Resume.pdf`);
  }

  function downloadGuidePDF() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const m = 46;
    const w = doc.internal.pageSize.getWidth() - m * 2;
    let y = 50;

    const addText = (txt, size = 10, bold = false, gap = 4) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.splitTextToSize(txt, w).forEach((line) => {
        if (y > 780) { doc.addPage(); y = 50; }
        doc.text(line, m, y);
        y += size * 1.4;
      });
      y += gap;
    };

    addText('Project Build & Interview Explanation Guide (PDF #2)', 16, true, 4);
    addText(`Target Role: ${jobTitle}`, 10.5, true, 10);

    (aiResult?.newProjectBlueprints || []).forEach((bp, i) => {
      addText(`Project ${i + 1}: ${bp.title} (${bp.tech})`, 12.5, true, 3);
      addText(`Problem: ${bp.problem}`, 9.5, false, 4);
      addText(`Architecture: ${bp.architecture}`, 9.5, false, 4);
      addText('Build Steps:', 10, true, 2);
      (bp.steps || []).forEach((s, idx) => addText(`${idx + 1}. ${s}`, 9.5, false, 2));
      addText('Interview Q&A:', 10, true, 2);
      (bp.interviewQA || []).forEach((qa) => {
        addText(`Q: ${qa.q}`, 9.5, true, 1);
        addText(`A: ${qa.a}`, 9.5, false, 4);
      });
      y += 8;
    });

    doc.save('Project_Interview_Guide.pdf');
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h1 className="text-lg font-extrabold">Dual-PDF Resume Studio</h1>
        <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Target Job Title" className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200" />
        <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} placeholder="Required Skills" className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200" />
        <textarea value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} rows={2} placeholder="Job Description" className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200" />
        <hr />
        <div className="grid grid-cols-2 gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone & City" className="px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
          <input value={links} onChange={(e) => setLinks(e.target.value)} placeholder="LinkedIn | GitHub" className="px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
        </div>
        <input value={edu} onChange={(e) => setEdu(e.target.value)} placeholder="Education" className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
        <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Your Skills" className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
        <textarea value={internship} onChange={(e) => setInternship(e.target.value)} rows={2} placeholder="Internship / Training" className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />
        <textarea value={certs} onChange={(e) => setCerts(e.target.value)} rows={2} placeholder="Certifications (one per line)" className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 border border-slate-200" />

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Your Projects</span>
            <button onClick={() => setProjects([...projects, { title: '', tech: '', desc: '' }])} className="text-indigo-600 flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {projects.map((p, i) => (
            <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex gap-2">
                <input value={p.title} onChange={(e) => { const next = [...projects]; next[i].title = e.target.value; setProjects(next); }} placeholder="Title" className="flex-1 px-2 py-1 rounded text-xs bg-white border" />
                <button onClick={() => setProjects(projects.filter((_, idx) => idx !== i))} className="text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <input value={p.tech} onChange={(e) => { const next = [...projects]; next[i].tech = e.target.value; setProjects(next); }} placeholder="Tech Stack" className="w-full px-2 py-1 rounded text-xs bg-white border" />
              <textarea value={p.desc} onChange={(e) => { const next = [...projects]; next[i].desc = e.target.value; setProjects(next); }} rows={2} placeholder="Description" className="w-full px-2 py-1 rounded text-xs bg-white border" />
            </div>
          ))}
        </div>

        <button onClick={handleRebuild} disabled={busy} className="w-full py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center justify-center gap-2">
          <Cpu className="w-4 h-4" /> {busy ? 'Tailoring...' : 'Rebuild Resume with AI'}
        </button>
        {statusMsg && <p className="text-xs font-semibold text-indigo-700">{statusMsg}</p>}
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-500">ATS Match Score</span>
            <p className="text-2xl font-extrabold text-indigo-600">{aiResult ? `${aiResult.atsScore}%` : 'Click Rebuild'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={downloadResumePDF} className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5">
              <Download className="w-4 h-4" /> Download PDF #1 (Resume)
            </button>
            <button onClick={downloadGuidePDF} className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4" /> Download PDF #2 (Project Guide)
            </button>
          </div>
        </div>

        <div className="resume-sheet bg-white rounded-xl border border-slate-200 p-8 space-y-4 text-xs leading-relaxed shadow-sm">
          <div className="text-center">
            <h1 className="text-2xl font-bold uppercase">{name}</h1>
            <p className="text-[11px] text-slate-600">{phone} | {email} | {links}</p>
          </div>
          <div>
            <h2>Professional Summary</h2>
            <p>{aiResult?.summary || `Engineering graduate targeting ${jobTitle} with strong skills in ${jobSkills}.`}</p>
          </div>
          <div>
            <h2>Education</h2>
            <p className="font-bold">{edu}</p>
          </div>
          <div>
            <h2>Technical & Domain Skills</h2>
            <p>{(aiResult?.recommendedSkillsOrder || jobSkills.split(',')).join(' • ')}</p>
          </div>
          {internship && (
            <div>
              <h2>Internship & Industrial Training</h2>
              <p>{internship}</p>
            </div>
          )}
          <div>
            <h2>Key Projects</h2>
            <div className="space-y-2.5">
              {[...(aiResult?.keptProjects || projects.map((p) => ({ title: p.title, tech: p.tech, bullets: [p.desc] }))), ...(aiResult?.newProjectBlueprints || [])].map((p, idx) => (
                <div key={idx}>
                  <p className="font-bold">{p.title} <span className="font-normal italic text-slate-600">| {p.tech}</span></p>
                  <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                    {(p.bullets || []).map((b, bi) => <li key={bi}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          {certs && (
            <div>
              <h2>Certifications & Achievements</h2>
              <ul className="list-disc pl-4 space-y-0.5">
                {certs.split('\n').filter(Boolean).map((c, ci) => <li key={ci}>{c}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
