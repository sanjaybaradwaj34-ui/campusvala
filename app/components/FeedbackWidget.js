'use client';

import { useState, useEffect } from 'react';
import { MessageSquareHeart, X, ExternalLink } from 'lucide-react';

const TALLY_FORM_ID = 'yXxq8X';
const TALLY_URL = `https://tally.so/r/${TALLY_FORM_ID}`;
const TALLY_EMBED_URL = `https://tally.so/embed/${TALLY_FORM_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`;

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      {/* Noticeable floating Feedback button on every page */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open student feedback form"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg ring-2 ring-white hover:scale-[1.03] active:scale-[0.98] transition"
      >
        <MessageSquareHeart className="w-4 h-4 shrink-0" />
        <span>Feedback</span>
      </button>

      {/* Embedded Tally.so Feedback Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 flex flex-col max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  CampusVala Feedback
                </h2>
                <p className="text-[11px] text-slate-500">
                  Takes 20 seconds • Helps improve CampusVala for all branches
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={TALLY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open form in a new tab"
                  className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close feedback form"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <iframe
                src={TALLY_EMBED_URL}
                title="CampusVala Feedback Form"
                className="w-full min-h-[400px] border-0"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
