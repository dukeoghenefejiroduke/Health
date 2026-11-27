import { SYNTHETIC_DATA_FOOTER } from '../data/syntheticDataset';

interface SyntheticFooterProps {
  isOverrideActive?: boolean;
  sourceLabel?: string;
  compact?: boolean;
}

export function SyntheticFooter({
  isOverrideActive = false,
  sourceLabel,
  compact = false,
}: SyntheticFooterProps) {
  return (
    <div
      className={`border-t border-slate-200/80 text-[11px] leading-snug text-slate-500 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 ${
        compact ? 'pt-2 mt-2.5' : 'pt-3 mt-4'
      }`}
    >
      <span>{SYNTHETIC_DATA_FOOTER}</span>
      <span className="font-mono tabular-nums text-slate-600">
        {isOverrideActive
          ? `Override: ${sourceLabel || "Grace's EDA Sync"}`
          : 'Placeholder baseline pending CSV sync'}
      </span>
    </div>
  );
}
