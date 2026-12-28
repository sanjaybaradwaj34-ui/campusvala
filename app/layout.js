import './globals.css';
import Link from 'next/link';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://campusvala.vercel.app').trim();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CampusVala — Free ATS Dual-PDF Resume Studio for Indian Freshers',
    template: '%s | CampusVala',
  },
  description:
    'Upload your resume, match it to any target job, and download two free PDFs: a recruiter-ready ATS Resume + a Project Build & Interview Guide. Plus 72 official company career portals by branch.',
  keywords: [
    'ATS resume builder for freshers India',
    'free engineering resume builder',
    'B.Tech fresher resume PDF',
    'EEE resume builder',
    'company career portals India',
    'CampusVala',
  ],
  openGraph: {
    title: 'CampusVala — Free ATS Dual-PDF Resume Studio for Indian Freshers',
    description:
      'Upload your resume, tailor Skills & 3 strong Projects to any JD, and download an ATS Resume PDF + Project Interview Guide PDF—free for all branches.',
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-slate-50 text-slate-900`}>
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm">
                CV
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-lg tracking-tight block">
                  Campus<span className="text-indigo-600">Vala</span>
                </span>
                <span className="text-[11px] text-slate-500 hidden sm:block">
                  Dual-PDF ATS Resume Studio &amp; Company Portals
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-2 sm:gap-2.5 text-sm font-bold w-full sm:w-auto justify-between sm:justify-end">
              <Link
                href="/"
                className="flex-1 sm:flex-none text-center px-4 sm:px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-600 transition shadow-sm"
              >
                Resume Studio
              </Link>
              <Link
                href="/guides"
                className="flex-1 sm:flex-none text-center px-4 sm:px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white border border-slate-900 hover:border-indigo-600 transition shadow-sm"
              >
                Company Portals
              </Link>
              <Link
                href="/jobs"
                className="flex-1 sm:flex-none text-center px-4 sm:px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-800 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 transition shadow-sm"
              >
                Job Explorer
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>CampusVala — Built for Indian College Freshers (B.Tech, BE, BCA, MCA, B.Sc, B.Com, BBA &amp; Graduates)</p>
        </footer>
      </body>
    </html>
  );
}
