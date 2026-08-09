'use client';

import { useState } from 'react';
import IntakeForm from '@/components/IntakeForm';
import ReviewCard from '@/components/ReviewCard';
import { DiagnoseResult } from '@/types/diagnose';

export default function Home() {
  const [result, setResult] = useState<DiagnoseResult | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-none">Garage Intake</h1>
          <p className="text-xs text-gray-500">Service Adviser Dashboard</p>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <section className="flex-1 bg-white border-r border-gray-200 p-8 overflow-y-auto">
          <IntakeForm onResult={setResult} />
        </section>

        <section className="flex-1 bg-gray-50 p-8 overflow-y-auto">
          {result ? (
            <ReviewCard result={result} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 text-gray-400">
              <svg className="w-16 h-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <div>
                <p className="font-medium text-gray-500">No intake analysed yet</p>
                <p className="text-sm">Submit a fault description on the left to see the review draft here.</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
