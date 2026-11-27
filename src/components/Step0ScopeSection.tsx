import { ArrowRight, Database } from 'lucide-react';
import { PANDEMIC_PHASES } from '../data/syntheticDataset';
import type { DatasetMetadata, PandemicPhase } from '../types/healthData';
import { SyntheticFooter } from './SyntheticFooter';

interface Step0ScopeSectionProps {
  metadata: DatasetMetadata;
  activePhaseFilter: PandemicPhase | 'ALL';
  onSelectPhase: (phase: PandemicPhase | 'ALL') => void;
  onOpenOverrideDrawer: () => void;
  onNavigateStep: (step: 'step1' | 'step2' | 'step3' | 'step4') => void;
}

const SCHEMA_FIELDS = [
  { field: 'icu_occupancy_pct', cadence: 'Quarterly', role: 'Critical bed saturation (%)' },
  { field: 'ed_4hr_pct', cadence: 'Quarterly', role: 'Emergency 4-hour flow compliance (%)' },
  { field: 'elective_wait_weeks', cadence: 'Quarterly', role: 'Median wait for planned procedures (weeks)' },
  { field: 'avg_length_of_stay_days', cadence: 'Quarterly', role: 'Inpatient bed-day consumption driver (days)' },
  { field: 'readmission_30d_pct', cadence: 'Quarterly', role: 'Avoidable clinical rework & return rate (%)' },
  { field: 'health_spend_per_capita_usd', cadence: 'Quarterly', role: 'Per-resident health expenditure (USD)' },
  { field: 'vacancy_rate_pct', cadence: 'Annual Q4', role: 'Unfilled clinical positions (%)' },
  { field: 'burnout_index', cadence: 'Annual Q4', role: 'Workforce strain composite (0–100)' },
  { field: 'cvd / diabetes / cancer', cadence: 'Annual', role: 'WHO regional & income disease burden' },
];

export function Step0ScopeSection({
  metadata,
  activePhaseFilter,
  onSelectPhase,
  onOpenOverrideDrawer,
  onNavigateStep,
}: Step0ScopeSectionProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="text-xs font-medium text-teal-800 flex flex-wrap items-center gap-2">
              <span>Step 0 · Hackathon & Track Setup</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>10Alytics Global Data Hackathon 2026</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>Track 1: Health Track</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              SDG 12 Regional Health Capacity &amp; Clinical Waste Planner
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Built for Regional Health Authority Boards and Operations &amp; Procurement Leads.
              Connects hospital capacity bottlenecks, pandemic recovery delays, workforce attrition,
              and avoidable inpatient bed-day &amp; supply consumption across 32 countries and 212
              health system regions (2018 Q1–2024 Q4).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenOverrideDrawer}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Data Sync / Grace&apos;s EDA Override</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateStep('step1')}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold rounded-md border border-teal-700 text-teal-800 bg-teal-50 hover:bg-teal-100 transition-colors whitespace-nowrap"
            >
              <span>Start Step 1: Problem Triage</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">Geographic Coverage</div>
            <div className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              32 Countries
            </div>
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              212 health system regions
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Quarterly Series</div>
            <div className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              28 Quarters
            </div>
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              2018 Q1–2024 Q4 (5,936 rows)
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Workforce Surveys</div>
            <div className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              7 Annual Q4
            </div>
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              2018–2024 (1,484 surveys)
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">SDG 12 Alignment</div>
            <div className="text-xl font-semibold text-teal-800 mt-0.5">
              Responsible Care
            </div>
            <div className="text-xs text-slate-600">
              Cut excess bed-days &amp; rework
            </div>
          </div>
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Four Pandemic &amp; Recovery Phases (Interactive Phase Filter)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any phase below to isolate its metrics across all charts and tables.
              </p>
            </div>
            {activePhaseFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => onSelectPhase('ALL')}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 underline underline-offset-2 whitespace-nowrap"
              >
                Show All Phases
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md overflow-hidden">
            {PANDEMIC_PHASES.map((item, idx) => {
              const isSelected = activePhaseFilter === item.phase;
              return (
                <button
                  key={item.phase}
                  type="button"
                  onClick={() =>
                    onSelectPhase(isSelected ? 'ALL' : item.phase)
                  }
                  className={`w-full text-left px-4 py-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-teal-50 text-slate-900'
                      : 'bg-white hover:bg-slate-50 text-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{item.phase}</span>
                      {isSelected && (
                        <span className="text-xs font-medium text-teal-800">
                          · Active Filter
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{item.summary}</p>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-700 whitespace-nowrap shrink-0 sm:text-right">
                    <div>{item.range}</div>
                    <div className="text-slate-500">{item.quarters} quarters</div>
                  </div>
                </button>
              );
            })}
          </div>

          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="text-base font-semibold text-slate-900">
            DATA_DICTIONARY.md Schema Mapping
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Placeholder values follow the competition schema and update live when Grace&apos;s CSV
            summary JSON is synced.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500">
                  <th className="py-2 pr-3">Metric Field</th>
                  <th className="py-2 pr-3">Cadence</th>
                  <th className="py-2">Operational Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {SCHEMA_FIELDS.map((row) => (
                  <tr key={row.field} className="hover:bg-slate-50">
                    <td className="py-2 pr-3 font-mono text-[11px] text-slate-900 whitespace-nowrap">
                      {row.field}
                    </td>
                    <td className="py-2 pr-3 text-slate-600 whitespace-nowrap">{row.cadence}</td>
                    <td className="py-2 text-slate-600">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>
      </div>
    </div>
  );
}
