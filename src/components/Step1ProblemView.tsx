import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  avg,
  classifyStrain,
  COUNTRIES_32,
  INCOME_GROUPS,
  QUARTERS_28,
  WHO_REGION_LABELS,
} from '../data/syntheticDataset';
import type {
  DatasetMetadata,
  DiseaseBurdenRecord,
  FilterState,
  QuarterlyCapacityRecord,
  WhoRegion,
  WorkforceAnnualRecord,
} from '../types/healthData';
import { SyntheticFooter } from './SyntheticFooter';

interface Step1ProblemViewProps {
  metadata: DatasetMetadata;
  filters: FilterState;
  filteredQuarterly: QuarterlyCapacityRecord[];
  filteredWorkforce: WorkforceAnnualRecord[];
  filteredDisease: DiseaseBurdenRecord[];
  allQuarterly: QuarterlyCapacityRecord[];
  onGoToPlanner: () => void;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function Step1ProblemView({
  metadata,
  filters,
  filteredQuarterly,
  filteredWorkforce,
  filteredDisease,
  allQuarterly,
  onGoToPlanner,
}: Step1ProblemViewProps) {
  const [trajectoryMetric, setTrajectoryMetric] = useState<'capacity' | 'ed_drop' | 'waste'>('capacity');
  const [ukEuMetric, setUkEuMetric] = useState<'elective' | 'spend' | 'ed4hr'>('elective');
  const [icuCountryScope, setIcuCountryScope] = useState<'top12' | 'all_europe'>('top12');

  const kpis = useMemo(() => {
    const icu = round1(avg(filteredQuarterly.map((r) => r.icu_occupancy_pct)));
    const ed4hr = round1(avg(filteredQuarterly.map((r) => r.ed_4hr_pct)));
    const elective = round1(avg(filteredQuarterly.map((r) => r.elective_wait_weeks)));
    const alos = round2(avg(filteredQuarterly.map((r) => r.avg_length_of_stay_days)));
    const readm = round1(avg(filteredQuarterly.map((r) => r.readmission_30d_pct)));
    const spend = Math.round(avg(filteredQuarterly.map((r) => r.health_spend_per_capita_usd)));
    const vacancy = round1(avg(filteredWorkforce.map((w) => w.vacancy_rate_pct)));
    const burnout = round1(avg(filteredWorkforce.map((w) => w.burnout_index)));

    const excessAlosDays = Math.max(0, alos - 4.9);
    const avoidableBedDaysPer10k = Math.round(
      10000 * excessAlosDays + 10000 * (Math.max(0, readm - 10.5) / 100) * alos
    );
    const strain = classifyStrain(icu, ed4hr, elective);

    return {
      icu,
      ed4hr,
      elective,
      alos,
      readm,
      spend,
      vacancy,
      burnout,
      avoidableBedDaysPer10k,
      strain,
    };
  }, [filteredQuarterly, filteredWorkforce]);

  // 1. Quarterly trajectory across 28 quarters + QoQ ED 4-hr drop & lowest quarter
  const { quarterlyTrajectory, ed4hrStats } = useMemo(() => {
    const byQuarter = new Map<string, QuarterlyCapacityRecord[]>();
    for (const q of QUARTERS_28) byQuarter.set(q.quarter, []);
    for (const rec of filteredQuarterly) {
      const arr = byQuarter.get(rec.quarter);
      if (arr) arr.push(rec);
    }

    let prevEd: number | null = null;
    let lowestQuarter = '—';
    let lowestEd = 100;
    let peakEd = 0;
    let peakQuarter = '—';
    const ed2019Vals: number[] = [];

    const series = QUARTERS_28.map((q) => {
      const rows = byQuarter.get(q.quarter) ?? [];
      if (rows.length === 0) {
        return {
          quarter: q.quarter,
          phase: q.phase,
          icu_occupancy_pct: null as number | null,
          ed_4hr_pct: null as number | null,
          ed_qoq_change: null as number | null,
          elective_wait_weeks: null as number | null,
          avg_length_of_stay_days: null as number | null,
          readmission_30d_pct: null as number | null,
        };
      }
      const edVal = round1(avg(rows.map((r) => r.ed_4hr_pct)));
      const qoq = prevEd !== null ? round1(edVal - prevEd) : 0;
      prevEd = edVal;

      if (q.year === 2019) ed2019Vals.push(edVal);
      if (edVal < lowestEd) {
        lowestEd = edVal;
        lowestQuarter = q.quarter;
      }
      if (edVal > peakEd) {
        peakEd = edVal;
        peakQuarter = q.quarter;
      }

      return {
        quarter: q.quarter,
        phase: q.phase,
        icu_occupancy_pct: round1(avg(rows.map((r) => r.icu_occupancy_pct))),
        ed_4hr_pct: edVal,
        ed_qoq_change: qoq,
        elective_wait_weeks: round1(avg(rows.map((r) => r.elective_wait_weeks))),
        avg_length_of_stay_days: round2(avg(rows.map((r) => r.avg_length_of_stay_days))),
        readmission_30d_pct: round1(avg(rows.map((r) => r.readmission_30d_pct))),
      };
    });

    const baseline2019 = ed2019Vals.length ? round1(avg(ed2019Vals)) : peakEd;
    const totalDropPts = lowestQuarter !== '—' ? round1(lowestEd - baseline2019) : 0;

    return {
      quarterlyTrajectory: series,
      ed4hrStats: {
        baseline2019,
        lowestQuarter,
        lowestEd: lowestQuarter !== '—' ? lowestEd : 0,
        peakQuarter,
        peakEd,
        totalDropPts,
      },
    };
  }, [filteredQuarterly]);

  // 2. ICU Occupancy: Pre-Pandemic vs. Acute Pandemic by Country
  const icuPreVsAcuteByCountry = useMemo(() => {
    const targetCountries =
      icuCountryScope === 'all_europe'
        ? COUNTRIES_32.filter((c) => c.who_region === 'EUR').map((c) => c.name)
        : [
            'United Kingdom',
            'Germany',
            'France',
            'Italy',
            'Spain',
            'Netherlands',
            'Sweden',
            'Norway',
            'United States',
            'Canada',
            'Brazil',
            'India',
          ];

    return targetCountries
      .map((country) => {
        const pre = allQuarterly.filter(
          (r) => r.country === country && r.phase === 'Pre-Pandemic'
        );
        const acute = allQuarterly.filter(
          (r) => r.country === country && r.phase === 'Acute Pandemic'
        );
        const prePct = round1(avg(pre.map((r) => r.icu_occupancy_pct)));
        const acutePct = round1(avg(acute.map((r) => r.icu_occupancy_pct)));
        return {
          country: country === 'United Kingdom' ? 'UK' : country === 'United States' ? 'USA' : country,
          pre_pandemic_pct: prePct,
          acute_pandemic_pct: acutePct,
          surge_pts: round1(acutePct - prePct),
        };
      })
      .sort((a, b) => b.acute_pandemic_pct - a.acute_pandemic_pct);
  }, [allQuarterly, icuCountryScope]);

  // 3. Elective Waits: 2019 vs. 2021 Overall & by Country + Shift Count Distribution
  const elective2019Vs2021 = useMemo(() => {
    const rows = COUNTRIES_32.map((c) => {
      const y19 = allQuarterly.filter((r) => r.country === c.name && r.year === 2019);
      const y21 = allQuarterly.filter((r) => r.country === c.name && r.year === 2021);
      const w19 = round1(avg(y19.map((r) => r.elective_wait_weeks)));
      const w21 = round1(avg(y21.map((r) => r.elective_wait_weeks)));
      return {
        country: c.name === 'United Kingdom' ? 'UK' : c.name === 'United States' ? 'USA' : c.name,
        fullCountry: c.name,
        wait_2019: w19,
        wait_2021: w21,
        delta_weeks: round1(w21 - w19),
      };
    }).sort((a, b) => b.delta_weeks - a.delta_weeks);

    const overall2019 = round1(avg(rows.map((r) => r.wait_2019)));
    const overall2021 = round1(avg(rows.map((r) => r.wait_2021)));

    const bands = [
      { label: '< +2.5 wks', count: rows.filter((r) => r.delta_weeks < 2.5).length },
      { label: '+2.5 to +4.0 wks', count: rows.filter((r) => r.delta_weeks >= 2.5 && r.delta_weeks < 4.0).length },
      { label: '+4.0 to +6.0 wks', count: rows.filter((r) => r.delta_weeks >= 4.0 && r.delta_weeks < 6.0).length },
      { label: '>= +6.0 wks', count: rows.filter((r) => r.delta_weeks >= 6.0).length },
    ];

    return {
      overall2019,
      overall2021,
      overallDelta: round1(overall2021 - overall2019),
      topRows: rows.slice(0, 14),
      bands,
    };
  }, [allQuarterly]);

  // 4. UK vs. EU Year-by-Year (2018–2024) for Elective Waits, Health Spend & ED 4-hr
  const { ukVsEuYearly, ukVsEuOverallSpend } = useMemo(() => {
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

    const yearly = years.map((yr) => {
      const ukRows = allQuarterly.filter((r) => r.country === 'United Kingdom' && r.year === yr);
      const euRows = allQuarterly.filter((r) => euSet.has(r.country) && r.year === yr);
      return {
        year: String(yr),
        uk_wait: round1(avg(ukRows.map((r) => r.elective_wait_weeks))),
        eu_wait: round1(avg(euRows.map((r) => r.elective_wait_weeks))),
        uk_spend: Math.round(avg(ukRows.map((r) => r.health_spend_per_capita_usd))),
        eu_spend: Math.round(avg(euRows.map((r) => r.health_spend_per_capita_usd))),
        uk_ed4: round1(avg(ukRows.map((r) => r.ed_4hr_pct))),
        eu_ed4: round1(avg(euRows.map((r) => r.ed_4hr_pct))),
      };
    });

    const ukAll = allQuarterly.filter((r) => r.country === 'United Kingdom');
    const euAll = allQuarterly.filter((r) => euSet.has(r.country));
    return {
      ukVsEuYearly: yearly,
      ukVsEuOverallSpend: {
        ukAvg: Math.round(avg(ukAll.map((r) => r.health_spend_per_capita_usd))),
        euAvg: Math.round(avg(euAll.map((r) => r.health_spend_per_capita_usd))),
      },
    };
  }, [allQuarterly]);

  // 5. Sweden / Norway / Denmark / Finland / Germany Post-2021 Quarter-by-Quarter (2021 Q4–2024 Q4)
  const nordicGermanyIndividual = useMemo(() => {
    const targetQuarters = QUARTERS_28.filter((q) => q.index >= 15); // 2021 Q4 onwards
    const getCountryQuarter = (country: string, quarter: string) => {
      const rows = allQuarterly.filter((r) => r.country === country && r.quarter === quarter);
      return round1(avg(rows.map((r) => r.elective_wait_weeks)));
    };
    return targetQuarters.map((q) => ({
      quarter: q.quarter,
      Sweden: getCountryQuarter('Sweden', q.quarter),
      Norway: getCountryQuarter('Norway', q.quarter),
      Denmark: getCountryQuarter('Denmark', q.quarter),
      Finland: getCountryQuarter('Finland', q.quarter),
      Germany: getCountryQuarter('Germany', q.quarter),
    }));
  }, [allQuarterly]);

  // 6. WHO Regional CVD & Diabetes Trends (2024)
  const whoDiseaseSummary = useMemo(() => {
    const regions: WhoRegion[] = ['EUR', 'AMR', 'WPR', 'SEAR', 'EMR', 'AFR'];
    return regions
      .map((who) => {
        const rows2024 = filteredDisease.filter((d) => d.who_region === who && d.year === 2024);
        return {
          who,
          label: WHO_REGION_LABELS[who].replace(/\s*\(.+\)/, ''),
          cvd_2024: rows2024.length ? round1(avg(rows2024.map((d) => d.cvd_prevalence_pct))) : 0,
          diabetes_2024: rows2024.length
            ? round1(avg(rows2024.map((d) => d.diabetes_prevalence_pct)))
            : 0,
        };
      })
      .filter((d) => d.cvd_2024 > 0 || d.diabetes_2024 > 0);
  }, [filteredDisease]);

  // 7. High- vs. Low-Income Cancer Incidence (2018 vs 2024)
  const incomeCancerSummary = useMemo(() => {
    return INCOME_GROUPS.map((grp) => {
      const rows2018 = filteredDisease.filter((d) => d.income_group === grp && d.year === 2018);
      const rows2024 = filteredDisease.filter((d) => d.income_group === grp && d.year === 2024);
      return {
        incomeGroup: grp.replace(' Income', ''),
        cancer_2018: rows2018.length
          ? Math.round(avg(rows2018.map((d) => d.cancer_incidence_per_100k)))
          : 0,
        cancer_2024: rows2024.length
          ? Math.round(avg(rows2024.map((d) => d.cancer_incidence_per_100k)))
          : 0,
      };
    }).filter((d) => d.cancer_2024 > 0);
  }, [filteredDisease]);

  if (filteredQuarterly.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-2">
        <h2 className="text-base font-semibold text-slate-900">
          No records match the current filter combination
        </h2>
        <p className="text-sm text-slate-600">
          Adjust Country, WHO Region, Income Group, or Pandemic Phase in the filter bar above.
        </p>
        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </div>
    );
  }

  const metricCards = [
    {
      label: 'ICU Bed Occupancy',
      value: `${kpis.icu}%`,
      note: kpis.icu >= 85 ? 'Critical Saturation (>=85%)' : kpis.icu >= 78 ? 'Elevated Strain' : 'Nominal Buffer',
      tone: kpis.icu >= 85 ? 'text-red-700' : kpis.icu >= 78 ? 'text-amber-700' : 'text-emerald-700',
    },
    {
      label: 'ED 4-Hour Compliance',
      value: `${kpis.ed4hr}%`,
      note: kpis.ed4hr < 75 ? 'Below Safe Flow (<75%)' : kpis.ed4hr < 82 ? 'Strained Throughput' : 'Nominal Flow',
      tone: kpis.ed4hr < 75 ? 'text-red-700' : kpis.ed4hr < 82 ? 'text-amber-700' : 'text-emerald-700',
    },
    {
      label: 'Elective Median Wait',
      value: `${kpis.elective} wks`,
      note: kpis.elective >= 14 ? 'Severe Backlog' : kpis.elective >= 10 ? 'Delayed Recovery' : 'Managed Queue',
      tone: kpis.elective >= 14 ? 'text-red-700' : kpis.elective >= 10 ? 'text-amber-700' : 'text-emerald-700',
    },
    {
      label: 'Avg Length of Stay',
      value: `${kpis.alos} days`,
      note: 'SDG 12 bed-day consumption driver',
      tone: kpis.alos >= 6.0 ? 'text-amber-700' : 'text-slate-700',
    },
    {
      label: '30-Day Readmission',
      value: `${kpis.readm}%`,
      note: 'Avoidable clinical rework & supply waste',
      tone: kpis.readm >= 15 ? 'text-red-700' : 'text-amber-700',
    },
    {
      label: 'Health Spend / Capita',
      value: `$${kpis.spend.toLocaleString()}`,
      note: 'Annualized USD equivalent',
      tone: 'text-slate-700',
    },
    {
      label: 'Workforce Vacancy',
      value: `${kpis.vacancy}%`,
      note: 'Annual Q4 survey average',
      tone: kpis.vacancy >= 10 ? 'text-red-700' : 'text-amber-700',
    },
    {
      label: 'Burnout Index',
      value: `${kpis.burnout} / 100`,
      note: kpis.burnout >= 60 ? 'High Attrition Risk' : 'Moderate Strain',
      tone: kpis.burnout >= 60 ? 'text-red-700' : 'text-amber-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Step 1 Narrative & Waste Cost Framing */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="max-w-3xl space-y-2">
            <div className="text-xs font-medium text-teal-800">
              Step 1 · Understand the Problem · Active Triage Status: {kpis.strain}
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Why Post-Pandemic Capacity Strain Is an SDG 12 Resource &amp; Waste Crisis
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Across 212 regions and 28 quarters, static annual PDF reports mask how prolonged
              lengths of stay and 30-day readmissions consume acute beds, surgical consumables, and
              exhausted clinical staff. In the current filtered slice, excess stay length and
              preventable returns account for an estimated{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {kpis.avoidableBedDaysPer10k.toLocaleString()}
              </span>{' '}
              avoidable inpatient bed-days per 10,000 admissions.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToPlanner}
            className="h-10 px-4 text-xs font-semibold rounded-md bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            Continue to Step 2: Authority Planner
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
          <div>
            <h3 className="text-xs font-semibold text-slate-900">
              1. Scale &amp; Cadence Blindspots
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              5,936 regional-quarter snapshots plus 1,484 Q4 workforce surveys expose acute shock
              spikes and localized post-2021 elective backlogs that national annual averages smooth
              over.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900">
              2. Financial &amp; Supply Waste Cost
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Every avoidable inpatient day and 30-day readmission multiplies single-use PPE,
              diagnostics, pharmacy kits, and agency locum spend without increasing healthy patient
              throughput.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900">
              3. Limitations of Static Reporting
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Siloed HR spreadsheets and quarterly PDF tables cannot test how discharge-flow gains or
              vacancy reductions relieve ICU occupancy before procurement budgets lock.
            </p>
          </div>
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>

      {/* 8 Key Metrics Grid */}
      <section aria-label="Core DATA_DICTIONARY metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between min-w-0"
          >
            <div>
              <div className="text-xs font-medium text-slate-500">{card.label}</div>
              <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                {card.value}
              </div>
              <div className={`text-xs font-medium mt-1 ${card.tone}`}>{card.note}</div>
            </div>
            <SyntheticFooter
              isOverrideActive={metadata.is_override_active}
              sourceLabel={metadata.source_label}
              compact
            />
          </div>
        ))}
      </section>

      {/* Chart 1: Quarterly Trajectory & ED 4-hr Quarter-by-Quarter Drop + Lowest Quarter */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Quarterly Capacity Strain &amp; ED 4-Hour Quarter-by-Quarter Drop (2018 Q1–2024 Q4)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              ED 4hr 2019 Baseline: {ed4hrStats.baseline2019}% · Lowest Quarter:{' '}
              {ed4hrStats.lowestQuarter} ({ed4hrStats.lowestEd}%) · Net Drop:{' '}
              {ed4hrStats.totalDropPts} pts ({filters.country === 'ALL' ? 'Filtered Slice' : filters.country})
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-md self-start">
            <button
              type="button"
              onClick={() => setTrajectoryMetric('capacity')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                trajectoryMetric === 'capacity'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ICU · ED 4hr · Wait
            </button>
            <button
              type="button"
              onClick={() => setTrajectoryMetric('ed_drop')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                trajectoryMetric === 'ed_drop'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ED 4hr QoQ Drop
            </button>
            <button
              type="button"
              onClick={() => setTrajectoryMetric('waste')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                trajectoryMetric === 'waste'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ALOS · 30d Readm
            </button>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {trajectoryMetric === 'capacity' ? (
              <LineChart data={quarterlyTrajectory} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} interval={3} />
                <YAxis yAxisId="pct" domain={[40, 100]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <YAxis yAxisId="wks" orientation="right" domain={[0, 26]} tick={{ fontSize: 11, fill: '#475569' }} unit="w" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceArea yAxisId="pct" x1="2020 Q2" x2="2021 Q3" fill="#fee2e2" fillOpacity={0.35} />
                <ReferenceArea yAxisId="pct" x1="2021 Q4" x2="2022 Q4" fill="#fef3c7" fillOpacity={0.35} />
                <Line yAxisId="pct" type="monotone" dataKey="icu_occupancy_pct" name="ICU Occupancy (%)" stroke="#dc2626" strokeWidth={2} dot={false} connectNulls />
                <Line yAxisId="pct" type="monotone" dataKey="ed_4hr_pct" name="ED 4hr Compliance (%)" stroke="#0f766e" strokeWidth={2} dot={false} connectNulls />
                <Line yAxisId="wks" type="monotone" dataKey="elective_wait_weeks" name="Elective Wait (weeks)" stroke="#d97706" strokeWidth={2} strokeDasharray="4 3" dot={false} connectNulls />
              </LineChart>
            ) : trajectoryMetric === 'ed_drop' ? (
              <BarChart data={quarterlyTrajectory} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} interval={3} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit=" pts" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="ed_qoq_change" name="ED 4hr Quarter-over-Quarter Change (pts)" fill="#dc2626" radius={[2, 2, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={quarterlyTrajectory} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} interval={3} />
                <YAxis yAxisId="days" domain={[3, 9]} tick={{ fontSize: 11, fill: '#475569' }} unit="d" />
                <YAxis yAxisId="pct" orientation="right" domain={[8, 22]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceArea yAxisId="days" x1="2020 Q2" x2="2021 Q3" fill="#fee2e2" fillOpacity={0.35} />
                <ReferenceArea yAxisId="days" x1="2021 Q4" x2="2022 Q4" fill="#fef3c7" fillOpacity={0.35} />
                <Line yAxisId="days" type="monotone" dataKey="avg_length_of_stay_days" name="Avg Length of Stay (days)" stroke="#0f172a" strokeWidth={2} dot={false} connectNulls />
                <Line yAxisId="pct" type="monotone" dataKey="readmission_30d_pct" name="30-Day Readmission (%)" stroke="#dc2626" strokeWidth={2} dot={false} connectNulls />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        <SyntheticFooter
          isOverrideActive={metadata.is_override_active}
          sourceLabel={metadata.source_label}
        />
      </section>

      {/* Row 2: ICU Pre-Pandemic vs Acute Pandemic by Country + Elective Waits 2019 vs 2021 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                ICU Occupancy: Pre-Pandemic vs. Acute Pandemic by Country
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Compares 2018 Q1–2020 Q1 baseline against 2020 Q2–2021 Q3 acute saturation.
              </p>
            </div>
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-md self-start shrink-0">
              <button
                type="button"
                onClick={() => setIcuCountryScope('top12')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  icuCountryScope === 'top12' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Global Peers (12)
              </button>
              <button
                type="button"
                onClick={() => setIcuCountryScope('all_europe')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  icuCountryScope === 'all_europe' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                EUR Countries (12)
              </button>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={icuPreVsAcuteByCountry} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="country" tick={{ fontSize: 10, fill: '#475569' }} interval={0} angle={-25} textAnchor="end" />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="pre_pandemic_pct" name="Pre-Pandemic ICU (%)" fill="#64748b" radius={[3, 3, 0, 0]} />
                <Bar dataKey="acute_pandemic_pct" name="Acute Pandemic ICU (%)" fill="#dc2626" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            Elective Waits: 2019 vs. 2021 Overall &amp; Country Shift Distribution
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
            32-Country Avg: {elective2019Vs2021.overall2019}w (2019) →{' '}
            {elective2019Vs2021.overall2021}w (2021) · Mean Shift: +
            {elective2019Vs2021.overallDelta}w
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3 py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-md text-[11px] font-mono tabular-nums">
            {elective2019Vs2021.bands.map((b) => (
              <div key={b.label}>
                <div className="text-slate-500">{b.label}</div>
                <div className="font-semibold text-slate-900">{b.count} countries</div>
              </div>
            ))}
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={elective2019Vs2021.topRows} margin={{ top: 4, right: 12, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="country" tick={{ fontSize: 10, fill: '#475569' }} interval={0} angle={-25} textAnchor="end" />
                <YAxis domain={[0, 22]} tick={{ fontSize: 11, fill: '#475569' }} unit="w" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="wait_2019" name="2019 Median Wait (wks)" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="wait_2021" name="2021 Median Wait (wks)" fill="#d97706" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>
      </div>

      {/* Row 3: UK vs EU Year-by-Year (Waits, Spend, ED 4hr) + Nordic 4 + Germany Individual Post-2021 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                UK vs. EU Year-by-Year (2018–2024): Waits, Spend &amp; ED 4hr
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                2018–2024 Avg Spend / Capita: UK ${ukVsEuOverallSpend.ukAvg.toLocaleString()} vs. EU $
                {ukVsEuOverallSpend.euAvg.toLocaleString()}
              </p>
            </div>
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-md self-start shrink-0">
              <button
                type="button"
                onClick={() => setUkEuMetric('elective')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  ukEuMetric === 'elective' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Elective Wait
              </button>
              <button
                type="button"
                onClick={() => setUkEuMetric('spend')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  ukEuMetric === 'spend' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Health Spend
              </button>
              <button
                type="button"
                onClick={() => setUkEuMetric('ed4hr')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  ukEuMetric === 'ed4hr' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                ED 4hr
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {ukEuMetric === 'elective' ? (
                <LineChart data={ukVsEuYearly} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[4, 22]} tick={{ fontSize: 11, fill: '#475569' }} unit="w" />
                  <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="uk_wait" name="UK Elective Wait (wks)" stroke="#dc2626" strokeWidth={2} />
                  <Line type="monotone" dataKey="eu_wait" name="EU Peers Elective Wait (wks)" stroke="#0f766e" strokeWidth={2} />
                </LineChart>
              ) : ukEuMetric === 'spend' ? (
                <BarChart data={ukVsEuYearly} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[3500, 7500]} tick={{ fontSize: 11, fill: '#475569' }} unit="$" />
                  <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="uk_spend" name="UK Spend / Capita (USD)" fill="#0f172a" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="eu_spend" name="EU Peers Spend / Capita (USD)" fill="#0f766e" radius={[3, 3, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={ukVsEuYearly} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[60, 95]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                  <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="uk_ed4" name="UK ED 4hr (%)" stroke="#dc2626" strokeWidth={2} />
                  <Line type="monotone" dataKey="eu_ed4" name="EU Peers ED 4hr (%)" stroke="#0f766e" strokeWidth={2} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            Sweden, Norway, Denmark, Finland &amp; Germany: Post-2021 Elective Waits
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Quarter-by-quarter median wait (weeks) from 2021 Q4 to 2024 Q4 across all five
            individual systems.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={nordicGermanyIndividual} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} interval={2} />
                <YAxis domain={[6, 13]} tick={{ fontSize: 11, fill: '#475569' }} unit="w" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Sweden" stroke="#0f766e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Norway" stroke="#0284c7" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Denmark" stroke="#d97706" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Finland" stroke="#7c3aed" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Germany" stroke="#0f172a" strokeWidth={2} strokeDasharray="4 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>
      </div>

      {/* Row 4: WHO Regional CVD & Diabetes + High vs Low Income Cancer Incidence (with crude vs age-adjusted caveat) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            WHO Regional Disease Context: Cardiovascular &amp; Diabetes (2024)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Chronic cardiometabolic prevalence (%) driving baseline inpatient admissions and 30-day
            readmission risk across WHO regions.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={whoDiseaseSummary} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="who" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 18]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="cvd_2024" name="CVD Prevalence (%)" fill="#0f172a" radius={[3, 3, 0, 0]} />
                <Bar dataKey="diabetes_2024" name="Diabetes Prevalence (%)" fill="#0d9488" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <SyntheticFooter
            isOverrideActive={metadata.is_override_active}
            sourceLabel={metadata.source_label}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            High- vs. Low-Income Recorded Cancer Incidence (per 100k Population)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">
            Crude vs. age-adjusted caution: &ldquo;Recorded&rdquo; incidence per 100k reflects
            population age distribution, organized screening reach, and pathology registry
            completeness—not solely underlying biological incidence, which can be under-detected in
            low-income regions.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeCancerSummary} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="incomeGroup" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 380]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#cbd5e1', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="cancer_2018" name="2018 Recorded / 100k" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="cancer_2024" name="2024 Recorded / 100k" fill="#0f766e" radius={[3, 3, 0, 0]} />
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
