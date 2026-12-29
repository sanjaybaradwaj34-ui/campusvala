'use client';

import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Upload,
  Download,
  BookOpenCheck,
  Cpu,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  Sparkles,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

const ROLE_PRESETS = [
  {
    label: 'Software / TCS',
    title: 'Software Engineer Trainee',
    skills: 'Java, Python, SQL, Data Structures, Git, REST APIs',
    desc: 'Build, test, and maintain scalable web applications, REST APIs, and database queries in an agile engineering team.',
  },
  {
    label: 'EEE GET / ABB',
    title: 'Graduate Engineer Trainee — Electrical (EEE)',
    skills: 'Power Systems, PLC, SCADA, MATLAB, AutoCAD Electrical, Switchgear',
    desc: 'Support power distribution design, switchgear testing, substation maintenance, and PLC/SCADA automation.',
  },
  {
    label: 'ECE Embedded',
    title: 'Embedded Systems Engineer Trainee',
    skills: 'Embedded C, Microcontrollers, UART/SPI/I2C, PCB Design, RTOS, MATLAB',
    desc: 'Develop and validate embedded firmware for microcontroller-based hardware modules and IoT devices.',
  },
  {
    label: 'Mechanical GET',
    title: 'Graduate Engineer Trainee — Mechanical',
    skills: 'AutoCAD, SolidWorks, ANSYS, Manufacturing, Quality Control, GD&T',
    desc: 'Assist with CAD modeling, component testing, production quality checks, and manufacturing workflow optimization.',
  },
  {
    label: 'Civil GET',
    title: 'Graduate Engineer Trainee — Civil',
    skills: 'AutoCAD, STAAD Pro, Structural Analysis, Site Supervision, Estimation, Concrete Technology',
    desc: 'Support site execution, structural drawings, BOQ estimation, and quality assurance for infrastructure projects.',
  },
  {
    label: 'Data Analyst',
    title: 'Junior Data Analyst',
    skills: 'SQL, Python, MS Excel, Power BI, Statistics, Data Visualization',
    desc: 'Clean datasets, build interactive dashboards, track business KPIs, and present actionable insights to stakeholders.',
  },
  {
    label: 'Support / Banking',
    title: 'Associate Analyst / Graduate Trainee',
    skills: 'MS Excel, Communication, Customer Support, CRM, KYC Compliance, Reporting',
    desc: 'Handle client queries, maintain accurate operational records, perform compliance checks, and prepare daily reports.',
  },
];

const TEMPLATES = [
  { id: 'classic', label: 'Classic ATS', desc: 'Serif • Recruiter standard' },
  { id: 'modern', label: 'Modern Clean', desc: 'Sans • Indigo accent' },
  { id: 'compact', label: 'Compact 1-Page', desc: 'Tight margins • Dense CVs' },
];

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

function parseSkillsList(raw) {
  if (!raw) return [];
  const text = Array.isArray(raw) ? raw.join(', ') : String(raw);
  const parts = text
    .replace(/[•▪◦●]/g, ',')
    .replace(/\s+[-–—]\s+/g, ',')
    .split(/[,\n|;]+/)
    .map((s) =>
      s
        .replace(/^[-–—*•\d.)\s]+/, '')
        .replace(/^[A-Za-z &/]+:\s*/, '')
        .trim()
    )
    .filter((s) => s.length >= 2 && s.length <= 42);
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const k = p.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(p);
    }
  }
  return out;
}

function formatProjectTitle(raw) {
  const acronyms = new Set(['DC', 'AC', 'EV', 'BMS', 'PLC', 'SCADA', 'IOT', 'AI', 'ML', 'VLSI', 'FPGA', 'PCB', 'MCU', 'STM32', 'ESP32', 'PWM', 'MPPT', 'PID', 'HVDC', 'HVAC', 'CAD', 'FEA', 'CFD', 'SQL', 'API', 'REST', 'NLP', 'RAG', 'LLM', 'OCR', 'IEEE', 'USB', 'CAN', 'SPI', 'I2C', 'UART', 'RTOS', 'ARM', 'LED', 'LCD', 'GSM', 'GPS', 'RFID']);
  return String(raw || '')
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('-')
        .map((part) => {
          const upper = part.toUpperCase();
          if (acronyms.has(upper)) return upper;
          return part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : '';
        })
        .join('-')
    )
    .join(' ');
}

function looksLikeProjectHeader(line, isBullet) {
  if (isBullet) return false;
  const s = line.trim();
  if (!s) return false;
  if (/^[a-z]/.test(s)) return false;
  if (/\.\s*$/.test(s)) return false;
  if (s.length > 130) return false;
  if (/^[A-Z0-9][A-Za-z0-9 &.+()/,-]{1,85}\s*[|—–]\s+.+/.test(s)) return true;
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

  // Split any inline glued project header like "...waitlist. Quantitative Analysis | MATLAB, Simulink"
  const expandedProjectLines = [];
  for (const rawLine of sectionMap.projects) {
    const inlineMatch = rawLine.match(/^(.+?\.)\s+([A-Z][A-Za-z0-9 &.+()-]{4,75}\s*\|\s*[A-Za-z0-9 ,.+/#()-]{2,60})$/);
    if (inlineMatch) {
      expandedProjectLines.push(inlineMatch[1].trim());
      expandedProjectLines.push(inlineMatch[2].trim());
    } else {
      expandedProjectLines.push(rawLine);
    }
  }

  const parsedProjects = [];
  let buf = null;
  for (const line of expandedProjectLines) {
    const isBullet = /^([•\-–*]|\d+\.)\s*/.test(line);
    const clean = line.replace(/^([•\-–*]|\d+\.)\s*/, '').trim();
    if (!clean) continue;

    if (looksLikeProjectHeader(line, isBullet)) {
      if (buf) parsedProjects.push(buf);
      const parts = clean.split(/\s*[|—–]\s*/);
      buf = { title: parts[0].trim(), tech: parts.slice(1).join(' | ').trim(), desc: '' };
    } else if (buf) {
      buf.desc = isBullet
        ? buf.desc ? `${buf.desc}\n${clean}` : clean
        : buf.desc ? `${buf.desc} ${clean}` : clean;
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
  const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'skills', 'experience', 'knowledge', 'strong', 'work', 'teamwork', 'years', 'role', 'job', 'seeking', 'graduate', 'engineer', 'fresher', 'trainee', 'based', 'using', 'system', 'systems', 'data', 'analysis', 'testing', 'design', 'development', 'build', 'support', 'will', 'candidate', 'enthusiastic']);
  const targetTokens = Array.from(
    new Set(
      targetText
        .split(/[^a-z0-9+#]+/)
        .filter((w) => w.length >= 3 && !stopWords.has(w))
    )
  );
  const isCoreHardwareJD = /electrical|eee|embedded|microcontroller|stm32|arduino|pcb|power systems|matlab|simulink|etap|plc|scada|switchgear|substation|transformer|motor|inverter|converter|vlsi|firmware/.test(targetText);
  const coreRegex = /electrical|power|matlab|simulink|etap|autocad|pcb|plc|scada|switchgear|substation|transformer|motor|ev\b|battery|circuit|grid|inverter|converter|solar|voltage|current|iot|embedded|arduino|stm32|esp32|microcontroller|sensor|hardware|firmware/;

  return (existingProjects || [])
    .map((p) => {
      const pText = `${p.title} ${p.tech} ${p.desc}`.toLowerCase();
      if (!pText.trim()) return { p, score: 0 };
      let score = 0;
      targetTokens.forEach((tok) => { if (pText.includes(tok)) score++; });
      if (isCoreHardwareJD && coreRegex.test(pText)) score += 2;
      if (isCoreHardwareJD && !coreRegex.test(pText)) score = 0;
      return { p, score };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

function buildBlueprintForCustomName(customTitle, jobTitle, reqSkills) {
  const title = formatProjectTitle(customTitle);
  const low = `${title} ${jobTitle}`.toLowerCase();
  const cleanSkills = parseSkillsList(reqSkills);
  const s1 = cleanSkills[0] || 'Core Engineering';
  const s2 = cleanSkills[1] || 'Simulation';
  const s3 = cleanSkills[2] || 'Testing';

  if (/dc-dc|buck|boost|converter|inverter|rectifier|power supply|smps|solar|mppt|motor|battery|grid|substation|transformer|plc|scada/.test(low)) {
    const tech = cleanSkills.filter((s) => /matlab|simulink|pcb|embedded|microcontroller|stm32|arduino|power|pwm|circuit|analog|digital|hardware|plc|scada|etap|autocad/i.test(s)).slice(0, 4);
    const techStr = (tech.length >= 2 ? tech : ['MATLAB/Simulink', 'Power Electronics', 'PCB Design', 'Hardware Testing']).join(', ');
    return {
      title,
      tech: techStr,
      difficulty: 'Custom Project',
      problem: `Design and validate a regulated ${title} stage with stable output voltage, low ripple, and safe thermal/load operation.`,
      architecture: 'DC Input Source -> Switching Stage & Gate Drive (PWM) -> LC Filter & Feedback Loop -> Regulated Load Output.',
      steps: [
        `Calculate inductor, capacitor, duty-cycle, and switching-frequency ratings for the ${title}.`,
        'Simulate transient response, output ripple, and efficiency across light-to-full load conditions.',
        'Verify hardware or prototype waveform behavior, protection limits, and test documentation.',
      ],
      results: 'Achieves stable voltage regulation across varying load conditions with documented efficiency and ripple waveforms.',
      bullets: [
        `Designed and simulated a ${title} circuit, sizing inductive/capacitive filter stages and PWM control parameters.`,
        'Evaluated output voltage regulation, ripple characteristics, and conversion efficiency across varying load conditions.',
        'Documented schematic design, component calculations, and fault-protection checks for technical review.',
      ],
      interviewQA: [
        { q: `How did you select the inductor and capacitor values in your ${title}?`, a: 'Based on switching frequency, allowable inductor current ripple, and target output voltage ripple under worst-case load.' },
        { q: 'What causes efficiency losses and how did you minimize them?', a: 'Switching losses, MOSFET conduction losses, and inductor ESR; minimized via proper component selection and duty-cycle tuning.' },
      ],
    };
  }

  return {
    title,
    tech: cleanSkills.slice(0, 4).join(', ') || 'Technical Stack',
    difficulty: 'Custom Project',
    problem: `Built to demonstrate practical capability in ${title} aligned with ${jobTitle || 'entry-level engineering roles'}.`,
    architecture: 'Input / Requirements -> Core Implementation -> Validation & Testing -> Results & Documentation.',
    steps: [
      `Define clear scope, inputs, and expected output for ${title}.`,
      `Implement the core workflow applying ${s1} and ${s2} best practices.`,
      'Test edge cases, document methodology clearly, and prepare a concise walkthrough.',
    ],
    results: 'Delivers a structured, explainable implementation ready for technical interview review.',
    bullets: [
      `Designed and built ${title} applying ${s1}, ${s2}, and ${s3} fundamentals.`,
      'Validated system behavior across standard and boundary test scenarios with clear documentation.',
      'Structured workflow for readability, repeatability, and straightforward demonstration in interviews.',
    ],
    interviewQA: [
      { q: `What problem does ${title} solve?`, a: `It addresses practical workflow challenges using ${s1} and ${s2} in a structured, testable design.` },
      { q: 'How would you improve this project further?', a: 'By adding automated validation checks, broader test cases, and tighter performance monitoring.' },
    ],
  };
}

export default function ResumeStudio() {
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
  const [customProjectInput, setCustomProjectInput] = useState('');

  const [template, setTemplate] = useState('classic');
  const [rightTab, setRightTab] = useState('resume');
  const [uploadMsg, setUploadMsg] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Auto-load draft & target job from localStorage
  useEffect(() => {
    try {
      const draft = localStorage.getItem('campusvala_studio_draft');
      if (draft) {
        const d = JSON.parse(draft);
        if (d.name) setName(d.name);
        if (d.email) setEmail(d.email);
        if (d.phone) setPhone(d.phone);
        if (d.links) setLinks(d.links);
        if (d.edu) setEdu(d.edu);
        if (d.skills) setSkills(d.skills);
        if (d.internship) setInternship(d.internship);
        if (d.certs) setCerts(d.certs);
        if (Array.isArray(d.projects)) setProjects(d.projects);
        if (d.customProjectInput) setCustomProjectInput(d.customProjectInput);
        if (d.template) setTemplate(d.template);
      }
      const savedJob = localStorage.getItem('campusvala_target_job');
      if (savedJob) {
        const j = JSON.parse(savedJob);
        setJobTitle(`${j.title}${j.company ? ` — ${j.company}` : ''}`);
        setJobSkills((j.skills || []).join(', '));
        setJobDesc(j.desc || '');
      }
    } catch (e) {}
  }, []);

  // Auto-save draft whenever fields change
  useEffect(() => {
    try {
      localStorage.setItem(
        'campusvala_studio_draft',
        JSON.stringify({ name, email, phone, links, edu, skills, internship, certs, projects, customProjectInput, template })
      );
    } catch (e) {}
  }, [name, email, phone, links, edu, skills, internship, certs, projects, customProjectInput, template]);

  function applyPreset(preset) {
    setJobTitle(preset.title);
    setJobSkills(preset.skills);
    setJobDesc(preset.desc);
    setStatusMsg(`Loaded "${preset.label}" target role — click Rebuild Resume to tailor.`);
  }

  function handleReset() {
    setName(''); setEmail(''); setPhone(''); setLinks('');
    setEdu(''); setSkills(''); setInternship(''); setCerts('');
    setProjects([]); setCustomProjectInput('');
    setAiResult(null); setUploadMsg(''); setStatusMsg('');
    try { localStorage.removeItem('campusvala_studio_draft'); } catch (e) {}
  }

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
          annots.forEach((a) => { if (a?.url) embeddedLinks.push(a.url); });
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
        `Uploaded "${file.name}" — found ${parsed.projects.length} project(s). Verify & click Rebuild Resume.`
      );
    } catch (err) {
      setUploadMsg('Could not read this file. Try a text-based PDF or .TXT file.');
    }
  }

  function computeSkillBreakdown(reqSkills, currentSkillsText) {
    const curLower = currentSkillsText.toLowerCase();
    const matched = [];
    const missing = [];
    reqSkills.forEach((sk) => {
      if (curLower.includes(sk.toLowerCase())) matched.push(sk);
      else missing.push(sk);
    });
    const before = reqSkills.length ? Math.min(92, Math.max(38, Math.round((matched.length / reqSkills.length) * 65 + 28))) : 55;
    return { matched, missing, before };
  }

  function buildLocalSuggestions(titleStr, reqSkills, neededCount) {
    if (neededCount <= 0) return [];
    const role = (titleStr || 'Fresher Engineer').split('—')[0].trim();
    const s1 = reqSkills[0] || 'Core Fundamentals';
    const s2 = reqSkills[1] || 'Simulation';
    const s3 = reqSkills[2] || 'Testing';
    const pool = [
      {
        title: `${role} Monitoring & Diagnostics Dashboard`,
        tech: reqSkills.slice(0, 4).join(', ') || 'Simulation, Reporting',
        difficulty: 'Weekend Build (8–12 hrs)',
        problem: `Teams hiring for ${role} need clear visibility into operational metrics, threshold alerts, and clean logs.`,
        architecture: 'Data Input -> Validation & Rules Engine -> Monitoring View -> Exportable Summary Report.',
        steps: [
          'Define key metrics and sample inputs matching the target role.',
          `Build the core processing workflow using ${s1} and ${s2}.`,
          'Add validation checks, clean documentation, and sample test cases.',
        ],
        results: 'Streamlines manual checking with repeatable validation reports.',
        bullets: [
          `Built an end-to-end monitoring solution aligned with ${s1}, ${s2}, and ${s3}.`,
          'Implemented automated validation checks and clean summary reporting across test scenarios.',
          'Documented system architecture, test inputs, and setup steps for recruiter review.',
        ],
        interviewQA: [
          { q: 'Why did you choose this architecture?', a: 'Separating input validation, core logic, and reporting keeps it easy to test and extend.' },
          { q: 'How did you verify accuracy?', a: 'By testing normal, boundary, and fault cases against expected benchmark outputs.' },
        ],
      },
      {
        title: `Automated ${s1} Workflow & Quality Checker`,
        tech: reqSkills.slice(1, 5).join(', ') || 'Testing, Documentation',
        difficulty: 'Weekend Build (10–14 hrs)',
        problem: `Manual ${role} workflows often introduce repetitive errors and slower turnaround.`,
        architecture: 'Input Files / Logs -> Automated Parser -> Rule Checker -> Output & Error Log.',
        steps: [
          'Identify the most repetitive manual verification task from the target JD.',
          `Script or model the automated check using ${s1} and ${s2}.`,
          'Document pass/fail examples and edge cases clearly.',
        ],
        results: 'Standardizes quality checks and catches edge-case mismatches automatically.',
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
        problem: `Demonstrates practical readiness for entry-level ${role} responsibilities.`,
        architecture: 'Requirement Spec -> Design / Simulation -> Performance Comparison -> Final Report.',
        steps: [
          'Write a 1-page problem statement aligned to the target JD.',
          `Model or implement the core workflow using ${s1} and ${s3}.`,
          'Compare baseline vs optimized output and prepare a 2-minute interview walkthrough.',
        ],
        results: 'Produces structured before/after findings ready for technical rounds.',
        bullets: [
          `Executed a structured capstone applying ${s1}, ${s2}, and ${s3} to a real-world scenario.`,
          'Documented trade-offs between reliability, accuracy, and execution time in a concise report.',
        ],
        interviewQA: [
          { q: 'What would you improve next?', a: 'Adding automated checks, broader real-world datasets, and richer fault handling.' },
        ],
      },
    ];
    return pool.slice(0, neededCount);
  }

  function runSmartLocalFallback(reqSkills, customNames) {
    const cleanReq = parseSkillsList(reqSkills);
    const cleanUserSkills = parseSkillsList(skills);
    const { matched, missing, before } = computeSkillBreakdown(cleanReq, skills);
    const customBlueprints = customNames.map((n) => buildBlueprintForCustomName(n, jobTitle, cleanReq));
    const maxKept = Math.max(0, 3 - customBlueprints.length);
    const keptRaw = getRelevantExistingProjects(projects, jobTitle, cleanReq.join(', '), jobDesc).slice(0, maxKept);
    const keptProjects = keptRaw.map((p) => ({
      title: p.title,
      tech: p.tech,
      bullets: (p.desc || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3),
    }));

    const existingCount = keptProjects.length + customBlueprints.length;
    const needed = Math.max(0, 3 - existingCount);
    const extra = buildLocalSuggestions(jobTitle, cleanReq, needed);

    const allAdded = [...customBlueprints, ...extra];
    setAiResult({
      beforeScore: before,
      atsScore: Math.min(96, Math.max(84, before + 24)),
      summary: `Engineering fresher targeting ${jobTitle} with hands-on foundation in ${cleanReq.slice(0, 5).join(', ') || cleanUserSkills.slice(0, 5).join(', ')}. Demonstrates practical readiness through 3 domain-aligned technical projects and clear documentation.`,
      matchedSkills: matched,
      missingSkills: missing,
      recommendedSkillsOrder: parseSkillsList([...cleanReq, ...cleanUserSkills]).slice(0, 14),
      keptProjects,
      newProjectBlueprints: allAdded,
    });
    setStatusMsg(
      `Ready! Kept ${keptProjects.length} matching project(s)${customBlueprints.length ? `, added ${customBlueprints.length} project(s) you typed` : ''}${extra.length ? `, and suggested ${extra.length} to reach 3` : ''}.`
    );
  }

  async function handleRebuild() {
    if (!jobTitle.trim()) {
      setStatusMsg('Enter a Target Job Title (or click one of the 1-click role presets above).');
      return;
    }
    setBusy(true);
    setStatusMsg('Tailoring your Skills & Projects to the target job...');
    const reqSkills = parseSkillsList(jobSkills);
    const customNames = customProjectInput
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);

    try {
      const res = await fetch('/api/tailor-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          jobSkills: reqSkills.join(', '),
          jobDesc,
          customProjectNames: customNames,
          resume: { name, edu, skills, internship, certs, projects },
        }),
      });
      const json = await res.json();
      if (json.data) {
        const { before } = computeSkillBreakdown(reqSkills, skills);
        const rawKept = (json.data.keptProjects || []).map((p) => ({
          ...p,
          bullets: (p.bullets || []).slice(0, 3),
        }));
        const rawNew = (json.data.newProjectBlueprints || []).map((p) => ({
          ...p,
          bullets: (p.bullets || []).slice(0, 3),
        }));
        // Enforce strict 3-project 1-page cap (prioritizing user-requested / new blueprints + top kept)
        const cappedNew = rawNew.slice(0, 3);
        const cappedKept = rawKept.slice(0, Math.max(0, 3 - cappedNew.length));
        setAiResult({
          beforeScore: json.data.beforeScore || before,
          ...json.data,
          recommendedSkillsOrder: parseSkillsList(json.data.recommendedSkillsOrder || reqSkills).slice(0, 14),
          keptProjects: cappedKept,
          newProjectBlueprints: cappedNew,
        });
        setStatusMsg('Tailored with Gemini AI! Review Resume Preview and Project Guide tabs before downloading.');
      } else {
        runSmartLocalFallback(reqSkills, customNames);
      }
    } catch (e) {
      runSmartLocalFallback(reqSkills, customNames);
    }
    setBusy(false);
  }

  const allPreviewProjects = [
    ...(aiResult?.keptProjects || []).map((p) => ({ ...p, badge: 'Kept from resume', bullets: p.bullets || [] })),
    ...(aiResult?.newProjectBlueprints || []).map((p) => ({ ...p, badge: 'Tailored / Added', bullets: p.bullets || [] })),
  ];

  // Estimate whether resume fits cleanly on 1 page
  const approxLineCount =
    8 +
    (edu ? edu.split('\n').length : 0) +
    (internship ? internship.split('\n').length : 0) +
    (certs ? certs.split('\n').length : 0) +
    (allPreviewProjects.length || projects.length) * 4.5;
  const fitsOnePage = approxLineCount <= (template === 'compact' ? 46 : 38);

  function downloadResumePDF() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const isCompact = template === 'compact';
    const isModern = template === 'modern';
    const fontName = isModern ? 'helvetica' : 'times';
    const m = isCompact ? 34 : 44;
    const w = doc.internal.pageSize.getWidth() - m * 2;
    let y = isCompact ? 36 : 46;

    const addText = (txt, size = 10, bold = false, gap = 2.5, indent = 0) => {
      if (!txt) return;
      doc.setFont(fontName, bold ? 'bold' : 'normal');
      doc.setFontSize(isCompact ? size - 0.7 : size);
      doc.splitTextToSize(String(txt), w - indent).forEach((line) => {
        if (y > 798) { doc.addPage(); y = m; }
        doc.text(line, m + indent, y);
        y += (isCompact ? size - 0.7 : size) * 1.32;
      });
      y += gap;
    };

    const head = (t) => {
      y += isCompact ? 4 : 7;
      doc.setFont(fontName, 'bold');
      doc.setFontSize(isCompact ? 9.5 : 10.5);
      if (isModern) doc.setTextColor(79, 70, 229);
      else doc.setTextColor(15, 23, 42);
      doc.text(t.toUpperCase(), m, y);
      y += 3;
      doc.setLineWidth(isModern ? 1.1 : 0.75);
      if (isModern) doc.setDrawColor(79, 70, 229);
      else doc.setDrawColor(15, 23, 42);
      doc.line(m, y, m + w, y);
      doc.setTextColor(15, 23, 42);
      y += isCompact ? 10 : 12;
    };

    doc.setFont(fontName, 'bold');
    doc.setFontSize(isCompact ? 16 : 18);
    doc.text((name || 'CANDIDATE NAME').toUpperCase(), m + w / 2, y, { align: 'center' });
    y += 15;
    doc.setFont(fontName, 'normal');
    doc.setFontSize(9.2);
    const contactLine = [phone, email, links].filter(Boolean).join(' | ');
    if (contactLine) {
      doc.text(contactLine, m + w / 2, y, { align: 'center' });
      y += 8;
    }

    head('Professional Summary');
    addText(aiResult?.summary || `Fresher applicant targeting ${jobTitle || 'Entry-Level Role'}.`, 9.8);

    if (edu.trim()) {
      head('Education');
      edu.split('\n').filter(Boolean).forEach((l) => addText(l, 9.7, false, 1.5));
    }

    head('Technical & Domain Skills');
    addText(
      (aiResult?.recommendedSkillsOrder || skills.split(',').map((s) => s.trim()).filter(Boolean)).join(' • '),
      9.7
    );

    if (internship.trim()) {
      head('Internship & Experience');
      internship.split('\n').filter(Boolean).forEach((l) => addText(l, 9.7, false, 1.5));
    }

    head('Key Projects');
    const listToRender = allPreviewProjects.length
      ? allPreviewProjects
      : projects.map((p) => ({ ...p, bullets: (p.desc || '').split('\n').filter(Boolean) }));
    listToRender.forEach((p) => {
      addText(`${p.title}${p.tech ? ` | ${p.tech}` : ''}`, 9.9, true, 1);
      (p.bullets || []).filter(Boolean).forEach((b) => addText(`• ${b}`, 9.5, false, 1.2, 10));
      y += 2;
    });

    if (certs.trim()) {
      head('Certifications & Achievements');
      certs.split('\n').filter(Boolean).forEach((c) => addText(`• ${c}`, 9.5, false, 1.2, 6));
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
      write('Click "Rebuild Resume with AI" first to generate your step-by-step project build and interview Q&A guide.', 10);
    } else {
      added.forEach((p, idx) => {
        write(`${idx + 1}. ${p.title}${p.difficulty ? ` (${p.difficulty})` : ''}`, 12, true, 3);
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

    doc.save('CampusVala_Project_Interview_Guide.pdf');
  }

  return (
    <div className="space-y-6">
      {/* Attractive Resume-First Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-9 shadow-xl">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-indigo-200">
            <Sparkles className="w-3.5 h-3.5" /> Free • Zero Sign-Up • Built for Indian Freshers
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Turn your current resume into an <span className="text-indigo-300">ATS-ready resume</span> + <span className="text-violet-300">Interview Guide PDF</span>.
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100/90 max-w-2xl">
            Preserves your name, contact, links, education, internship, and matching projects—tailors Skills &amp; 3 strong role-matched projects in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/10 text-xs">
          <div className="bg-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-indigo-500 font-extrabold flex items-center justify-center shrink-0">1</span>
            <div>
              <p className="font-bold">Upload PDF / TXT</p>
              <p className="text-indigo-200 text-[11px]">Or enter details manually</p>
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-indigo-500 font-extrabold flex items-center justify-center shrink-0">2</span>
            <div>
              <p className="font-bold">Pick Role or Paste JD</p>
              <p className="text-indigo-200 text-[11px]">Tailors skills &amp; 3 projects</p>
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-emerald-500 font-extrabold flex items-center justify-center shrink-0">3</span>
            <div>
              <p className="font-bold">Download Both PDFs</p>
              <p className="text-indigo-200 text-[11px]">ATS Resume + Interview Guide</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Editor Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900">Your Resume Details</h2>
            <button
              type="button"
              onClick={handleReset}
              className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Clear
            </button>
          </div>

          {/* Upload Box */}
          <label className="block border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/40 rounded-xl p-4 text-center cursor-pointer transition">
            <input type="file" accept=".pdf,.txt" onChange={handleFileUpload} className="hidden" />
            <Upload className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
            <span className="text-xs font-bold text-indigo-950 block">
              Upload Current Resume (PDF or TXT)
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Auto-fills contact, LinkedIn/GitHub, education, internship &amp; projects.
            </span>
          </label>
          {uploadMsg && (
            <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {uploadMsg}
            </p>
          )}

          {/* 1-Click Role Presets */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-slate-600">Quick-start target role (or paste your own JD below):</p>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_PRESETS.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onClick={() => applyPreset(pr)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-[11px] font-semibold text-slate-700 border border-slate-200 transition"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Target Job Title (e.g., Graduate Engineer Trainee — EEE)" className="w-full px-3 py-2 rounded-lg bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} placeholder="Required Skills (comma-separated, e.g., PLC, SCADA, Python)" className="w-full px-3 py-2 rounded-lg bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            <textarea value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} rows={2} placeholder="Paste short Job Description here..." className="w-full px-3 py-2 rounded-lg bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            {/* Quiet subtle optional field for user's own project names */}
            <input
              value={customProjectInput}
              onChange={(e) => setCustomProjectInput(e.target.value)}
              placeholder="Own project name(s) to include? (optional, comma-separated)"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-300"
            />
          </div>

          <button
            type="button"
            onClick={handleRebuild}
            disabled={busy}
            className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Cpu className="w-4 h-4" /> {busy ? 'Tailoring Resume...' : 'Rebuild Resume with AI'}
          </button>
          {statusMsg && <p className="text-[11px] font-semibold text-indigo-700">{statusMsg}</p>}

          <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
            <p className="font-bold text-slate-700">Personal Details (preserved verbatim)</p>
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
              <span className="font-bold text-slate-700">Uploaded Projects ({projects.length})</span>
              <button
                type="button"
                onClick={() => setProjects([...projects, { title: '', tech: '', desc: '' }])}
                className="text-indigo-600 font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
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

        {/* Right Live Preview, ATS Breakdown & Project Guide */}
        <div className="lg:col-span-7 space-y-4">
          {/* Score + Downloads + Template Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ATS Match Score</p>
                  <p className="text-xl font-extrabold text-indigo-600">
                    {aiResult?.atsScore ? (
                      <span>
                        <span className="text-sm font-semibold text-slate-400 line-through mr-1.5">
                          {aiResult.beforeScore || 56}%
                        </span>
                        {aiResult.atsScore}%
                      </span>
                    ) : (
                      'Ready'
                    )}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                    fitsOnePage ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {fitsOnePage ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {fitsOnePage ? '1-Page Fit' : 'Try Compact template'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadResumePDF}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> PDF #1 (ATS Resume)
                </button>
                <button
                  type="button"
                  onClick={downloadGuidePDF}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" /> PDF #2 (Project Guide)
                </button>
              </div>
            </div>

            {/* Matched / Missing Keyword Chips */}
            {aiResult && ((aiResult.matchedSkills || []).length > 0 || (aiResult.missingSkills || []).length > 0) && (
              <div className="pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                {(aiResult.matchedSkills || []).map((sk) => (
                  <span key={`m_${sk}`} className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ✓ {sk}
                  </span>
                ))}
                {(aiResult.missingSkills || []).map((sk) => (
                  <span key={`x_${sk}`} className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    + Added: {sk}
                  </span>
                ))}
              </div>
            )}

            {/* Template Selector + View Switcher */}
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t.id)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition ${
                      template === t.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                    }`}
                    title={t.desc}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setRightTab('resume')}
                  className={`px-3 py-1 rounded-md flex items-center gap-1 transition ${
                    rightTab === 'resume' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <FileText className="w-3 h-3" /> Resume
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('guide')}
                  className={`px-3 py-1 rounded-md flex items-center gap-1 transition ${
                    rightTab === 'guide' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <BookOpenCheck className="w-3 h-3" /> Project Guide
                </button>
              </div>
            </div>
          </div>

          {/* Preview Area */}
          {rightTab === 'resume' ? (
            <div
              className={`bg-white rounded-2xl border border-slate-200 shadow-sm text-slate-900 space-y-3.5 ${
                template === 'compact' ? 'p-5 text-[11px] font-serif' : template === 'modern' ? 'p-6 sm:p-8 font-sans' : 'p-6 sm:p-8 font-serif'
              }`}
            >
              <div className="text-center border-b border-slate-300 pb-3">
                <h2 className="text-2xl font-bold uppercase tracking-wide">{name || 'YOUR FULL NAME'}</h2>
                <p className="text-[11px] text-slate-600 mt-1">
                  {[phone, email, links].filter(Boolean).join(' | ') || 'Phone | City | Email | LinkedIn | GitHub'}
                </p>
              </div>

              <section>
                <h3
                  className={`text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5 ${
                    template === 'modern' ? 'text-indigo-700 border-indigo-600' : 'border-slate-900'
                  }`}
                >
                  Professional Summary
                </h3>
                <p className="text-xs leading-relaxed">
                  {aiResult?.summary || 'Upload your resume (or pick a quick-start role preset) and click Rebuild Resume with AI.'}
                </p>
              </section>

              {edu && (
                <section>
                  <h3
                    className={`text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5 ${
                      template === 'modern' ? 'text-indigo-700 border-indigo-600' : 'border-slate-900'
                    }`}
                  >
                    Education
                  </h3>
                  <p className="text-xs whitespace-pre-line">{edu}</p>
                </section>
              )}

              <section>
                <h3
                  className={`text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5 ${
                    template === 'modern' ? 'text-indigo-700 border-indigo-600' : 'border-slate-900'
                  }`}
                >
                  Technical &amp; Domain Skills
                </h3>
                <p className="text-xs">
                  {(aiResult?.recommendedSkillsOrder || skills.split(',').map((s) => s.trim()).filter(Boolean)).join(' • ') ||
                    'Skills will be tailored to your target job'}
                </p>
              </section>

              {internship && (
                <section>
                  <h3
                    className={`text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5 ${
                      template === 'modern' ? 'text-indigo-700 border-indigo-600' : 'border-slate-900'
                    }`}
                  >
                    Internship &amp; Experience
                  </h3>
                  <p className="text-xs whitespace-pre-line">{internship}</p>
                </section>
              )}

              <section>
                <h3
                  className={`text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5 ${
                    template === 'modern' ? 'text-indigo-700 border-indigo-600' : 'border-slate-900'
                  }`}
                >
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
                              p.badge === 'Kept from resume'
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
                    <p className="text-slate-400 italic font-sans">
                      Your 3 role-matched projects will appear here after clicking Rebuild.
                    </p>
                  )}
                </div>
              </section>

              {certs && (
                <section>
                  <h3
                    className={`text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5 ${
                      template === 'modern' ? 'text-indigo-700 border-indigo-600' : 'border-slate-900'
                    }`}
                  >
                    Certifications &amp; Achievements
                  </h3>
                  <ul className="list-disc pl-5 text-xs space-y-0.5">
                    {certs.split('\n').filter(Boolean).map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </section>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Project Build &amp; Interview Guide</h2>
                <button
                  type="button"
                  onClick={downloadGuidePDF}
                  className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Save as PDF #2
                </button>
              </div>
              {!(aiResult?.newProjectBlueprints || []).length ? (
                <p className="text-xs text-slate-500">
                  Click <strong>Rebuild Resume with AI</strong> on the left to generate step-by-step build instructions and likely interview Q&amp;A for every added project.
                </p>
              ) : (
                <div className="space-y-4">
                  {(aiResult.newProjectBlueprints || []).map((p, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">{idx + 1}. {p.title}</h3>
                        {p.difficulty && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                            {p.difficulty}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600"><strong>Tech Stack:</strong> {p.tech}</p>
                      <p className="text-slate-700"><strong>Problem Solved:</strong> {p.problem}</p>
                      <p className="text-slate-700"><strong>Architecture:</strong> {p.architecture}</p>
                      {p.results && <p className="text-slate-700"><strong>Expected Result:</strong> {p.results}</p>}
                      <div>
                        <p className="font-bold text-slate-800 mb-1">Build Steps:</p>
                        <ol className="list-decimal pl-5 space-y-0.5 text-slate-600">
                          {(p.steps || []).map((st, si) => <li key={si}>{st}</li>)}
                        </ol>
                      </div>
                      {(p.interviewQA || []).length > 0 && (
                        <div className="pt-2 border-t border-slate-200 space-y-1.5">
                          <p className="font-bold text-slate-800">Likely Interview Q&amp;A:</p>
                          {p.interviewQA.map((qa, qi) => (
                            <div key={qi} className="bg-white rounded-lg p-2.5 border border-slate-200">
                              <p className="font-bold text-slate-900">Q: {qa.q}</p>
                              <p className="text-slate-600 mt-0.5">A: {qa.a}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
