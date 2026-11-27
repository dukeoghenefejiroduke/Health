import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { runWasteCapacitySimulation } from '../data/syntheticDataset';
import type {
  DatasetMetadata,
  FilterState,
  QuarterlyCapacityRecord,
  SimulationInputs,
  WorkforceAnnualRecord,
} from '../types/healthData';
import { SyntheticFooter } from './SyntheticFooter';

interface Step3SimulatorViewProps {
  metadata: DatasetMetadata;
  filters: FilterState;
  filteredQuarterly: QuarterlyCapacityRecord[];
  filteredWorkforce: WorkforceAnnualRecord[];
}

const PRESETS: { label: string; inputs: SimulationInputs; description: string }[] = [
  {
    label: 'Baseline (No Action)',
    inputs: { alosReductionPct: 0, readmissionReductionPct: 0, vacancyReductionPct: 0 },
    description: 'Current filtered baseline with zero operational change.',
  },
  {
    label: 'Discharge Flow Focus',
    inputs: { alosReductionPct: 10, readmissionReductionPct: 15, vacancyReductionPct: 5 },
    description: 'Step-down bed coordination + 30-day post-discharge follow-up.',
  },
  {
    label: 'Workforce Stabilization',
    inputs: { alosReductionPct: 5, readmissionReductionPct: 8, vacancyReductionPct: 25 },
    description: 'Retention & rota relief reducing unfilled clinical shifts.',
  },
  {
    label: 'Combined SDG 12 Target',
    inputs: { alosReductionPct: 14, readmissionReductionPct: 22, vacancyReductionPct: 28 },
    description: 'Integrated discharge, readmission prevention & staffing plan.',
  },
];

export function Step3SimulatorView({
  metadata,
  filters,
  filteredQuarterly,
  filteredWorkforce,
}: Step3SimulatorViewProps) {
  const [inputs, setInputs] = useState<SimulationInputs>({
    alosReductionPct: 10,
    readmissionReductionPct: 16,
    vacancyReductionPct: 20,
  });

  const sim = useMemo(
    () => runWasteCapacitySimulation(filteredQuarterly, filteredWorkforce, inputs),
    [filteredQuarterly, filteredWorkforce, inputs]
  );

  const comparisonData = useMemo(
    () => [
      {
        metric: 'ICU Occupancy (%)',
        Baseline: sim.baselineIcuPct,
        Simulated: sim.projectedIcuPct,
      },
      {
        metric: '30d Readmission (%)',
        Baseline: sim.baselineReadmissionPct,
        Simulated: sim.projectedReadmissionPct,
      },
      {
        metric: 'Elective Wait (wks)',
        Baseline: sim.baselineElectiveWaitWeeks,
        Simulated: sim.projectedElectiveWaitWeeks,
      },
      {
        metric: 'Vacancy Rate (%)',
        Baseline: sim.baselineVacancyPct,
        Simulated: sim.projectedVacancyPct,
      },
    ],
    [sim]
  );

  if (filteredQuarterly.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
        <p className="text-sm text-slate-600">
          No records match the current filter slice. Reset filters above to run the simulator.
        </p>
        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-xs font-medium text-teal-800">
              Step 3 · Core Problem Solution · Active Slice:{' '}
              {filters.country === 'ALL' ? 'All Matching Regions' : filters.country} (
              {filters.phase === 'ALL' ? '2018–2024' : filters.phase})
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              What-If Capacity &amp; Clinical Waste Reduction Simulator
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Test how cutting avoidable Length of Stay, 30-day Readmissions, and Clinical Vacancies
              frees inpatient bed capacity and reduces single-use supply waste—paired with explicit
              causality caveats.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setInputs({ alosReductionPct: 0, readmissionReductionPct: 0, vacancyReductionPct: 0 })
            }
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Sliders</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-200">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setInputs(preset.inputs)}
              className="text-left p-3 rounded-md border border-slate-200 hover:border-teal-600 hover:bg-teal-50/40 transition-colors"
            >
              <div className="text-xs font-semibold text-slate-900">{preset.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{preset.description}</div>
            </button>
          ))}
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>

      {/* Sliders + Modeled Outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Intervention Levers</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust percentage reductions relative to the selected region baseline.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="slider-alos" className="font-medium text-slate-800">
                  Length of Stay (ALOS) Reduction
                </label>
                <span className="font-mono tabular-nums font-semibold text-teal-800">
                  -{inputs.alosReductionPct}% ({sim.baselineAlosDays}d → {sim.projectedAlosDays}d)
                </span>
              </div>
              <input
                id="slider-alos"
                type="range"
                min={0}
                max={25}
                step={1}
                value={inputs.alosReductionPct}
                onChange={(e) =>
                  setInputs({ ...inputs, alosReductionPct: Number(e.target.value) })
                }
                className="w-full accent-teal-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                <span>0%</span>
                <span>12%</span>
                <span>25%</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="slider-readm" className="font-medium text-slate-800">
                  30-Day Readmission Reduction
                </label>
                <span className="font-mono tabular-nums font-semibold text-teal-800">
                  -{inputs.readmissionReductionPct}% ({sim.baselineReadmissionPct}% →{' '}
                  {sim.projectedReadmissionPct}%)
                </span>
              </div>
              <input
                id="slider-readm"
                type="range"
                min={0}
                max={35}
                step={1}
                value={inputs.readmissionReductionPct}
                onChange={(e) =>
                  setInputs({ ...inputs, readmissionReductionPct: Number(e.target.value) })
                }
                className="w-full accent-teal-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                <span>0%</span>
                <span>18%</span>
                <span>35%</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="slider-vac" className="font-medium text-slate-800">
                  Workforce Vacancy Reduction
                </label>
                <span className="font-mono tabular-nums font-semibold text-teal-800">
                  -{inputs.vacancyReductionPct}% ({sim.baselineVacancyPct}% →{' '}
                  {sim.projectedVacancyPct}%)
                </span>
              </div>
              <input
                id="slider-vac"
                type="range"
                min={0}
                max={40}
                step={1}
                value={inputs.vacancyReductionPct}
                onChange={(e) =>
                  setInputs({ ...inputs, vacancyReductionPct: Number(e.target.value) })
                }
                className="w-full accent-teal-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                <span>0%</span>
                <span>20%</span>
                <span>40%</span>
              </div>
            </div>
          </div>

          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Modeled / Estimated Operational &amp; SDG 12 Outputs
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Scenario estimates derived from synthetic baseline averages. Not a causal clinical
            guarantee.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="text-xs text-slate-500">Bed-Days Freed / 10k Adm.</div>
              <div className="text-xl font-bold text-teal-800 font-mono tabular-nums mt-0.5">
                {sim.bedDaysFreedPer10kAdmissions.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">Modeled inpatient capacity</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Avoided Readmissions / 10k</div>
              <div className="text-xl font-bold text-teal-800 font-mono tabular-nums mt-0.5">
                {sim.avoidedReadmissionsPer10kAdmissions.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">Preventable clinical rework</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Estimated ICU Relief</div>
              <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                {sim.baselineIcuPct}% → {sim.projectedIcuPct}%
              </div>
              <div className="text-[11px] text-slate-500">Modeled occupancy shift</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Elective Wait Recovery</div>
              <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                {sim.baselineElectiveWaitWeeks}w → {sim.projectedElectiveWaitWeeks}w
              </div>
              <div className="text-[11px] text-slate-500">Estimated queue reduction</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Waste Savings / 100k Pop.</div>
              <div className="text-xl font-bold text-teal-800 font-mono tabular-nums mt-0.5">
                ${sim.estimatedWasteSavingsUsdPer100kPop.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">
                ~{sim.estimatedSpendEfficiencyGainPct}% modeled spend efficiency
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Single-Use Supply Cut</div>
              <div className="text-xl font-bold text-teal-800 font-mono tabular-nums mt-0.5">
                -{sim.estimatedSingleUseSupplyReductionPct}%
              </div>
              <div className="text-[11px] text-slate-500">SDG 12 material intensity</div>
            </div>
          </div>

          <div className="h-56 w-full mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="metric" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Baseline" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Simulated" fill="#0f766e" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>
      </div>

      {/* Explicit Analytical Caveats & Non-Causality Disclosures */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Explicit Modeling Caveats: What This Dataset Cannot Prove Alone
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Honest decision support requires separating modeled sensitivity arithmetic from causal
          clinical proof.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 leading-relaxed">
          <div>
            <div className="font-semibold text-slate-900 mb-1">
              1. No Patient Case-Mix or Acuity Adjustment
            </div>
            <p>
              Regional quarterly averages do not control for age structure, emergency acuity, or
              multimorbidity. Lowering ALOS prematurely without community step-down beds can raise
              30-day readmissions rather than reduce waste.
            </p>
          </div>
          <div>
            <div className="font-semibold text-slate-900 mb-1">
              2. Correlation vs. Causality in Workforce Data
            </div>
            <p>
              Workforce vacancy and burnout surveys are captured annually in Q4, while capacity
              metrics are quarterly. Co-movement shows structural strain, not an isolated causal
              multiplier for hiring one additional nurse or clinician.
            </p>
          </div>
          <div>
            <div className="font-semibold text-slate-900 mb-1">
              3. Fixed Overhead &amp; Induced Demand Limits
            </div>
            <p>
              Freed bed-days convert into cash savings only if procurement volumes and agency shifts
              flex downward; otherwise freed capacity is absorbed by clearing deferred elective
              backlogs (a capacity gain, not an immediate budget surplus).
            </p>
          </div>
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>
    </div>
  );
}
