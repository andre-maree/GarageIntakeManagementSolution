'use client';

import { useState } from 'react';
import { DiagnoseResult } from '@/types/diagnose';

const DEFAULT_DESCRIPTION =
  'My car does not seem to be working 100%. There is a strange noise coming from the engine and there seems to be water leaking from the engine. The noise is almost like a belt that screaks. I can still drive with it, but I need my car in 2 weeks time to travel far, so I urgently want to have this issue fixed before then.';

interface IntakeFormProps {
  onResult: (result: DiagnoseResult) => void;
}

export default function IntakeForm({ onResult }: IntakeFormProps) {
  const [description, setDescription] = useState(DEFAULT_DESCRIPTION);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerDescription: description }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Server error: ${response.status}`);
      }

      const data: DiagnoseResult = await response.json();
      onResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-1">Customer Fault Description</h2>
        <p className="text-sm text-gray-500">Paste or type the raw fault description from the customer below.</p>
      </div>

      <textarea
        className="flex-1 w-full min-h-64 p-4 border border-gray-300 rounded-xl text-sm text-gray-800 bg-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Type or paste customer description here…"
        disabled={loading}
      />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={loading || !description.trim()}
        className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-xl transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Analyzing…
          </span>
        ) : (
          'Analyze Intake'
        )}
      </button>
    </div>
  );
}
