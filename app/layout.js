import './globals.css';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import FeedbackWidget from './components/FeedbackWidget';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://campusvala.vercel.app').trim();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CampusVala — Free ATS Dual-PDF Resume Studio for Indian Freshers',
    template: '%s | CampusVala',
  },
  description:
    'Upload your resume, match it to any target job, and download two free PDFs: a recruiter-ready ATS Resume + a Project Build & Interview Guide. Plus 300 official company career portals by branch.',
  keywords: [
    'ATS resume builder for freshers India',
    'free engineering resume builder',
    'B.Tech fresher resume PDF',
    'EEE resume builder',
    'company career portals India',
    'CampusVala',
  ],
  openGraph: {
    title: 'CampusVala — Free ATS Resume Studio & 300 Company Portals',
    description:
      'Upload your resume, tailor Skills & 3 strong Projects to any JD, and download 2 free PDFs—for all Indian college branches.',
    siteName: 'CampusVala',
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    images: [
      {
        url: `${siteUrl}/opengraph-image.png`,
        secureUrl: `${siteUrl}/opengraph-image.png`,
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'CampusVala — Free ATS Resume Studio & 300 Company Portals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CampusVala — Free ATS Resume Studio & 300 Company Portals',
    description:
      'Upload your resume, tailor Skills & 3 strong Projects to any JD, and download 2 free PDFs—for all Indian college branches.',
    images: [`${siteUrl}/opengraph-image.png`],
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
              <div className="relative w-10 h-10 md:w-11 md:h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-base md:text-lg shadow-sm">
                CV
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-lg md:text-xl tracking-tight block">
                  Campus<span className="text-indigo-600">Vala</span>
                </span>
                <span className="text-[11px] text-slate-500 hidden sm:block">
                  Dual-PDF ATS Resume Studio &amp; 300+ Company Portals
                </span>
              </div>
            </Link>

            <Navbar />
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white pt-6 pb-20 sm:pb-6 text-center text-xs text-slate-500">
          <p>CampusVala — Built for Indian College Freshers (B.Tech, BE, BCA, MCA, B.Sc, B.Com, BBA &amp; Graduates)</p>
        </footer>
        <FeedbackWidget />
        <Analytics />
      </body>
    </html>
  );
}
