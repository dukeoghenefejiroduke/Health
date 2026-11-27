import { RotateCcw } from 'lucide-react';
import {
  COUNTRIES_32,
  INCOME_GROUPS,
  PANDEMIC_PHASES,
  WHO_REGION_LABELS,
} from '../data/syntheticDataset';
import type { FilterState, IncomeGroup, PandemicPhase, WhoRegion } from '../types/healthData';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  matchingRegionsCount: number;
  matchingCountriesCount: number;
  matchingQuartersCount: number;
}

const WHO_REGIONS: WhoRegion[] = ['EUR', 'AMR', 'WPR', 'SEAR', 'EMR', 'AFR'];

export function FilterBar({
  filters,
  onChange,
  matchingRegionsCount,
  matchingCountriesCount,
  matchingQuartersCount,
}: FilterBarProps) {
  const hasActiveFilter =
    filters.country !== 'ALL' ||
    filters.whoRegion !== 'ALL' ||
    filters.incomeGroup !== 'ALL' ||
    filters.phase !== 'ALL';

  const handleReset = () => {
    onChange({
      country: 'ALL',
      whoRegion: 'ALL',
      incomeGroup: 'ALL',
      phase: 'ALL',
    });
  };

  return (
    <section
      aria-label="Global dataset filters"
      className="bg-white border border-slate-200 rounded-lg px-4 py-3.5"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
          <div>
            <label
              htmlFor="filter-country"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Country (32 total)
            </label>
            <select
              id="filter-country"
              value={filters.country}
              onChange={(e) => onChange({ ...filters, country: e.target.value })}
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white transition-colors"
            >
              <option value="ALL">All 32 Countries</option>
              {COUNTRIES_32.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name} ({c.region_count} regions)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-who"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              WHO Region
            </label>
            <select
              id="filter-who"
              value={filters.whoRegion}
              onChange={(e) =>
                onChange({ ...filters, whoRegion: e.target.value as WhoRegion | 'ALL' })
              }
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white transition-colors"
            >
              <option value="ALL">All 6 WHO Regions</option>
              {WHO_REGIONS.map((code) => (
                <option key={code} value={code}>
                  {WHO_REGION_LABELS[code]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-income"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Income Group
            </label>
            <select
              id="filter-income"
              value={filters.incomeGroup}
              onChange={(e) =>
                onChange({ ...filters, incomeGroup: e.target.value as IncomeGroup | 'ALL' })
              }
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white transition-colors"
            >
              <option value="ALL">All Income Groups</option>
              {INCOME_GROUPS.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-phase"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Pandemic Phase
            </label>
            <select
              id="filter-phase"
              value={filters.phase}
              onChange={(e) =>
                onChange({ ...filters, phase: e.target.value as PandemicPhase | 'ALL' })
              }
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white transition-colors"
            >
              <option value="ALL">All 4 Phases (2018 Q1–2024 Q4)</option>
              {PANDEMIC_PHASES.map((p) => (
                <option key={p.phase} value={p.phase}>
                  {p.phase} ({p.range})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
          <div className="text-xs text-slate-600 font-mono tabular-nums whitespace-nowrap">
            <span>{matchingRegionsCount} / 212 regions</span>
            <span className="mx-1.5 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>{matchingCountriesCount} / 32 countries</span>
            <span className="mx-1.5 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>{matchingQuartersCount.toLocaleString()} records</span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={!hasActiveFilter}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
}
