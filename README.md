# CampusVala — Indian Fresher Jobs & AI Dual-PDF Resume Studio

A complete, deployable **Next.js 14 (App Router)** web app built for Indian college freshers with:
- **Live India Fresher Job Aggregator (`/api/jobs`)**: Pulls real individual direct-apply job links via **Adzuna India API** or **JSearch RapidAPI** (filtering out Senior/Director roles automatically), with a built-in zero-key fallback to live Greenhouse India ATS boards.
- **Gemini AI Dual-PDF Resume Studio (`/resume-studio` + `/api/tailor-resume`)**: Tailors resumes to any JD, replaces irrelevant projects with role-fit blueprints, and exports **PDF #1 (ATS Resume)** + **PDF #2 (Project Build & Interview Prep Guide)**.
- **Google SEO Ready**: Built-in `app/sitemap.js`, `app/robots.js`, OpenGraph metadata, and server-rendered `/guides` pages.

---

## Step 1: Get Your 2 Free API Keys (₹0)
1. **Job API (Pick one):**
   - **Adzuna India (Free):** https://developer.adzuna.com/ -> Copy `ADZUNA_APP_ID` and `ADZUNA_APP_KEY`.
   - *(Optional)* **JSearch on RapidAPI (Free tier):** Copy `RAPIDAPI_JSEARCH_KEY`.
2. **Gemini API (Free):**
   - https://aistudio.google.com/app/apikey -> Create & copy `GEMINI_API_KEY`.

---

## Step 2: Run Locally (Optional)
```bash
npm install
cp .env.example .env.local
# Paste your API keys into .env.local
npm run dev
```
Open http://localhost:3000.

---

## Step 3: Deploy Free on Vercel (3 Minutes)
1. Create a free repository on **GitHub** and upload all files from this folder.
2. Go to **https://vercel.com**, sign in with GitHub, and click **Add New Project -> Import** your repository.
3. Open **Environment Variables** and add:
   - `ADZUNA_APP_ID`
   - `ADZUNA_APP_KEY`
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your live `https://...vercel.app` or custom `.in` domain)
4. Click **Deploy**!

---

## Step 4: Get Indexed on Google (Free)
1. Open **Google Search Console** (https://search.google.com/search-console).
2. Add your live Vercel URL (or custom domain) and verify ownership.
3. Go to **Sitemaps** -> submit `sitemap.xml` -> click **Submit**.
