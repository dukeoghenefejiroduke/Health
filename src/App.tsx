import { useEffect, useMemo, useState } from 'react';
import { EdaOverrideDrawer } from './components/EdaOverrideDrawer';
import { FilterBar } from './components/FilterBar';
import { Step0ScopeSection } from './components/Step0ScopeSection';
import { Step1ProblemView } from './components/Step1ProblemView';
import { Step2PlannerView } from './components/Step2PlannerView';
import { Step3SimulatorView } from './components/Step3SimulatorView';
import { Step4PitchView } from './components/Step4PitchView';
import {
  applyEdaOverride,
  buildBaselineDataset,
  filterDataset,
  SYNTHETIC_DATA_FOOTER,
  type GeneratedHealthDataset,
} from './data/syntheticDataset';
import type { EdaOverridePayload, FilterState } from './types/healthData';

type ActiveTab = 'step0' | 'step1' | 'step2' | 'step3' | 'step4';

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'step0', label: 'Step 0: Scope' },
  { id: 'step1', label: 'Step 1: Strain' },
  { id: 'step2', label: 'Step 2: Drivers' },
  { id: 'step3', label: 'Step 3: Simulator' },
  { id: 'step4', label: 'Step 4: Pitch' },
];

export default function App() {
  const [baseline] = useState<GeneratedHealthDataset>(() => buildBaselineDataset());
  const [dataset, setDataset] = useState<GeneratedHealthDataset>(baseline);
  const [activeTab, setActiveTab] = useState<ActiveTab>('step1');
  const [isOverrideDrawerOpen, setIsOverrideDrawerOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    country: 'ALL',
    whoRegion: 'ALL',
    incomeGroup: 'ALL',
    phase: 'ALL',
  });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/dataset')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GeneratedHealthDataset | null) => {
        if (!cancelled && data && Array.isArray(data.quarterly_capacity)) {
          setDataset(data);
        }
      })
      .catch(() => {
        // Keep local synthetic dataset if backend is unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => filterDataset(dataset, filters), [dataset, filters]);

  const handleApplyOverride = async (payload: EdaOverridePayload) => {
    try {
      const res = await fetch('/api/dataset/override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const body = (await res.json()) as { dataset?: GeneratedHealthDataset };
        if (body.dataset) {
          setDataset(body.dataset);
          return;
        }
      } else {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Server rejected EDA override payload.');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('rejected')) {
        throw err;
      }
      // Fallback to client-side override if network call fails
    }
    setDataset(applyEdaOverride(baseline, payload));
  };

  const handleResetOverride = async () => {
    try {
      const res = await fetch('/api/dataset/reset', { method: 'POST' });
      if (res.ok) {
        const body = (await res.json()) as { dataset?: GeneratedHealthDataset };
        if (body.dataset) {
          setDataset(body.dataset);
          return;
        }
      }
    } catch {
      // Fallback to local baseline
    }
    setDataset(baseline);
  };

  const handleInspectCountryInSimulator = (country: string) => {
    setFilters((prev) => ({ ...prev, country }));
    setActiveTab('step3');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showFilterBar = activeTab !== 'step4';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('step0')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-teal-800 transition-colors"
          >
            HealthTrack SDG 12
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary workflow steps"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-teal-700 text-teal-800 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsOverrideDrawerOpen(true)}
              className="h-10 px-4 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Data Sync / EDA Override
            </button>
          </div>
        </div>

        {/* Mobile/Tablet single-line horizontal step switcher */}
        <nav
          aria-label="Mobile workflow steps"
          className="lg:hidden border-t border-slate-100 px-4 flex items-center gap-4 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-teal-700 text-teal-800 font-semibold'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Step 0 Context Strip (always grounds the planner in Track 1, SDG 12 & data honesty) */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">
              10Alytics Global Data Hackathon 2026
            </span>
            <span aria-hidden="true">·</span>
            <span>Track 1: Health (SDG 12 Responsible Consumption &amp; Production)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">32 Countries · 212 Regions · 2018 Q1–2024 Q4</span>
          </div>
          <div className="font-mono text-[11px] text-slate-600">
            Source:{' '}
            <span className={dataset.metadata.is_override_active ? 'text-teal-800 font-semibold' : 'text-amber-800 font-medium'}>
              {dataset.metadata.source_label}
            </span>
          </div>
        </div>

        {showFilterBar && (
          <FilterBar
            filters={filters}
            onChange={setFilters}
            matchingRegionsCount={filtered.matchingRegions.length}
            matchingCountriesCount={filtered.matchingCountriesCount}
            matchingQuartersCount={filtered.quarterly.length}
          />
        )}

        {activeTab === 'step0' && (
          <Step0ScopeSection
            metadata={dataset.metadata}
            activePhaseFilter={filters.phase}
            onSelectPhase={(phase) => setFilters((prev) => ({ ...prev, phase }))}
            onOpenOverrideDrawer={() => setIsOverrideDrawerOpen(true)}
            onNavigateStep={(step) => setActiveTab(step)}
          />
        )}

        {activeTab === 'step1' && (
          <Step1ProblemView
            metadata={dataset.metadata}
            filters={filters}
            filteredQuarterly={filtered.quarterly}
            filteredWorkforce={filtered.workforce}
            filteredDisease={filtered.disease}
            allQuarterly={dataset.quarterly_capacity}
            onGoToPlanner={() => setActiveTab('step2')}
          />
        )}

        {activeTab === 'step2' && (
          <Step2PlannerView
            metadata={dataset.metadata}
            matchingRegions={filtered.matchingRegions}
            filteredQuarterly={filtered.quarterly}
            filteredWorkforce={filtered.workforce}
            filteredDisease={filtered.disease}
            allWorkforce={dataset.workforce_annual}
            onInspectCountryInSimulator={handleInspectCountryInSimulator}
            onGoToSimulator={() => setActiveTab('step3')}
          />
        )}

        {activeTab === 'step3' && (
          <Step3SimulatorView
            metadata={dataset.metadata}
            filters={filters}
            filteredQuarterly={filtered.quarterly}
            filteredWorkforce={filtered.workforce}
          />
        )}

        {activeTab === 'step4' && (
          <Step4PitchView
            metadata={dataset.metadata}
            onNavigateStep={(step) => setActiveTab(step)}
          />
        )}
      </main>

      {/* Clean Site Footer */}
      <footer className="bg-white border-t border-slate-200 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>{SYNTHETIC_DATA_FOOTER}</span>
          <span>10Alytics Global Data Hackathon 2026 · Track 1: Health · SDG 12</span>
        </div>
      </footer>

      <EdaOverrideDrawer
        isOpen={isOverrideDrawerOpen}
        onClose={() => setIsOverrideDrawerOpen(false)}
        metadata={dataset.metadata}
        onApplyOverride={handleApplyOverride}
        onResetOverride={handleResetOverride}
      />
    </div>
  );
}
