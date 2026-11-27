import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowRight, Search } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { avg, classifyStrain } from '../data/syntheticDataset';
import type {
  DatasetMetadata,
  DiseaseBurdenRecord,
  QuarterlyCapacityRecord,
  RegionDefinition,
  StrainStatus,
  WorkforceAnnualRecord,
} from '../types/healthData';
import { SyntheticFooter } from './SyntheticFooter';

interface Step2PlannerViewProps {
  metadata: DatasetMetadata;
  matchingRegions: RegionDefinition[];
  filteredQuarterly: QuarterlyCapacityRecord[];
  filteredWorkforce: WorkforceAnnualRecord[];
  filteredDisease: DiseaseBurdenRecord[];
  allWorkforce: WorkforceAnnualRecord[];
  onInspectCountryInSimulator: (country: string) => void;
  onGoToSimulator: () => void;
}

type SortKey =
  | 'icu_occupancy_pct'
  | 'ed_4hr_pct'
  | 'elective_wait_weeks'
  | 'avg_length_of_stay_days'
  | 'readmission_30d_pct'
  | 'vacancy_rate_pct'
  | 'burnout_index';

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

interface TriageRow {
  region_id: string;
  region_name: string;
  country: string;
  who_region: string;
  income_group: string;
  icu_occupancy_pct: number;
  ed_4hr_pct: number;
  elective_wait_weeks: number;
  avg_length_of_stay_days: number;
  readmission_30d_pct: number;
  health_spend_per_capita_usd: number;
  vacancy_rate_pct: number;
  burnout_index: number;
  status: StrainStatus;
}

export function Step2PlannerView({
  metadata,
  matchingRegions,
  filteredQuarterly,
  filteredWorkforce,
  filteredDisease,
  allWorkforce,
  onInspectCountryInSimulator,
  onGoToSimulator,
}: Step2PlannerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StrainStatus | 'ALL'>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('icu_occupancy_pct');
  const [sortDesc, setSortDesc] = useState(true);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [pageLimit, setPageLimit] = useState(15);
  const [scatterScope, setScatterScope] = useState<'regions' | 'region_years'>('regions');

  const triageRows = useMemo<TriageRow[]>(() => {
    const qMap = new Map<string, QuarterlyCapacityRecord[]>();
    for (const r of filteredQuarterly) {
      const list = qMap.get(r.region_id) ?? [];
      list.push(r);
      qMap.set(r.region_id, list);
    }

    const wMap = new Map<string, WorkforceAnnualRecord[]>();
    for (const w of filteredWorkforce) {
      const list = wMap.get(w.region_id) ?? [];
      list.push(w);
      wMap.set(w.region_id, list);
    }

    const rows: TriageRow[] = [];
    for (const reg of matchingRegions) {
      const qRows = qMap.get(reg.region_id) ?? [];
      if (qRows.length === 0) continue;
      const wRows = wMap.get(reg.region_id) ?? [];

      const icu = round1(avg(qRows.map((x) => x.icu_occupancy_pct)));
      const ed4 = round1(avg(qRows.map((x) => x.ed_4hr_pct)));
      const wait = round1(avg(qRows.map((x) => x.elective_wait_weeks)));
      const alos = round2(avg(qRows.map((x) => x.avg_length_of_stay_days)));
      const readm = round1(avg(qRows.map((x) => x.readmission_30d_pct)));
      const spend = Math.round(avg(qRows.map((x) => x.health_spend_per_capita_usd)));
      const vac = wRows.length ? round1(avg(wRows.map((x) => x.vacancy_rate_pct))) : 7.5;
      const burn = wRows.length ? round1(avg(wRows.map((x) => x.burnout_index))) : 52.0;

      rows.push({
        region_id: reg.region_id,
        region_name: reg.region_name,
        country: reg.country,
        who_region: reg.who_region,
        income_group: reg.income_group,
        icu_occupancy_pct: icu,
        ed_4hr_pct: ed4,
        elective_wait_weeks: wait,
        avg_length_of_stay_days: alos,
        readmission_30d_pct: readm,
        health_spend_per_capita_usd: spend,
        vacancy_rate_pct: vac,
        burnout_index: burn,
        status: classifyStrain(icu, ed4, wait),
      });
    }
    return rows;
  }, [matchingRegions, filteredQuarterly, filteredWorkforce]);

  const filteredAndSortedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return triageRows
      .filter((row) => {
        if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
        if (!q) return true;
        return (
          row.region_name.toLowerCase().includes(q) ||
          row.country.toLowerCase().includes(q) ||
          row.region_id.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = a[sortKey] - b[sortKey];
        return sortDesc ? -diff : diff;
      });
  }, [triageRows, searchQuery, statusFilter, sortKey, sortDesc]);

  const statusCounts = useMemo(() => {
    let critical = 0;
    let watch = 0;
    let nominal = 0;
    for (const r of triageRows) {
      if (r.status === 'Critical Strain') critical++;
      else if (r.status === 'Elevated Watch') watch++;
      else nominal++;
    }
    return { critical, watch, nominal };
  }, [triageRows]);

  const selectedRegion = useMemo(() => {
    if (selectedRegionId) {
      return triageRows.find((r) => r.region_id === selectedRegionId) ?? triageRows[0] ?? null;
    }
    return filteredAndSortedRows[0] ?? null;
  }, [selectedRegionId, triageRows, filteredAndSortedRows]);

  // Annual Q4 workforce series (2018-2024) + Burnout Peak Year
  const { workforceSeries, peakBurnout } = useMemo(() => {
    const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024];
    let peakYr = '—';
    let peakScore = 0;
    const series = years
      .map((yr) => {
        const wRows = filteredWorkforce.filter((w) => w.year === yr);
        const qRows = filteredQuarterly.filter((q) => q.year === yr);
        if (wRows.length === 0) return null;
        const burn = round1(avg(wRows.map((w) => w.burnout_index)));
        if (burn > peakScore) {
          peakScore = burn;
          peakYr = `${yr} Q4`;
        }
        return {
          year: `${yr} Q4`,
          vacancy_rate_pct: round1(avg(wRows.map((w) => w.vacancy_rate_pct))),
          burnout_index: burn,
          readmission_30d_pct: qRows.length
            ? round1(avg(qRows.map((q) => q.readmission_30d_pct)))
            : 0,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      workforceSeries: series,
      peakBurnout: { year: peakYr, score: peakScore },
    };
  }, [filteredWorkforce, filteredQuarterly]);

  // Vacancy vs. Burnout across all 212 regions & survey years
  const vacancyVsBurnoutPoints = useMemo(() => {
    if (scatterScope === 'regions') {
      return triageRows.map((r) => ({
        label: r.region_name,
        vacancy: r.vacancy_rate_pct,
        burnout: r.burnout_index,
        spend: r.health_spend_per_capita_usd,
      }));
    }
    return filteredWorkforce.map((w) => ({
      label: `${w.region_name} (${w.year} Q4)`,
      vacancy: w.vacancy_rate_pct,
      burnout: w.burnout_index,
      spend: 100,
    }));
  }, [scatterScope, triageRows, filteredWorkforce]);

  // UK vs. EU Vacancies (2018–2024 Q4) & UK vs. Other High-Income Post-2022 Burnout
  const { ukVsEuVacancySeries, ukVsHighIncomeBurnout } = useMemo(() => {
    const euSet = new Set([
      'Germany',
      'France',
      'Italy',
      'Spain',
      'Netherlands',
      'Sweden',
      'Denmark',
      'Finland',
      'Poland',
    ]);
    const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024];

    const vacSeries = years.map((yr) => {
      const ukRows = allWorkforce.filter((w) => w.country === 'United Kingdom' && w.year === yr);
      const euRows = allWorkforce.filter((w) => euSet.has(w.country) && w.year === yr);
      return {
        year: `${yr} Q4`,
        uk_vacancy: round1(avg(ukRows.map((w) => w.vacancy_rate_pct))),
        eu_vacancy: round1(avg(euRows.map((w) => w.vacancy_rate_pct))),
      };
    });

    const post2022Years = [2022, 2023, 2024];
    const burnSeries = post2022Years.map((yr) => {
      const ukRows = allWorkforce.filter((w) => w.country === 'United Kingdom' && w.year === yr);
      const otherHiRows = allWorkforce.filter(
        (w) =>
          w.income_group === 'High Income' &&
          w.country !== 'United Kingdom' &&
          w.year === yr
      );
      return {
        year: `${yr} Q4`,
        uk_burnout: round1(avg(ukRows.map((w) => w.burnout_index))),
        other_high_income_burnout: round1(avg(otherHiRows.map((w) => w.burnout_index))),
      };
    });

    return {
      ukVsEuVacancySeries: vacSeries,
      ukVsHighIncomeBurnout: burnSeries,
    };
  }, [allWorkforce]);

  // Selected region disease context
  const selectedRegionDisease = useMemo(() => {
    if (!selectedRegion) return null;
    const rows = filteredDisease.filter(
      (d) =>
        d.who_region === selectedRegion.who_region &&
        d.income_group === selectedRegion.income_group &&
        d.year === 2024
    );
    return rows[0] ?? null;
  }, [selectedRegion, filteredDisease]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc(!sortDesc);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* 3-Step User Flow Header for Regional Health Authority Board */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-teal-800">
              Step 2 · Regional Health Authority Board &amp; Operations Lead Workflow
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              Three-Stage Capacity Triage, Workforce Diagnostics &amp; Waste Intervention
            </h2>
          </div>
          <button
            type="button"
            onClick={onGoToSimulator}
            className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold rounded-md bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Proceed to Step 3: Simulator</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
          <div>
            <div className="text-xs font-mono font-semibold text-teal-800">Stage 1 · Triage</div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Rank all {triageRows.length} matching health system regions by ICU occupancy, ED
              4-hour compliance, and elective waiting time to isolate shock bottlenecks.
            </p>
          </div>
          <div>
            <div className="text-xs font-mono font-semibold text-teal-800">
              Stage 2 · Inspect Workforce &amp; Spend
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Pinpoint the burnout peak year ({peakBurnout.year} at {peakBurnout.score}/100), inspect
              vacancy vs. burnout across all 212 regions, and benchmark UK vs. EU and high-income
              peers.
            </p>
          </div>
          <div>
            <div className="text-xs font-mono font-semibold text-teal-800">
              Stage 3 · Simulate Action
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Send any strained country or regional slice into the What-If Simulator to test
              discharge &amp; staffing gains before reallocating budgets.
            </p>
          </div>
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>

      {/* Stage 1: Regional Triage Table + Selected Region Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Stage 1: Regional Capacity Strain Triage ({filteredAndSortedRows.length} regions)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                Critical Strain: {statusCounts.critical} · Elevated Watch: {statusCounts.watch} ·
                Nominal: {statusCounts.nominal}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search region or country..."
                  aria-label="Search region or country"
                  className="h-9 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white"
                />
              </div>

              <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-md">
                {(['ALL', 'Critical Strain', 'Elevated Watch', 'Nominal'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                      statusFilter === st
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st.replace(' Strain', '').replace(' Watch', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500">
                  <th className="py-2.5 pr-3">Region / Country</th>
                  <th className="py-2.5 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('icu_occupancy_pct')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>ICU %</span>
                      <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('ed_4hr_pct')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>ED 4hr</span>
                      <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('elective_wait_weeks')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>Wait (w)</span>
                      <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('avg_length_of_stay_days')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>ALOS (d)</span>
                      <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('readmission_30d_pct')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>Readm %</span>
                      <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('vacancy_rate_pct')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>Vac %</span>
                      <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-2.5 pl-2 text-right">Triage State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAndSortedRows.slice(0, pageLimit).map((row) => {
                  const isActive = selectedRegion?.region_id === row.region_id;
                  const stateClass =
                    row.status === 'Critical Strain'
                      ? 'text-red-700 font-semibold'
                      : row.status === 'Elevated Watch'
                      ? 'text-amber-700 font-semibold'
                      : 'text-emerald-700 font-medium';
                  return (
                    <tr
                      key={row.region_id}
                      onClick={() => setSelectedRegionId(row.region_id)}
                      className={`cursor-pointer transition-colors h-10 ${
                        isActive ? 'bg-teal-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 pr-3">
                        <div className="font-medium text-slate-900 whitespace-nowrap">
                          {row.region_name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {row.country} · {row.who_region}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-900">
                        {row.icu_occupancy_pct}%
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-900">
                        {row.ed_4hr_pct}%
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-900">
                        {row.elective_wait_weeks}w
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-900">
                        {row.avg_length_of_stay_days}d
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-900">
                        {row.readmission_30d_pct}%
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-900">
                        {row.vacancy_rate_pct}%
                      </td>
                      <td className={`py-2 pl-2 text-right whitespace-nowrap ${stateClass}`}>
                        {row.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredAndSortedRows.length > pageLimit && (
            <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
              <span className="font-mono tabular-nums">
                Showing {pageLimit} of {filteredAndSortedRows.length} matching regions
              </span>
              <button
                type="button"
                onClick={() => setPageLimit((p) => p + 25)}
                className="font-medium text-teal-700 hover:text-teal-800 underline underline-offset-2"
              >
                Load 25 more regions
              </button>
            </div>
          )}

          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        {/* Selected Region Diagnostic Profile */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between min-w-0">
          {selectedRegion ? (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-teal-800">
                  Stage 2 · Selected Region Inspector
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedRegion.region_name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedRegion.country} · {selectedRegion.who_region} ·{' '}
                  {selectedRegion.income_group}
                </p>
              </div>

              <div className="divide-y divide-slate-100 border-t border-b border-slate-200 text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600">Triage Classification</span>
                  <span className="font-semibold text-slate-900">{selectedRegion.status}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600">Health Spend / Capita</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    ${selectedRegion.health_spend_per_capita_usd.toLocaleString()} USD
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600">Workforce Vacancy (Q4)</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {selectedRegion.vacancy_rate_pct}%
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600">Burnout Index (0–100)</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {selectedRegion.burnout_index}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600">Avg Length of Stay</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {selectedRegion.avg_length_of_stay_days} days
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600">30-Day Readmission</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {selectedRegion.readmission_30d_pct}%
                  </span>
                </div>
              </div>

              {selectedRegionDisease && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">
                    Regional Disease Context (2024)
                  </div>
                  <div className="text-xs text-slate-600 space-y-1 font-mono tabular-nums">
                    <div className="flex justify-between">
                      <span>CVD Prevalence:</span>
                      <span className="text-slate-900">{selectedRegionDisease.cvd_prevalence_pct}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Diabetes Prevalence:</span>
                      <span className="text-slate-900">
                        {selectedRegionDisease.diabetes_prevalence_pct}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cancer Recorded / 100k:</span>
                      <span className="text-slate-900">
                        {selectedRegionDisease.cancer_incidence_per_100k}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onInspectCountryInSimulator(selectedRegion.country)}
                className="w-full h-10 px-4 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                Simulate {selectedRegion.country} in Step 3
              </button>
            </div>
          ) : (
            <div className="text-xs text-slate-500">Select a region from the triage table.</div>
          )}

          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </aside>
      </div>

      {/* Stage 2 Workforce Row 1: Burnout Peak Year & Vacancy vs Burnout across 212 Regions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            Annual Q4 Workforce Surveys (2018–2024) &amp; Burnout Peak Year
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4 font-mono tabular-nums">
            Peak Burnout Survey: {peakBurnout.year} ({peakBurnout.score} / 100) · Co-moves with
            vacancy &amp; 30-day readmissions
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={workforceSeries} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis yAxisId="pct" domain={[0, 22]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <YAxis yAxisId="idx" orientation="right" domain={[20, 90]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  yAxisId="pct"
                  dataKey="vacancy_rate_pct"
                  name="Vacancy Rate (%)"
                  fill="#0f766e"
                  radius={[3, 3, 0, 0]}
                />
                <Line
                  yAxisId="pct"
                  type="monotone"
                  dataKey="readmission_30d_pct"
                  name="30-Day Readmission (%)"
                  stroke="#d97706"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="idx"
                  type="monotone"
                  dataKey="burnout_index"
                  name="Burnout Index (0–100)"
                  stroke="#dc2626"
                  strokeWidth={2}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Vacancy vs. Burnout Across All Matching Regions ({vacancyVsBurnoutPoints.length} pts)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspects the relationship between unfilled clinical roles (%) and burnout across all
                212 health regions &amp; Q4 survey years.
              </p>
            </div>
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-md self-start shrink-0">
              <button
                type="button"
                onClick={() => setScatterScope('regions')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  scatterScope === 'regions' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                212 Regions
              </button>
              <button
                type="button"
                onClick={() => setScatterScope('region_years')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  scatterScope === 'region_years' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                All Survey-Years
              </button>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="vacancy"
                  name="Vacancy Rate"
                  unit="%"
                  domain={[2, 24]}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  type="number"
                  dataKey="burnout"
                  name="Burnout Index"
                  domain={[25, 90]}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <ZAxis type="number" dataKey="spend" range={[35, 110]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }}
                />
                <Scatter
                  name="Health Regions"
                  data={vacancyVsBurnoutPoints}
                  fill="#0f766e"
                  fillOpacity={0.65}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>
      </div>

      {/* Stage 2 Workforce Row 2: UK vs EU Vacancies & UK vs Other High-Income Post-2022 Burnout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            UK vs. EU Clinical Vacancy Rate (2018–2024 Q4 Surveys)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Year-by-year comparison of unfilled positions (%) between UK health regions and EU
            comparator systems.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ukVsEuVacancySeries} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[3, 16]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="uk_vacancy" name="UK Vacancy (%)" stroke="#dc2626" strokeWidth={2} />
                <Line type="monotone" dataKey="eu_vacancy" name="EU Peers Vacancy (%)" stroke="#0f766e" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            UK vs. Other High-Income Countries: Post-2022 Burnout (2022–2024 Q4)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Tracks persistent post-2022 workforce burnout (0–100 index) in the UK relative to all
            other high-income countries in the cohort.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ukVsHighIncomeBurnout} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[35, 80]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="uk_burnout" name="UK Burnout Index" fill="#dc2626" radius={[3, 3, 0, 0]} />
                <Bar
                  dataKey="other_high_income_burnout"
                  name="Other High-Income Burnout Index"
                  fill="#0f172a"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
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
