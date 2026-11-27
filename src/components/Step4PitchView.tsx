import { ArrowRight } from 'lucide-react';
import type { DatasetMetadata } from '../types/healthData';
import { SyntheticFooter } from './SyntheticFooter';

interface Step4PitchViewProps {
  metadata: DatasetMetadata;
  onNavigateStep: (step: 'step0' | 'step1' | 'step2' | 'step3') => void;
}

const DEMO_WALKTHROUGH = [
  {
    step: '01. Establish Scope & Live Data Honesty (Step 0)',
    target: 'step0' as const,
    time: '0:45',
    action:
      'Show 32 countries, 212 health regions, 4 pandemic phases (2018–2024), and the Data Sync / Grace EDA Override drawer so judges see verified CSV outputs swap in via /api/dataset/override.',
  },
  {
    step: '02. Triage Shock & Backlog Disparities (Step 1)',
    target: 'step1' as const,
    time: '1:00',
    action:
      'Walk through Pre- vs. Acute ICU surges, ED 4-hour lowest quarter drop, 2019 vs. 2021 elective shift counts, Sweden/Norway/Denmark/Finland/Germany post-2021 waits, and UK vs. EU spending & waits.',
  },
  {
    step: '03. Connect Workforce & Chronic Load (Step 2)',
    target: 'step2' as const,
    time: '1:00',
    action:
      'Open a Critical Strain region in the triage table and link burnout peak year, 212-region vacancy-vs-burnout spread, and UK post-2022 burnout to prolonged ALOS and 30-day readmissions.',
  },
  {
    step: '04. Simulate SDG 12 Waste Relief with Caveats (Step 3)',
    target: 'step3' as const,
    time: '1:15',
    action:
      'Run the "Combined SDG 12 Target" preset to quantify bed-days freed and supply waste saved—then explicitly read the non-causality caveats aloud.',
  },
];

const WORKFLOW_COMPARISON = [
  {
    dimension: 'Reporting Cadence',
    before: 'Static annual PDFs and siloed country-level spreadsheets.',
    after: '28-quarter regional time-series linked to annual Q4 workforce surveys.',
  },
  {
    dimension: 'Problem Framing',
    before: 'Treats ICU saturation, staffing, and supply waste as separate budgets.',
    after: 'Connects ALOS, 30-day readmissions, and vacancies as unified SDG 12 waste drivers.',
  },
  {
    dimension: 'Decision Support',
    before: 'Backward-looking tables with no ability to test operational trade-offs.',
    after: 'Live What-If Simulator projecting bed-days freed alongside explicit caveats.',
  },
  {
    dimension: 'Data Integrity',
    before: 'Risk of presenting modeled or synthetic hackathon data as hospital truth.',
    after: 'Persistent synthetic disclosure on every visual plus Grace EDA JSON override.',
  },
];

const TEAM_ROLES = [
  {
    role: 'Data Analytics (Grace & Analytics Lead)',
    focus: '5-CSV Exploratory Data Analysis & Edge-Case Verification',
    deliverables: [
      'Run EDA across the 5 competition CSVs and verify data dictionary edge cases (e.g., no urban/rural rate gradient or quarterly seasonality by design).',
      'Confirm UK vs. EU, Nordic + Germany post-2021, and WHO disease/cancer cuts.',
      'Push exact JSON aggregates through POST /api/dataset/override before recording.',
    ],
  },
  {
    role: 'Full-Stack Web Developer',
    focus: 'Interactive Planner Architecture & Simulator Engine',
    deliverables: [
      'Build responsive React + Express planner opening straight into the live workspace.',
      'Implement multi-dimensional filters, 212-region triage, and Recharts challenge cuts.',
      'Maintain public GitHub repository with clean deployment README.md.',
    ],
  },
  {
    role: 'Project Specialist (Vector-G & Pitch Lead)',
    focus: 'SDG 12 Framing, External Sources & Submission Package',
    deliverables: [
      'Pair simulated scenario findings with verified external sources (WHO, OECD, UN SDG 12 waste reports) in the pitch and written report.',
      'Author explicit causal caveats (crude vs. age-adjusted cancer incidence, case-mix, fixed overhead).',
      'Finalize single PDF deck (<=12 slides, Team Name + members on Slide 1) and <=10 MB demo video before LMS lock.',
    ],
  },
];

export function Step4PitchView({ metadata, onNavigateStep }: Step4PitchViewProps) {
  return (
    <div className="space-y-6">
      {/* 1. Problem & Sharp Audience Question */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div>
          <div className="text-xs font-medium text-teal-800">
            Step 4 · Pitch &amp; Evidence Blueprint · 10Alytics Global Data Hackathon 2026
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            Boardroom Storyline, External Evidence Pairing &amp; Submission Readiness
          </h2>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-md p-5">
          <div className="text-xs font-semibold text-slate-500">
            Opening Question for the Audience &amp; Regional Health Board
          </div>
          <p className="text-base sm:text-lg font-semibold text-slate-900 mt-1.5 leading-snug">
            &ldquo;If regional health spending rose after 2020, why are elective surgery waits and
            ICU occupancy still stuck above pre-pandemic baselines—and how much of that bottleneck
            is avoidable bed-day and supply waste?&rdquo;
          </p>
        </div>

        {/* 2. Real-World Evidence vs Simulated Data Distinction */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="border border-slate-200 rounded-md p-4">
            <div className="text-xs font-semibold text-slate-900">
              Real-World External Sources (Vector-G Citation Pairing)
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              <li>
                Pair every simulated trend with published WHO Global Health Observatory, OECD Health
                Statistics, and UN SDG 12 healthcare waste benchmarks in the final pitch &amp; PDF.
              </li>
              <li>
                Use external OECD/WHO age-standardized cancer and workforce reports to contextualize
                crude recorded incidence gradients in the synthetic dataset.
              </li>
            </ul>
          </div>

          <div className="border border-slate-200 rounded-md p-4">
            <div className="text-xs font-semibold text-teal-800">
              Simulated Scenario Dataset &amp; Design Caveats
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              <li>
                All figures in this app reflect the 10Alytics synthetic scenario (32 countries, 212
                regions, 2018 Q1–2024 Q4)—explicitly disclosed as non-real-world performance.
              </li>
              <li>
                Grace&apos;s 5-CSV EDA checks design edge cases (such as no urban/rural rate
                gradient or quarterly seasonality by design) prior to syncing via{' '}
                <code className="font-mono text-[11px]">/api/dataset/override</code>.
              </li>
            </ul>
          </div>
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>

      {/* 3. Cost of Problem & 4. Plain-English Solution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Cost of the Problem (Why Waiting Costs More Than Money)
          </h3>
          <div className="divide-y divide-slate-100 mt-3 text-xs text-slate-600">
            <div className="py-2.5">
              <span className="font-semibold text-slate-900">Operational Capacity Cost:</span>{' '}
              Prolonged length of stay blocks acute and step-down beds, forcing emergency
              departments to miss 4-hour targets and cancelling planned surgeries.
            </div>
            <div className="py-2.5">
              <span className="font-semibold text-slate-900">SDG 12 Material &amp; Supply Waste:</span>{' '}
              Preventable 30-day readmissions consume duplicate diagnostic tests, pharmacy packs,
              and single-use clinical consumables.
            </div>
            <div className="py-2.5">
              <span className="font-semibold text-slate-900">Workforce Attrition Loop:</span>{' '}
              High burnout and unfilled vacancies slow patient discharge coordination, feeding back
              into longer stays and higher agency staffing spend.
            </div>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Plain-English Solution (Zero Jargon)
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed mt-3">
            Instead of reading separate quarterly capacity spreadsheets and annual staff burnout
            reports, a Regional Health Authority planner opens one workspace that shows which
            regions are overloaded, whether staff shortages or chronic illness are driving the
            delays, and how many hospital bed-days can be freed by improving discharge speed and
            preventing return visits. Every estimate clearly states what the data can and cannot
            prove.
          </p>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>
      </div>

      {/* 5. Prototype Demo Walkthrough Order */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Live Prototype Demo Walkthrough (4 Minutes)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Click any step below to jump straight to that screen during the live pitch.
        </p>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
          {DEMO_WALKTHROUGH.map((item) => (
            <div
              key={item.step}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <span>{item.step}</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    · {item.time}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.action}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateStep(item.target)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-md border border-slate-200 text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <span>Open View</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>

      {/* 6. Before vs. After Workflow Comparison */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          Before vs. After Regional Planning Workflow
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Workflow Dimension</th>
                <th className="py-2.5 pr-4">Before (Static Reporting)</th>
                <th className="py-2.5">After (HealthTrack SDG 12 Planner)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {WORKFLOW_COMPARISON.map((row) => (
                <tr key={row.dimension}>
                  <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                    {row.dimension}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{row.before}</td>
                  <td className="py-3 text-teal-900 font-medium">{row.after}</td>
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

      {/* 7. Team Role Mapping & Submission Guardrails */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          Team Role Mapping &amp; Hackathon Submission Checklist
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEAM_ROLES.map((member) => (
            <div key={member.role} className="border border-slate-200 rounded-md p-4 space-y-2">
              <div className="text-sm font-semibold text-slate-900">{member.role}</div>
              <div className="text-xs font-medium text-teal-800">{member.focus}</div>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 pt-1">
                {member.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>
    </div>
  );
}
