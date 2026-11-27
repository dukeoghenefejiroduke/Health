export type WhoRegion = 'EUR' | 'AMR' | 'WPR' | 'SEAR' | 'EMR' | 'AFR';

export type IncomeGroup =
  | 'High Income'
  | 'Upper-Middle Income'
  | 'Lower-Middle Income'
  | 'Low Income';

export type PandemicPhase =
  | 'Pre-Pandemic'
  | 'Acute Pandemic'
  | 'Recovery'
  | 'Post-Pandemic';

export type StrainStatus = 'Critical Strain' | 'Elevated Watch' | 'Nominal';

export interface CountryDefinition {
  name: string;
  code: string;
  who_region: WhoRegion;
  income_group: IncomeGroup;
  region_count: number;
  is_eu?: boolean;
  is_nordic?: boolean;
}

export interface RegionDefinition {
  region_id: string;
  region_name: string;
  country: string;
  country_code: string;
  who_region: WhoRegion;
  income_group: IncomeGroup;
  is_eu: boolean;
  is_nordic: boolean;
  population_k: number;
}

export interface QuarterlyCapacityRecord {
  region_id: string;
  region_name: string;
  country: string;
  who_region: WhoRegion;
  income_group: IncomeGroup;
  quarter: string;
  year: number;
  q_num: number;
  phase: PandemicPhase;
  icu_occupancy_pct: number;
  ed_4hr_pct: number;
  elective_wait_weeks: number;
  avg_length_of_stay_days: number;
  readmission_30d_pct: number;
  health_spend_per_capita_usd: number;
}

export interface WorkforceAnnualRecord {
  region_id: string;
  region_name: string;
  country: string;
  who_region: WhoRegion;
  income_group: IncomeGroup;
  year: number;
  quarter: string;
  phase: PandemicPhase;
  vacancy_rate_pct: number;
  burnout_index: number;
}

export interface DiseaseBurdenRecord {
  who_region: WhoRegion;
  income_group: IncomeGroup;
  year: number;
  cvd_prevalence_pct: number;
  diabetes_prevalence_pct: number;
  cancer_incidence_per_100k: number;
}

export interface CountryOverrideEntry {
  country: string;
  icu_occupancy_delta?: number;
  ed_4hr_delta?: number;
  elective_wait_delta?: number;
  avg_length_of_stay_delta?: number;
  readmission_30d_delta?: number;
  health_spend_per_capita_usd?: number;
  vacancy_rate_delta?: number;
  burnout_index_delta?: number;
}

export interface EdaOverridePayload {
  source_label: string;
  updated_at?: string;
  notes?: string;
  country_overrides?: CountryOverrideEntry[];
  quarterly_capacity?: Partial<QuarterlyCapacityRecord>[];
  workforce_annual?: Partial<WorkforceAnnualRecord>[];
  disease_burden?: Partial<DiseaseBurdenRecord>[];
}

export interface FilterState {
  country: string;
  whoRegion: WhoRegion | 'ALL';
  incomeGroup: IncomeGroup | 'ALL';
  phase: PandemicPhase | 'ALL';
}

export interface SimulationInputs {
  alosReductionPct: number;
  readmissionReductionPct: number;
  vacancyReductionPct: number;
}

export interface SimulationOutputs {
  baselineAlosDays: number;
  projectedAlosDays: number;
  baselineReadmissionPct: number;
  projectedReadmissionPct: number;
  baselineVacancyPct: number;
  projectedVacancyPct: number;
  baselineIcuPct: number;
  projectedIcuPct: number;
  baselineElectiveWaitWeeks: number;
  projectedElectiveWaitWeeks: number;
  bedDaysFreedPer10kAdmissions: number;
  avoidedReadmissionsPer10kAdmissions: number;
  estimatedWasteSavingsUsdPer100kPop: number;
  estimatedSpendEfficiencyGainPct: number;
  estimatedSingleUseSupplyReductionPct: number;
}

export interface DatasetMetadata {
  hackathon: string;
  track: string;
  sdg: string;
  countries_count: number;
  regions_count: number;
  quarters_count: number;
  workforce_surveys_count: number;
  time_span: string;
  is_override_active: boolean;
  source_label: string;
  updated_at: string;
}
