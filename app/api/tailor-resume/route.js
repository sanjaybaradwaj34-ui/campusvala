import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
  try {
    const body = await request.json();
    const { jobTitle, jobSkills, jobDesc, resume, customProjectNames } = body;
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return NextResponse.json({
        mode: 'local-fallback',
        message: 'Using structured local builder.',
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
Optional User-Requested Project Names to Include: ${JSON.stringify(customProjectNames || [])}

Strict Rules:
1. DO NOT invent or alter the candidate's name, contact info, LinkedIn/GitHub links, education, internship, or certifications. Only tailor SKILLS and PROJECTS.
2. If Optional User-Requested Project Names are provided, include them in "newProjectBlueprints" (replacing weak/irrelevant existing projects) and write realistic, ATS-friendly tech stack, 2-3 resume bullets (NO fake % metrics unless provided), plus problem, architecture, 3 build steps, expected result, and 2 interview Q&A pairs for each.
3. Keep ONLY existing projects that genuinely match the target job's domain in "keptProjects"; polish their bullets cleanly (2-3 bullets each).
4. Ensure total projects (keptProjects + newProjectBlueprints) = AT LEAST 3 strong, realistic, role-specific projects.
5. Estimate "beforeScore" (0-100 based on candidate's current skills/projects vs target JD) and "atsScore" (0-100 after tailoring).
6. Return STRICT JSON with keys:
{
  "beforeScore": number,
  "atsScore": number,
  "summary": "3-sentence executive fresher summary tailored to the role",
  "matchedSkills": ["..."],
  "missingSkills": ["..."],
  "recommendedSkillsOrder": ["top 12-14 skills leading with target role skills"],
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
