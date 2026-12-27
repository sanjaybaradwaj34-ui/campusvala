import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
  try {
    const body = await request.json();
    const { jobTitle, jobSkills, jobDesc, resume } = body;
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return NextResponse.json({
        mode: 'local-fallback',
        message: 'Add GEMINI_API_KEY in Vercel Environment Variables to enable live AI tailoring.',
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
Certifications: ${resume.certs || ''}
Existing Projects: ${JSON.stringify(resume.projects || [])}

Strict Rules:
1. DO NOT invent or modify the candidate's name, contact info, LinkedIn/GitHub links, education, internship, or certifications. Only tailor SKILLS and PROJECTS.
2. Keep ONLY existing projects that genuinely match the target job's domain; polish their bullets to be crisp, quantified, and ATS-friendly (2-3 bullets each). Replace irrelevant projects.
3. Ensure total projects (keptProjects + newProjectBlueprints) = AT LEAST 3 strong, realistic, weekend-buildable role-specific projects.
4. For every project in newProjectBlueprints, include a full interview guide: problem, architecture, steps (array of 3-4 build steps), results (expected measurable outcome), bullets (array of 3 resume bullets), and interviewQA (array of 2-3 {q, a} pairs).
5. Return STRICT JSON with keys:
{
  "atsScore": number (0-100),
  "summary": "3-sentence executive fresher summary tailored to the role",
  "matchedSkills": ["..."],
  "missingSkills": ["..."],
  "recommendedSkillsOrder": ["top 12 skills leading with target role skills"],
  "keptProjects": [{"title": "", "tech": "", "bullets": ["", ""]}],
  "newProjectBlueprints": [{"title": "", "tech": "", "difficulty": "", "problem": "", "architecture": "", "steps": [""], "results": "", "bullets": [""], "interviewQA": [{"q": "", "a": ""}]}]
}`;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    return NextResponse.json({ mode: 'gemini-ai', data: parsed });
  } catch (err) {
    return NextResponse.json({ mode: 'error', error: err.message }, { status: 500 });
  }
}
