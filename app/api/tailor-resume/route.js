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
2. Keep the resume strictly 1-PAGE friendly:
   - "summary": 2 crisp sentences (max 45 words, mention only 4-5 core skills, NEVER dump a long list of skills).
   - "recommendedSkillsOrder": 10 to 14 clean, individual skill names (NO dashes, NO bullets, NO long sentences).
   - Total projects (keptProjects + newProjectBlueprints) MUST BE EXACTLY 3 (never 4 or more).
   - Every project MUST have 2 to 3 concise, high-impact ATS bullets (max 22 words per bullet) and a short tech stack of 3-4 comma-separated skills.
3. If Optional User-Requested Project Names are provided, ALWAYS include them first in "newProjectBlueprints" with proper Title Case (e.g. "DC-DC Buck-Boost Converter"), realistic domain-specific technical bullets (NO fake % metrics unless provided), plus problem, architecture, 3 build steps, expected result, and 2 interview Q&A pairs for each.
4. Keep ONLY existing projects that genuinely match the target job's domain in "keptProjects" (at most 3 minus the count of user-requested projects); rewrite/tighten their bullets to 2-3 clean bullets each.
5. Fill any remaining slots (so keptProjects + newProjectBlueprints = EXACTLY 3) with strong, realistic, role-specific projects in "newProjectBlueprints".
6. Estimate "beforeScore" (0-100) and "atsScore" (0-100 after tailoring).
7. Return STRICT JSON with keys:
{
  "beforeScore": number,
  "atsScore": number,
  "summary": "2-sentence concise fresher summary",
  "matchedSkills": ["..."],
  "missingSkills": ["..."],
  "recommendedSkillsOrder": ["Skill 1", "Skill 2"],
  "keptProjects": [{"title": "", "tech": "Skill1, Skill2, Skill3", "bullets": ["", ""]}],
  "newProjectBlueprints": [{"title": "", "tech": "Skill1, Skill2, Skill3", "difficulty": "", "problem": "", "architecture": "", "steps": [""], "results": "", "bullets": ["", ""], "interviewQA": [{"q": "", "a": ""}]}]
}`;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    return NextResponse.json({ mode: 'gemini-ai', data: parsed });
  } catch (err) {
    return NextResponse.json({ mode: 'error', error: err.message }, { status: 500 });
  }
}
