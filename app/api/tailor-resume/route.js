import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
  try {
    const body = await request.json();
    const { jobTitle, jobSkills, jobDesc, resume } = body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        mode: 'local-fallback',
        message: 'Add GEMINI_API_KEY in .env.local to enable live AI tailoring.',
        data: null,
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const prompt = `You are an expert Indian fresher ATS resume writer and technical career coach.
Target Job: ${jobTitle}
Required Skills: ${jobSkills}
Job Description: ${jobDesc}

Candidate Current Profile:
Name: ${resume.name}
Education: ${resume.edu}
Skills: ${resume.skills}
Internship: ${resume.internship}
Existing Projects: ${JSON.stringify(resume.projects || [])}

Task:
1. Keep ONLY existing projects that genuinely match the target job's domain; enhance their bullets to be crisp, quantified, and ATS-friendly (2-3 bullets each).
2. If fewer than 3 existing projects match, generate enough realistic, weekend-buildable role-specific projects so total projects = 3.
3. For each newly suggested project, include a full interview guide: problem, architecture, steps (array of 3-4 build steps), bullets (array of 3 resume bullets), and interviewQA (array of 2 {q, a} pairs).
4. Return STRICT JSON with keys:
{
  "atsScore": number (0-100),
  "summary": "3-sentence executive fresher summary tailored to the role",
  "matchedSkills": ["..."],
  "missingSkills": ["..."],
  "recommendedSkillsOrder": ["top 12 skills leading with target role skills"],
  "keptProjects": [{"title": "", "tech": "", "bullets": ["", ""]}],
  "newProjectBlueprints": [{"title": "", "tech": "", "difficulty": "", "problem": "", "architecture": "", "steps": [""], "bullets": [""], "interviewQA": [{"q": "", "a": ""}]}]
}`;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    return NextResponse.json({ mode: 'gemini-ai', data: parsed });
  } catch (err) {
    return NextResponse.json({ mode: 'error', error: err.message }, { status: 500 });
  }
}
