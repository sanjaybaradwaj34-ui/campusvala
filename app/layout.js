import './globals.css';
import Link from 'next/link';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://campusvala.vercel.app').trim();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CampusVala — Indian Fresher Jobs, Company Portals & AI Resume Studio',
    template: '%s | CampusVala',
  },
  description:
    'Verified fresher jobs across Software, EEE/ECE/Mechanical/Civil Core Engineering, Data, Sales, Support & Banking in India—plus a branch-wise Company Career Portals directory and Dual-PDF ATS Resume Studio.',
  keywords: [
    'Indian fresher jobs',
    'B.Tech fresher openings',
    'EEE fresher jobs India',
    'company career portals India',
    'off campus drives 2026',
    'ATS resume builder for freshers',
  ],
  openGraph: {
    title: 'CampusVala — Indian Fresher Jobs & Dual-PDF Resume Studio',
    description:
      'Match live India fresher jobs from known companies to your branch, browse official career portals by stream, and generate an ATS Resume + Project Interview Guide PDF.',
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
                  Indian Fresher Jobs & Dual-PDF Resume Studio
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-2 sm:gap-2.5 text-sm font-bold w-full sm:w-auto justify-between sm:justify-end">
              <Link
                href="/"
                className="flex-1 sm:flex-none text-center px-4 sm:px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-800 border border-slate-200 hover:border-indigo-600 transition shadow-sm"
              >
                Job Explorer
              </Link>
              <Link
                href="/resume-studio"
                className="flex-1 sm:flex-none text-center px-4 sm:px-5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 border border-indigo-200 hover:border-indigo-600 transition shadow-sm"
              >
                Resume Studio
              </Link>
              <Link
                href="/guides"
                className="flex-1 sm:flex-none text-center px-4 sm:px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white border border-slate-900 hover:border-indigo-600 transition shadow-sm"
              >
                Career Guides
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>CampusVala — Built for Indian College Freshers (B.Tech, BE, BCA, MCA, B.Sc, B.Com, BBA & Graduates)</p>
        </footer>
      </body>
    </html>
  );
}
