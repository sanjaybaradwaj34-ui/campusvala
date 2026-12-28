'use client';

import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, Download, BookOpenCheck, Cpu, Plus, Trash2, CheckCircle2 } from 'lucide-react';

async function loadPdfJsFromCdn() {
  if (typeof window === 'undefined') return null;
  if (window.pdfjsLib) return window.pdfjsLib;
  await new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-pdfjs="true"]');
    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.dataset.pdfjs = 'true';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  return window.pdfjsLib;
}

function isContactFooterLine(line) {
  return /@/.test(line) || /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/.test(line);
}

function looksLikeProjectHeader(line, isBullet) {
  if (isBullet) return false;
  const s = line.trim();
  if (!s) return false;
  if (/^[a-z]/.test(s)) return false;
  if (/\.\s*$/.test(s)) return false;
  if (s.length > 105) return false;
  if (/^[A-Z0-9][A-Za-z0-9 &.+()-]{1,40}\s*[|—–]\s+.+/.test(s)) return true;
  if (/^[A-Z]{3,18}(?:\s*[-–—|:]|\s+[A-Z])/.test(s)) return true;
  return false;
}

function parseResumeText(rawText, embeddedLinks = []) {
  const lines = rawText
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = rawText.match(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/);

  const textLinks =
    rawText.match(/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/[^\s|,)]+|github\.com\/[^\s|,)]+)/gi) || [];
  const allLinks = Array.from(
    new Set(
      [...embeddedLinks, ...textLinks]
        .filter((u) => /linkedin|github|portfolio|behance|vercel|netlify/i.test(u))
        .map((u) => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''))
    )
  );

  const guessedName =
    lines.find(
      (l) =>
        l.length >= 3 &&
        l.length <= 45 &&
        !/@|\d{5}|linkedin|github|resume|curriculum|objective|summary/i.test(l)
    ) || '';

  const sectionMap = { edu: [], skills: [], exp: [], projects: [], certs: [] };
  let current = '';

  for (const line of lines) {
    const low = line.toLowerCase().replace(/[:\-–|]/g, '').trim();
    if (/^(education|academic|qualifications)$/.test(low)) { current = 'edu'; continue; }
    if (/^(skills|technical skills|core skills|technologies|tools)$/.test(low)) { current = 'skills'; continue; }
    if (/^(experience|internship|internships|industrial training|work experience|training)$/.test(low)) { current = 'exp'; continue; }
    if (/^(projects|academic projects|key projects|personal projects)$/.test(low)) { current = 'projects'; continue; }
    if (/^(certifications|certificates|achievements|awards|honors|publications|certifications achievements)$/.test(low)) { current = 'certs'; continue; }
    if (/^(summary|objective|profile|declaration|languages|hobbies|interests|references)$/.test(low)) { current = ''; continue; }

    if (current && isContactFooterLine(line)) continue;
    if (current && sectionMap[current]) sectionMap[current].push(line);
  }

  const parsedProjects = [];
  let buf = null;
  for (const line of sectionMap.projects) {
    const isBullet = /^([•\-–*]|\d+\.)\s*/.test(line);
    const clean = line.replace(/^([•\-–*]|\d+\.)\s*/, '').trim();
    if (!clean) continue;

    if (looksLikeProjectHeader(line, isBullet)) {
      if (buf) parsedProjects.push(buf);
      const parts = clean.split(/\s*[|—–]\s*/);
      buf = {
        title: parts[0].trim(),
        tech: parts.slice(1).join(' | ').trim(),
        desc: '',
      };
    } else if (buf) {
      if (isBullet) {
        buf.desc = buf.desc ? `${buf.desc}\n${clean}` : clean;
      } else {
        buf.desc = buf.desc ? `${buf.desc} ${clean}` : clean;
      }
    } else {
      buf = { title: clean.slice(0, 60), tech: '', desc: clean };
    }
  }
  if (buf) parsedProjects.push(buf);

  const mergedCerts = [];
  for (const line of sectionMap.certs) {
    const isBullet = /^([•\-–*]|\d+\.)\s*/.test(line);
    const clean = line.replace(/^([•\-–*]|\d+\.)\s*/, '').trim();
    if (!clean) continue;
    if (!isBullet && mergedCerts.length > 0 && /^[a-z]/.test(clean)) {
      mergedCerts[mergedCerts.length - 1] += ` ${clean}`;
    } else {
      mergedCerts.push(clean);
    }
  }

  return {
    name: guessedName,
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0] : '',
    links: allLinks.join(' | '),
    edu: sectionMap.edu.join('\n'),
    skills: sectionMap.skills.join(', '),
    internship: sectionMap.exp.join('\n'),
    certs: mergedCerts.join('\n'),
    projects: parsedProjects.slice(0, 6),
  };
}

function getRelevantExistingProjects(existingProjects, jobTitle, jobSkills, jobDesc) {
  const targetText = `${jobTitle} ${jobSkills} ${jobDesc}`.toLowerCase();
  const rawTokens = targetText
    .split(/[^a-z0-9+#]+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'from', 'that', 'this', 'skills', 'experience', 'knowledge', 'strong', 'work', 'teamwork', 'years', 'role', 'job'].includes(w));
  const targetTokens = Array.from(new Set(rawTokens));

  const isCoreElectricalJD = /electrical|eee|power systems|matlab|simulink|etap|autocad|pcb|plc|scada|switchgear|substation|transformer|motor|ev|battery|circuit|grid|inverter|solar/.test(targetText);
  const coreRegex = /electrical|power|matlab|simulink|etap|autocad|pcb|plc|scada|switchgear|substation|transformer|motor|ev\b|battery|circuit|grid|inverter|solar|voltage|current|load flow|iot|embedded|arduino|esp32|microcontroller|sensor|hardware/;

  return (existingProjects || []).filter((p) => {
    const pText = `${p.title} ${p.tech} ${p.desc}`.toLowerCase();
    if (!pText.trim()) return false;
    let score = 0;
    targetTokens.forEach((tok) => {
      if (pText.includes(tok)) score++;
    });
    if (isCoreElectricalJD && coreRegex.test(pText)) return true;
    return score >= 2;
  });
}

export default function ResumeStudioPage() {
  const [jobTitle, setJobTitle] = useState('');
  const [jobSkills, setJobSkills] = useState('');
  const [jobDesc, setJobDesc] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [links, setLinks] = useState('');
  const [edu, setEdu] = useState('');
  const [skills, setSkills] = useState('');
  const [internship, setInternship] = useState('');
  const [certs, setCerts] = useState('');
  const [projects, setProjects] = useState([]);

  const [uploadMsg, setUploadMsg] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('campusvala_target_job');
      if (saved) {
        const j = JSON.parse(saved);
        setJobTitle(`${j.title}${j.company ? ` — ${j.company}` : ''}`);
        setJobSkills((j.skills || []).join(', '));
        setJobDesc(j.desc || '');
      }
    } catch (e) {}
  }, []);

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMsg('Reading your resume...');
    try {
      let fullText = '';
      const embeddedLinks = [];
      if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
        const pdfjsLib = await loadPdfJsFromCdn();
        const arrayBuf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuf }).promise;
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          let lastY = null;
          let lineBuf = '';
          for (const item of content.items) {
            const y = Math.round(item.transform?.[5] || 0);
            if (lastY !== null && Math.abs(y - lastY) > 4) {
              fullText += lineBuf.trim() + '\n';
              lineBuf = '';
            }
            lineBuf += item.str + ' ';
            lastY = y;
          }
          if (lineBuf.trim()) fullText += lineBuf.trim() + '\n';
          const annots = await page.getAnnotations();
          annots.forEach((a) => {
            if (a?.url) embeddedLinks.push(a.url);
          });
        }
      } else {
        fullText = await file.text();
      }

      const parsed = parseResumeText(fullText, embeddedLinks);
      setName(parsed.name);
      setEmail(parsed.email);
      setPhone(parsed.phone);
      setLinks(parsed.links);
      setEdu(parsed.edu);
      setSkills(parsed.skills);
      setInternship(parsed.internship);
      setCerts(parsed.certs);
      setProjects(parsed.projects);
      setAiResult(null);
      setUploadMsg(
        `Uploaded "${file.name}" — found ${parsed.projects.length} project(s). Click "Rebuild Resume with AI" to keep relevant projects & fill up to 3.`
      );
    } catch (err) {
      setUploadMsg('Could not read this file. Try a text-based PDF or .TXT file.');
    }
  }

  function buildLocalThreeProjects(titleStr, reqSkills, neededCount = 3) {
    if (neededCount <= 0) return [];
    const role = (titleStr || 'Fresher Engineer').split('—')[0].trim();
    const s1 = reqSkills[0] || 'Core Fundamentals';
    const s2 = reqSkills[1] || 'Simulation';
    const s3 = reqSkills[2] || 'Testing';
    const pool = [
      {
        title: `${role} Monitoring & Diagnostics Dashboard`,
        tech: reqSkills.slice(0, 4).join(', ') || 'MATLAB, Simulation, Reporting',
        difficulty: 'Weekend Build (8–12 hrs)',
        problem: `Teams hiring for ${role} need reliable visibility into live metrics, threshold alerts, and clean audit logs.`,
        architecture: 'Data Input -> Validation & Rules Engine -> Analytics Dashboard -> Exportable Summary Report.',
        steps: [
          'Define core KPIs and realistic input dataset matching the target role.',
          `Build the processing pipeline using ${s1} and ${s2} with input validation.`,
          'Add automated threshold alerts, clean documentation, and sample test cases on GitHub.',
        ],
        results: 'Cuts manual inspection time by ~40% with repeatable validation checks.',
        bullets: [
          `Built an end-to-end monitoring solution aligned with ${s1}, ${s2}, and ${s3}.`,
          'Implemented automated error validation and clean summary reporting across test scenarios.',
          'Documented system architecture, test inputs, and deployment steps for recruiter review.',
        ],
        interviewQA: [
          { q: 'Why did you choose this architecture?', a: 'Separating input validation, core logic, and reporting keeps it easy to test and extend.' },
          { q: 'How did you verify accuracy?', a: 'By testing normal, boundary, and fault cases against expected benchmark outputs.' },
        ],
      },
      {
        title: `Automated ${s1} Workflow & Quality Checker`,
        tech: reqSkills.slice(1, 5).join(', ') || 'AutoCAD, Testing, Documentation',
        difficulty: 'Weekend Build (10–14 hrs)',
        problem: `Manual ${role} workflows often introduce repetitive errors and slow turnaround times.`,
        architecture: 'Input Files / Logs -> Automated Parser -> Rule Checker -> Structured Output & Error Log.',
        steps: [
          'Map out the most repetitive manual check inside the target job description.',
          `Script or model the automated validation workflow using ${s1} and ${s2}.`,
          'Benchmark manual vs automated run time and publish sample output screenshots.',
        ],
        results: 'Standardizes quality checks and catches edge-case errors automatically.',
        bullets: [
          `Automated routine ${role} verification tasks using ${s1} and structured checklists.`,
          'Reduced manual review errors by logging mismatches with clear pass/fail reasons.',
          'Maintained clean version control and reproducible setup instructions.',
        ],
        interviewQA: [
          { q: 'What was the toughest edge case?', a: 'Handling missing or inconsistently formatted inputs gracefully without crashing the run.' },
        ],
      },
      {
        title: `${role} Capstone Case Study & Simulation`,
        tech: reqSkills.slice(0, 3).join(', ') || 'Design, Analysis, Testing',
        difficulty: '1–2 Days (6–10 hrs)',
        problem: `Demonstrates practical readiness for entry-level ${role} responsibilities from day one.`,
        architecture: 'Requirement Spec -> Design / Simulation -> Performance Comparison -> Final Report.',
        steps: [
          'Write a 1-page problem statement aligned to the target JD requirements.',
          `Model or implement the core workflow using ${s1} and ${s3}.`,
          'Compare baseline vs optimized output and prepare a 2-minute interview walkthrough.',
        ],
        results: 'Produces measurable before/after metrics ready to present in technical rounds.',
        bullets: [
          `Executed a structured capstone applying ${s1}, ${s2}, and ${s3} to a real-world scenario.`,
          'Quantified trade-offs between reliability, accuracy, and execution time in a concise report.',
        ],
        interviewQA: [
          { q: 'What would you improve next?', a: 'Adding automated checks, larger real-world datasets, and richer fault handling.' },
        ],
      },
    ];
    return pool.slice(0, neededCount);
  }

  function runSmartLocalFallback(reqSkills) {
    const keptRaw = getRelevantExistingProjects(projects, jobTitle, jobSkills, jobDesc);
    const keptProjects = keptRaw.map((p) => ({
      title: p.title,
      tech: p.tech,
      bullets: (p.desc || '').split('\n').map((s) => s.trim()).filter(Boolean),
    }));
    const needed = Math.max(0, 3 - keptProjects.length);
    const added = buildLocalThreeProjects(jobTitle, reqSkills, needed);

    setAiResult({
      atsScore: keptProjects.length >= 2 ? 90 : 85,
      summary: `Engineering fresher targeting ${jobTitle} with foundation in ${reqSkills.slice(0, 6).join(', ') || skills}. Proven hands-on experience through ${keptProjects.length + added.length} domain-aligned technical projects ready for entry-level impact.`,
      matchedSkills: reqSkills,
      missingSkills: [],
      recommendedSkillsOrder: Array.from(
        new Set([...reqSkills, ...skills.split(',').map((s) => s.trim()).filter(Boolean)])
      ).slice(0, 14),
      keptProjects,
      newProjectBlueprints: added,
    });
    setStatusMsg(
      keptProjects.length > 0
        ? `Kept ${keptProjects.length} matching project(s) from your resume${needed > 0 ? ` and added ${needed} tailored project(s)` : ''} (total: ${keptProjects.length + added.length}).`
        : `Replaced irrelevant projects with ${added.length} tailored role-matched projects.`
    );
  }

  async function handleRebuild() {
    if (!jobTitle.trim()) {
      setStatusMsg('Enter a Target Job Title first (or click "Tailor Resume" from Job Explorer).');
      return;
    }
    setBusy(true);
    setStatusMsg('Checking your existing projects and tailoring Skills & Projects...');
    const reqSkills = jobSkills.split(',').map((s) => s.trim()).filter(Boolean);
    try {
      const res = await fetch('/api/tailor-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          jobSkills,
          jobDesc,
          resume: { name, edu, skills, internship, certs, projects },
        }),
      });
      const json = await res.json();
      if (json.data) {
        setAiResult(json.data);
        const keptCount = (json.data.keptProjects || []).length;
        const addedCount = (json.data.newProjectBlueprints || []).length;
        setStatusMsg(
          `Tailored with Gemini AI — kept ${keptCount} matching project(s) from your resume and added ${addedCount} tailored project(s).`
        );
      } else {
        runSmartLocalFallback(reqSkills);
      }
    } catch (e) {
      runSmartLocalFallback(reqSkills);
    }
    setBusy(false);
  }

  function downloadResumePDF() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const m = 44;
    const w = doc.internal.pageSize.getWidth() - m * 2;
    let y = 46;

    const addText = (txt, size = 10, bold = false, gap = 3, indent = 0) => {
      if (!txt) return;
      doc.setFont('times', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.splitTextToSize(String(txt), w - indent).forEach((line) => {
        if (y > 790) { doc.addPage(); y = 46; }
        doc.text(line, m + indent, y);
        y += size * 1.35;
      });
      y += gap;
    };

    const head = (t) => {
      y += 7;
      doc.setFont('times', 'bold');
      doc.setFontSize(10.5);
      doc.text(t.toUpperCase(), m, y);
      y += 3;
      doc.setLineWidth(0.75);
      doc.line(m, y, m + w, y);
      y += 12;
    };

    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.text((name || 'CANDIDATE NAME').toUpperCase(), m + w / 2, y, { align: 'center' });
    y += 16;
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    const contactLine = [phone, email, links].filter(Boolean).join(' | ');
    if (contactLine) {
      doc.text(contactLine, m + w / 2, y, { align: 'center' });
      y += 10;
    }

    head('Professional Summary');
    addText(aiResult?.summary || `Fresher applicant targeting ${jobTitle || 'Entry-Level Role'}.`, 9.8);

    if (edu.trim()) {
      head('Education');
      edu.split('\n').filter(Boolean).forEach((l) => addText(l, 9.8, false, 2));
    }

    head('Technical & Domain Skills');
    addText((aiResult?.recommendedSkillsOrder || skills.split(',').map((s) => s.trim()).filter(Boolean)).join(' • '), 9.8);

    if (internship.trim()) {
      head('Internship & Experience');
      internship.split('\n').filter(Boolean).forEach((l) => addText(l, 9.8, false, 2));
    }

    head('Key Projects');
    const kept = aiResult?.keptProjects || [];
    const added = aiResult?.newProjectBlueprints || [];
    const allProjs = [
      ...kept.map((p) => ({ title: p.title, tech: p.tech, bullets: p.bullets || [] })),
      ...added.map((p) => ({ title: p.title, tech: p.tech, bullets: p.bullets || [] })),
    ];
    (allProjs.length
      ? allProjs
      : projects.map((p) => ({ ...p, bullets: (p.desc || '').split('\n').filter(Boolean) }))
    ).forEach((p) => {
      addText(`${p.title}${p.tech ? ` | ${p.tech}` : ''}`, 10, true, 1);
      (p.bullets || []).filter(Boolean).forEach((b) => addText(`• ${b}`, 9.6, false, 1.5, 10));
      y += 3;
    });

    if (certs.trim()) {
      head('Certifications & Achievements');
      certs.split('\n').filter(Boolean).forEach((c) => addText(`• ${c}`, 9.6, false, 1.5, 6));
    }

    const safeName = (name || 'CampusVala').replace(/[^a-zA-Z0-9]+/g, '_');
    doc.save(`${safeName}_ATS_Resume.pdf`);
  }

  function downloadGuidePDF() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const m = 44;
    const w = doc.internal.pageSize.getWidth() - m * 2;
    let y = 48;

    const write = (txt, size = 10, bold = false, gap = 4, indent = 0) => {
      if (!txt) return;
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.splitTextToSize(String(txt), w - indent).forEach((line) => {
        if (y > 785) { doc.addPage(); y = 48; }
        doc.text(line, m + indent, y);
        y += size * 1.4;
      });
      y += gap;
    };

    write('CAMPUSVALA — PROJECT BUILD & INTERVIEW GUIDE', 14, true, 4);
    write(`Target Role: ${jobTitle || 'Entry-Level Role'}`, 10.5, false, 12);

    const added = aiResult?.newProjectBlueprints || [];
    if (!added.length) {
      write('All existing projects from your resume already matched this target role! Review them carefully before your interview.', 10);
    } else {
      added.forEach((p, idx) => {
        write(`${idx + 1}. ${p.title} (${p.difficulty || 'Weekend Build'})`, 12, true, 3);
        write(`Tech Stack: ${p.tech}`, 9.5, true, 3);
        write(`Problem Solved: ${p.problem}`, 9.8, false, 3);
        write(`Architecture: ${p.architecture}`, 9.8, false, 3);
        if (p.results) write(`Expected Results: ${p.results}`, 9.8, false, 3);
        write('Build Steps:', 9.8, true, 2);
        (p.steps || []).forEach((st, i) => write(`${i + 1}) ${st}`, 9.5, false, 2, 10));
        write('Likely Interview Q&A:', 9.8, true, 2);
        (p.interviewQA || []).forEach((qa) => {
          write(`Q: ${qa.q}`, 9.5, true, 1, 10);
          write(`A: ${qa.a}`, 9.5, false, 3, 16);
        });
        y += 8;
      });
    }

    doc.save(`CampusVala_Project_Interview_Guide.pdf`);
  }

  const allPreviewProjects = [
    ...(aiResult?.keptProjects || []).map((p) => ({ ...p, badge: 'Kept from your resume', bullets: p.bullets || [] })),
    ...(aiResult?.newProjectBlueprints || []).map((p) => ({ ...p, badge: 'Added for this JD', bullets: p.bullets || [] })),
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Editor */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-extrabold">Dual-PDF Resume Studio</h1>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
            PDF #1 + PDF #2
          </span>
        </div>

        <label className="block border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/40 rounded-xl p-4 text-center cursor-pointer transition">
          <input type="file" accept=".pdf,.txt" onChange={handleFileUpload} className="hidden" />
          <Upload className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
          <span className="text-xs font-bold text-indigo-900 block">
            Upload Your Current Resume (PDF or TXT)
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">
            Keeps your name, contact, links, education, internship, certifications & matching projects.
          </span>
        </label>
        {uploadMsg && (
          <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {uploadMsg}
          </p>
        )}

        <div className="space-y-2 text-xs">
          <p className="font-bold text-slate-700">Target Job (paste JD or click &quot;Tailor Resume&quot; from Job Explorer)</p>
          <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Target Job Title (e.g., Graduate Engineer Trainee — EEE)" className="w-full px-3 py-2 rounded-lg bg-slate-100" />
          <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} placeholder="Required Skills (comma-separated, e.g., PLC, SCADA, Python, SQL)" className="w-full px-3 py-2 rounded-lg bg-slate-100" />
          <textarea value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} rows={2} placeholder="Paste short Job Description here..." className="w-full px-3 py-2 rounded-lg bg-slate-100" />
        </div>

        <button
          type="button"
          onClick={handleRebuild}
          disabled={busy}
          className="w-full py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Cpu className="w-4 h-4" /> {busy ? 'Tailoring...' : 'Rebuild Resume with AI (3 Strong Projects)'}
        </button>
        {statusMsg && <p className="text-[11px] font-semibold text-indigo-700">{statusMsg}</p>}

        <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
          <p className="font-bold text-slate-700">Your Details (preserved verbatim)</p>
          <div className="grid grid-cols-2 gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="px-3 py-2 rounded-lg bg-slate-100" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="px-3 py-2 rounded-lg bg-slate-100" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone | City" className="px-3 py-2 rounded-lg bg-slate-100" />
            <input value={links} onChange={(e) => setLinks(e.target.value)} placeholder="LinkedIn | GitHub" className="px-3 py-2 rounded-lg bg-slate-100" />
          </div>
          <textarea value={edu} onChange={(e) => setEdu(e.target.value)} rows={2} placeholder="Education (Degree, College, Year, CGPA)" className="w-full px-3 py-2 rounded-lg bg-slate-100" />
          <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Current Skills (comma-separated)" className="w-full px-3 py-2 rounded-lg bg-slate-100" />
          <textarea value={internship} onChange={(e) => setInternship(e.target.value)} rows={2} placeholder="Internship / Industrial Training (optional)" className="w-full px-3 py-2 rounded-lg bg-slate-100" />
          <textarea value={certs} onChange={(e) => setCerts(e.target.value)} rows={2} placeholder="Certifications & Achievements (one per line, optional)" className="w-full px-3 py-2 rounded-lg bg-slate-100" />
        </div>

        <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-700">Your Current Projects ({projects.length})</span>
            <button
              type="button"
              onClick={() => setProjects([...projects, { title: '', tech: '', desc: '' }])}
              className="text-indigo-600 font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {projects.length === 0 && (
            <p className="text-[11px] text-slate-400">Upload a resume or add projects here — matching ones are kept, irrelevant ones replaced.</p>
          )}
          {projects.map((p, i) => (
            <div key={i} className="p-2.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex gap-1.5">
                <input
                  value={p.title}
                  onChange={(e) => { const n = [...projects]; n[i].title = e.target.value; setProjects(n); }}
                  placeholder="Project title"
                  className="flex-1 px-2 py-1 rounded bg-slate-50 border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setProjects(projects.filter((_, idx) => idx !== i))}
                  className="text-rose-500 px-1"
                  aria-label="Remove project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                value={p.tech}
                onChange={(e) => { const n = [...projects]; n[i].tech = e.target.value; setProjects(n); }}
                placeholder="Tech stack"
                className="w-full px-2 py-1 rounded bg-slate-50 border border-slate-200"
              />
              <textarea
                value={p.desc}
                onChange={(e) => { const n = [...projects]; n[i].desc = e.target.value; setProjects(n); }}
                rows={2}
                placeholder="What you built and results"
                className="w-full px-2 py-1 rounded bg-slate-50 border border-slate-200"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right Preview & Dual-PDF Downloads */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ATS Match Score</p>
            <p className="text-xl font-extrabold text-indigo-600">{aiResult?.atsScore ? `${aiResult.atsScore}%` : 'Ready'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadResumePDF}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download PDF #1 (ATS Resume)
            </button>
            <button
              type="button"
              onClick={downloadGuidePDF}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5"
            >
              <BookOpenCheck className="w-3.5 h-3.5" /> Download PDF #2 (Project Guide)
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm font-serif text-slate-900 space-y-4">
          <div className="text-center border-b border-slate-300 pb-3">
            <h2 className="text-2xl font-bold uppercase tracking-wide">{name || 'YOUR FULL NAME'}</h2>
            <p className="text-[11px] text-slate-600 mt-1">
              {[phone, email, links].filter(Boolean).join(' | ') || 'Phone | City | Email | LinkedIn | GitHub'}
            </p>
          </div>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-900 pb-0.5 mb-1.5">
              Professional Summary
            </h3>
            <p className="text-xs leading-relaxed">
              {aiResult?.summary || 'Upload your resume or enter details on the left, then click Rebuild Resume with AI.'}
            </p>
          </section>

          {edu && (
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-900 pb-0.5 mb-1.5">
                Education
              </h3>
              <p className="text-xs whitespace-pre-line">{edu}</p>
            </section>
          )}

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-900 pb-0.5 mb-1.5">
              Technical & Domain Skills
            </h3>
            <p className="text-xs">
              {(aiResult?.recommendedSkillsOrder || skills.split(',').map((s) => s.trim()).filter(Boolean)).join(' • ') || 'Skills will be tailored to the target job'}
            </p>
          </section>

          {internship && (
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-900 pb-0.5 mb-1.5">
                Internship & Experience
              </h3>
              <p className="text-xs whitespace-pre-line">{internship}</p>
            </section>
          )}

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-900 pb-0.5 mb-1.5">
              Key Projects ({allPreviewProjects.length || projects.length})
            </h3>
            <div className="space-y-2.5 text-xs">
              {(allPreviewProjects.length
                ? allPreviewProjects
                : projects.map((p) => ({ ...p, bullets: (p.desc || '').split('\n').filter(Boolean) }))
              ).map((p, idx) => (
                <div key={idx}>
                  <p className="font-bold flex flex-wrap items-center gap-1.5">
                    <span>{p.title || 'Untitled Project'}</span>
                    {p.tech && <span className="font-normal italic">| {p.tech}</span>}
                    {p.badge && (
                      <span
                        className={`font-sans text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.badge === 'Kept from your resume'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {p.badge}
                      </span>
                    )}
                  </p>
                  <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                    {(p.bullets || []).filter(Boolean).map((b, bi) => <li key={bi}>{b}</li>)}
                  </ul>
                </div>
              ))}
              {allPreviewProjects.length === 0 && projects.length === 0 && (
                <p className="text-slate-400 italic font-sans">Your 3 role-matched projects will appear here after clicking Rebuild.</p>
              )}
            </div>
          </section>

          {certs && (
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-900 pb-0.5 mb-1.5">
                Certifications & Achievements
              </h3>
              <ul className="list-disc pl-5 text-xs space-y-0.5">
                {certs.split('\n').filter(Boolean).map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
