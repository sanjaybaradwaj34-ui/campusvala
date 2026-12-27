import './globals.css';
import Link from 'next/link';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://campusvala.vercel.app').trim();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CampusVala — Indian Fresher Jobs & AI Dual-PDF Resume Studio',
    template: '%s | CampusVala',
  },
  description:
    'Verified fresher jobs across Software, EEE/ECE/Mechanical Core Engineering, Data, Sales, Support & Internships in India—with direct application links and an ATS Dual-PDF Resume Builder.',
  keywords: [
    'Indian fresher jobs',
    'B.Tech fresher openings',
    'EEE fresher jobs India',
    'off campus drives 2026',
    'ATS resume builder for freshers',
    'software engineer fresher jobs Hyderabad Bengaluru',
  ],
  openGraph: {
    title: 'CampusVala — Indian Fresher Jobs & Dual-PDF Resume Studio',
    description:
      'Match live India fresher jobs to your branch and CGPA, apply directly, and generate an ATS resume + Project Interview Guide PDF.',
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
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                CV
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-base tracking-tight block">
                  Campus<span className="text-indigo-600">Vala</span>
                </span>
                <span className="text-[11px] text-slate-500 hidden sm:block">
                  Indian Fresher Jobs & Dual-PDF Resume Studio
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-1 sm:gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <Link href="/" className="px-3 sm:px-4 py-1.5 rounded-lg hover:bg-white transition">
                Job Explorer
              </Link>
              <Link href="/resume-studio" className="px-3 sm:px-4 py-1.5 rounded-lg hover:bg-white transition">
                Resume Studio
              </Link>
              <Link href="/guides" className="px-3 sm:px-4 py-1.5 rounded-lg hover:bg-white transition">
                Career Guides
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>CampusVala — Built for Indian College Freshers (B.Tech, BE, BCA, MCA, B.Sc & Graduates)</p>
        </footer>
      </body>
    </html>
  );
}
