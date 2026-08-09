'use client';

import { useEffect, useState } from 'react';
import { DiagnoseResult } from '@/types/diagnose';

const URGENCY_STYLES: Record<DiagnoseResult['urgency_level'], string> = {
  Low: 'bg-green-100 text-green-800 border-green-300',
  Medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  High: 'bg-orange-100 text-orange-800 border-orange-300',
  Critical: 'bg-red-100 text-red-800 border-red-300',
};

interface ReviewCardProps {
  result: DiagnoseResult;
}

export default function ReviewCard({ result }: ReviewCardProps) {
  const [draft, setDraft] = useState<DiagnoseResult>(result);
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    setDraft(result);
  }, [result]);

  const handleApprove = () => {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 4000);
  };

  const set = <K extends keyof DiagnoseResult>(key: K, value: DiagnoseResult[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="flex flex-col gap-6 h-full relative">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-1">Review Draft</h2>
        <p className="text-sm text-gray-500">Review and edit the parsed intake before sending to the workshop.</p>
      </div>

      <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">

        {/* Urgency Badge */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-600 w-40 shrink-0">Urgency Level</label>
          <select
            value={draft.urgency_level}
            onChange={(e) => set('urgency_level', e.target.value as DiagnoseResult['urgency_level'])}
            className={`px-3 py-1 text-sm font-semibold rounded-full border cursor-pointer focus:outline-none ${URGENCY_STYLES[draft.urgency_level]}`}
          >
            {(['Low', 'Medium', 'High', 'Critical'] as const).map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>
        </div>

        {/* Drivable badge */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-600 w-40 shrink-0">Drivable?</label>
          <button
            onClick={() => set('is_drivable', !draft.is_drivable)}
            className={`px-3 py-1 text-sm font-semibold rounded-full border transition ${
              draft.is_drivable
                ? 'bg-green-100 text-green-800 border-green-300'
                : 'bg-red-100 text-red-800 border-red-300'
            }`}
          >
            {draft.is_drivable ? '✓ Safe to Drive' : '✗ Do Not Drive'}
          </button>
        </div>

        <Field label="Primary Issue">
          <textarea
            rows={3}
            value={draft.primary_issue}
            onChange={(e) => set('primary_issue', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 bg-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </Field>

        <Field label="Category">
          <input
            value={draft.category}
            onChange={(e) => set('category', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </Field>

        <Field label="Recommended Specialist">
          <input
            value={draft.recommended_specialist}
            onChange={(e) => set('recommended_specialist', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </Field>

        <Field label="Customer Timeline">
          <input
            value={draft.customer_timeline}
            onChange={(e) => set('customer_timeline', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </Field>

        <Field label="Estimated Hours">
          <input
            type="number"
            min={1}
            value={draft.estimated_hours}
            onChange={(e) => set('estimated_hours', parseInt(e.target.value, 10) || 1)}
            className="w-32 p-2 border border-gray-300 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </Field>
      </div>

      <button
        onClick={handleApprove}
        className="w-full py-3 px-6 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
      >
        Approve &amp; Send to Workshop
      </button>

      {/* Toast */}
      {toastVisible && (
        <div className="absolute bottom-16 left-0 right-0 mx-auto w-fit px-5 py-3 bg-green-700 text-white text-sm font-medium rounded-xl shadow-lg animate-fade-in">
          ✓ Intake approved and sent to the workshop queue!
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-600">{label}</label>
      {children}
    </div>
  );
}
