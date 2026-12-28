export default function sitemap() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://campusvala.vercel.app').trim();
  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/guides`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/jobs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/resume-studio`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  ];
}
