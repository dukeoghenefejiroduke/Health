import { useState, type ChangeEvent } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { DatasetMetadata, EdaOverridePayload } from '../types/healthData';

interface EdaOverrideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  metadata: DatasetMetadata;
  onApplyOverride: (payload: EdaOverridePayload) => Promise<void>;
  onResetOverride: () => Promise<void>;
}

const SAMPLE_GRACE_EDA_JSON: EdaOverridePayload = {
  source_label: "Grace's EDA Output (CSV Summary Sync v1)",
  updated_at: '2026-11-27T14:55:00Z',
  notes:
    'Replace country_overrides or provide exact quarterly_capacity / workforce_annual / disease_burden rows exported from Grace CSV EDA.',
  country_overrides: [
    {
      country: 'United Kingdom',
      icu_occupancy_delta: 1.8,
      ed_4hr_delta: -2.4,
      elective_wait_delta: 2.1,
      avg_length_of_stay_delta: 0.4,
      readmission_30d_delta: 0.7,
      vacancy_rate_delta: 1.2,
      burnout_index_delta: 4.5,
    },
    {
      country: 'Germany',
      elective_wait_delta: 1.1,
      avg_length_of_stay_delta: 0.2,
      vacancy_rate_delta: 0.8,
    },
    {
      country: 'Sweden',
      elective_wait_delta: 1.3,
      vacancy_rate_delta: 0.6,
    },
  ],
};

export function EdaOverrideDrawer({
  isOpen,
  onClose,
  metadata,
  onApplyOverride,
  onResetOverride,
}: EdaOverrideDrawerProps) {
  const [jsonInput, setJsonInput] = useState<string>(() =>
    JSON.stringify(SAMPLE_GRACE_EDA_JSON, null, 2)
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setJsonInput(reader.result);
        setErrorMsg(null);
        setStatusMsg(`Loaded file "${file.name}". Review and click Apply EDA Override.`);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Unable to read the selected JSON file.');
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([JSON.stringify(SAMPLE_GRACE_EDA_JSON, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grace_eda_override_template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApply = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonInput);
    } catch {
      setErrorMsg('Invalid JSON syntax. Please check commas, quotes, and brackets.');
      return;
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setErrorMsg('Root JSON value must be an object matching the EDA override schema.');
      return;
    }

    const obj = parsed as Partial<EdaOverridePayload>;
    if (!obj.source_label || typeof obj.source_label !== 'string') {
      setErrorMsg('Missing required field "source_label" (string).');
      return;
    }

    if (
      !Array.isArray(obj.country_overrides) &&
      !Array.isArray(obj.quarterly_capacity) &&
      !Array.isArray(obj.workforce_annual) &&
      !Array.isArray(obj.disease_burden)
    ) {
      setErrorMsg(
        'Provide at least one data array: country_overrides, quarterly_capacity, workforce_annual, or disease_burden.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onApplyOverride(obj as EdaOverridePayload);
      setStatusMsg(`Applied override: ${obj.source_label}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to apply override.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onResetOverride();
      setStatusMsg('Restored placeholder synthetic baseline dataset.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset dataset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eda-drawer-title"
    >
      <div className="w-full max-w-xl bg-white h-full border-l border-slate-200 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="eda-drawer-title" className="text-lg font-semibold text-slate-900">
              Data Sync & Grace&apos;s EDA Override
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Drop in verified CSV-to-JSON outputs matching DATA_DICTIONARY.md to replace placeholder figures.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Data Sync drawer"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700">Active Dataset Source</span>
              <span
                className={`font-mono font-medium ${
                  metadata.is_override_active ? 'text-teal-700' : 'text-amber-700'
                }`}
              >
                {metadata.is_override_active ? 'Override Active' : 'Placeholder Baseline'}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-900">{metadata.source_label}</p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              {metadata.countries_count} countries · {metadata.regions_count} regions ·{' '}
              {metadata.quarters_count} quarters · {metadata.workforce_surveys_count} Q4 surveys
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 h-10 px-4 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload JSON File</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-2 h-10 px-4 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Schema Template</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setJsonInput(JSON.stringify(SAMPLE_GRACE_EDA_JSON, null, 2));
                setErrorMsg(null);
                setStatusMsg('Loaded sample Grace EDA override template into editor.');
              }}
              className="inline-flex items-center h-10 px-3 text-xs font-medium text-teal-700 hover:text-teal-800 underline underline-offset-2"
            >
              Load Sample Override
            </button>
          </div>

          <div>
            <label
              htmlFor="eda-json-textarea"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              EDA Override JSON Payload (supports country_overrides, quarterly_capacity, workforce_annual, disease_burden)
            </label>
            <textarea
              id="eda-json-textarea"
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={14}
              spellCheck={false}
              className="w-full p-3 text-xs font-mono bg-slate-950 text-slate-100 rounded-lg border border-slate-300 leading-relaxed focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              className="p-3 rounded-md border border-teal-200 bg-teal-50 text-xs text-teal-900"
            >
              {statusMsg}
            </div>
          )}

          <div className="border-t border-slate-200 pt-4 text-xs text-slate-600 space-y-1.5">
            <p className="font-medium text-slate-800">Supported DATA_DICTIONARY.md Fields</p>
            <p className="font-mono text-[11px] text-slate-600 leading-relaxed">
              icu_occupancy_pct · ed_4hr_pct · elective_wait_weeks · avg_length_of_stay_days ·
              readmission_30d_pct · health_spend_per_capita_usd · vacancy_rate_pct · burnout_index ·
              cvd_prevalence_pct · diabetes_prevalence_pct · cancer_incidence_per_100k
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={isSubmitting || !metadata.is_override_active}
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset to Baseline
          </button>

          <button
            type="button"
            onClick={handleApply}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center h-10 px-5 text-xs font-semibold rounded-md bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Applying...' : 'Apply EDA Override'}
          </button>
        </div>
      </div>
    </div>
  );
}
