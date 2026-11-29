import type {
  CountryDefinition,
  DatasetMetadata,
  DiseaseBurdenRecord,
  EdaOverridePayload,
  FilterState,
  IncomeGroup,
  PandemicPhase,
  QuarterlyCapacityRecord,
  RegionDefinition,
  SimulationInputs,
  SimulationOutputs,
  StrainStatus,
  WhoRegion,
  WorkforceAnnualRecord,
} from '../types/healthData';

export const SYNTHETIC_DATA_FOOTER =
  'Simulated scenario data (10Alytics Health Track, 2018–2024); not real-world performance. Initial baseline metrics are working placeholder/starter figures while teammate Grace rests, and can be updated anytime via POST /api/dataset/override.';

export const PANDEMIC_PHASES: {
  phase: PandemicPhase;
  range: string;
  quarters: number;
  summary: string;
}[] = [
  {
    phase: 'Pre-Pandemic',
    range: '2018 Q1–2020 Q1',
    quarters: 9,
    summary: 'Baseline elective throughput, moderate seasonal ICU peaks, stable vacancy rates.',
  },
  {
    phase: 'Acute Pandemic',
    range: '2020 Q2–2021 Q3',
    quarters: 6,
    summary: 'Severe ICU saturation spikes, deferred elective surgery, emergency spend surge.',
  },
  {
    phase: 'Recovery',
    range: '2021 Q4–2022 Q4',
    quarters: 5,
    summary: 'Backlog surfacing, acute workforce burnout & turnover, prolonged ALOS pressure.',
  },
  {
    phase: 'Post-Pandemic',
    range: '2023 Q1–2024 Q4',
    quarters: 8,
    summary: 'Elevated structural wait lists, persistent vacancies, high 30-day readmission waste.',
  },
];

export const WHO_REGION_LABELS: Record<WhoRegion, string> = {
  EUR: 'Europe (EUR)',
  AMR: 'Americas (AMR)',
  WPR: 'Western Pacific (WPR)',
  SEAR: 'South-East Asia (SEAR)',
  EMR: 'Eastern Mediterranean (EMR)',
  AFR: 'Africa (AFR)',
};

export const INCOME_GROUPS: IncomeGroup[] = [
  'High Income',
  'Upper-Middle Income',
  'Lower-Middle Income',
  'Low Income',
];

export const COUNTRIES_32: CountryDefinition[] = [
  // Europe (EUR) - 12 countries, 97 regions
  { name: 'United Kingdom', code: 'GBR', who_region: 'EUR', income_group: 'High Income', region_count: 14, is_eu: false, is_nordic: false },
  { name: 'Germany', code: 'DEU', who_region: 'EUR', income_group: 'High Income', region_count: 16, is_eu: true, is_nordic: false },
  { name: 'France', code: 'FRA', who_region: 'EUR', income_group: 'High Income', region_count: 13, is_eu: true, is_nordic: false },
  { name: 'Italy', code: 'ITA', who_region: 'EUR', income_group: 'High Income', region_count: 10, is_eu: true, is_nordic: false },
  { name: 'Spain', code: 'ESP', who_region: 'EUR', income_group: 'High Income', region_count: 8, is_eu: true, is_nordic: false },
  { name: 'Netherlands', code: 'NLD', who_region: 'EUR', income_group: 'High Income', region_count: 6, is_eu: true, is_nordic: false },
  { name: 'Sweden', code: 'SWE', who_region: 'EUR', income_group: 'High Income', region_count: 6, is_eu: true, is_nordic: true },
  { name: 'Norway', code: 'NOR', who_region: 'EUR', income_group: 'High Income', region_count: 4, is_eu: false, is_nordic: true },
  { name: 'Denmark', code: 'DNK', who_region: 'EUR', income_group: 'High Income', region_count: 5, is_eu: true, is_nordic: true },
  { name: 'Finland', code: 'FIN', who_region: 'EUR', income_group: 'High Income', region_count: 5, is_eu: true, is_nordic: true },
  { name: 'Poland', code: 'POL', who_region: 'EUR', income_group: 'High Income', region_count: 6, is_eu: true, is_nordic: false },
  { name: 'Turkey', code: 'TUR', who_region: 'EUR', income_group: 'Upper-Middle Income', region_count: 4, is_eu: false, is_nordic: false },

  // Americas (AMR) - 6 countries, 42 regions
  { name: 'United States', code: 'USA', who_region: 'AMR', income_group: 'High Income', region_count: 12 },
  { name: 'Canada', code: 'CAN', who_region: 'AMR', income_group: 'High Income', region_count: 10 },
  { name: 'Brazil', code: 'BRA', who_region: 'AMR', income_group: 'Upper-Middle Income', region_count: 8 },
  { name: 'Mexico', code: 'MEX', who_region: 'AMR', income_group: 'Upper-Middle Income', region_count: 5 },
  { name: 'Colombia', code: 'COL', who_region: 'AMR', income_group: 'Upper-Middle Income', region_count: 4 },
  { name: 'Peru', code: 'PER', who_region: 'AMR', income_group: 'Upper-Middle Income', region_count: 3 },

  // Western Pacific (WPR) - 5 countries, 30 regions
  { name: 'Japan', code: 'JPN', who_region: 'WPR', income_group: 'High Income', region_count: 9 },
  { name: 'Australia', code: 'AUS', who_region: 'WPR', income_group: 'High Income', region_count: 8 },
  { name: 'South Korea', code: 'KOR', who_region: 'WPR', income_group: 'High Income', region_count: 6 },
  { name: 'Malaysia', code: 'MYS', who_region: 'WPR', income_group: 'Upper-Middle Income', region_count: 4 },
  { name: 'Philippines', code: 'PHL', who_region: 'WPR', income_group: 'Lower-Middle Income', region_count: 3 },

  // South-East Asia (SEAR) - 3 countries, 18 regions
  { name: 'India', code: 'IND', who_region: 'SEAR', income_group: 'Lower-Middle Income', region_count: 10 },
  { name: 'Indonesia', code: 'IDN', who_region: 'SEAR', income_group: 'Upper-Middle Income', region_count: 5 },
  { name: 'Thailand', code: 'THA', who_region: 'SEAR', income_group: 'Upper-Middle Income', region_count: 3 },

  // Eastern Mediterranean (EMR) - 2 countries, 9 regions
  { name: 'Saudi Arabia', code: 'SAU', who_region: 'EMR', income_group: 'High Income', region_count: 5 },
  { name: 'Egypt', code: 'EGY', who_region: 'EMR', income_group: 'Lower-Middle Income', region_count: 4 },

  // Africa (AFR) - 4 countries, 16 regions
  { name: 'South Africa', code: 'ZAF', who_region: 'AFR', income_group: 'Upper-Middle Income', region_count: 5 },
  { name: 'Nigeria', code: 'NGA', who_region: 'AFR', income_group: 'Lower-Middle Income', region_count: 5 },
  { name: 'Ethiopia', code: 'ETH', who_region: 'AFR', income_group: 'Low Income', region_count: 3 },
  { name: 'Malawi', code: 'MWI', who_region: 'AFR', income_group: 'Low Income', region_count: 3 },
];

const REGION_NAME_OVERRIDES: Record<string, string[]> = {
  'United Kingdom': [
    'London ICB',
    'North West',
    'North East & Yorkshire',
    'Midlands East',
    'Midlands West',
    'East of England',
    'South East',
    'South West',
    'Greater Glasgow & Clyde',
    'Lothian & Borders',
    'Grampian & Highland',
    'Cardiff & Vale',
    'Swansea Bay & West Wales',
    'Belfast & Northern Trust',
  ],
  Germany: [
    'Bavaria',
    'Baden-Württemberg',
    'North Rhine-Westphalia',
    'Hesse',
    'Lower Saxony',
    'Berlin',
    'Hamburg',
    'Saxony',
    'Rhineland-Palatinate',
    'Schleswig-Holstein',
    'Brandenburg',
    'Saxony-Anhalt',
    'Thuringia',
    'Mecklenburg-Vorpommern',
    'Bremen',
    'Saarland',
  ],
  Sweden: ['Stockholm', 'Västra Götaland', 'Skåne', 'Uppsala-Örebro', 'North Health Region', 'South-East Region'],
  Norway: ['South-Eastern Norway', 'Western Norway', 'Central Norway', 'Northern Norway'],
  Denmark: ['Capital Region', 'Zealand', 'Southern Denmark', 'Central Denmark', 'North Denmark'],
  Finland: ['Helsinki-Uusimaa', 'Southwest Finland', 'Pirkanmaa', 'North Ostrobothnia', 'North Savo'],
};

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function getPhaseForQuarter(year: number, qNum: number): PandemicPhase {
  const idx = (year - 2018) * 4 + (qNum - 1);
  if (idx <= 8) return 'Pre-Pandemic'; // 2018 Q1 - 2020 Q1
  if (idx <= 14) return 'Acute Pandemic'; // 2020 Q2 - 2021 Q3
  if (idx <= 19) return 'Recovery'; // 2021 Q4 - 2022 Q4
  return 'Post-Pandemic'; // 2023 Q1 - 2024 Q4
}

export const QUARTERS_28: { quarter: string; year: number; q_num: number; phase: PandemicPhase; index: number }[] = [];
for (let year = 2018; year <= 2024; year++) {
  for (let q = 1; q <= 4; q++) {
    QUARTERS_28.push({
      quarter: `${year} Q${q}`,
      year,
      q_num: q,
      phase: getPhaseForQuarter(year, q),
      index: (year - 2018) * 4 + (q - 1),
    });
  }
}

export function generateRegions212(): RegionDefinition[] {
  const regions: RegionDefinition[] = [];
  let counter = 1;
  for (const c of COUNTRIES_32) {
    const customNames = REGION_NAME_OVERRIDES[c.name];
    for (let i = 0; i < c.region_count; i++) {
      const regionName =
        customNames && customNames[i]
          ? `${c.code} · ${customNames[i]}`
          : `${c.code} · Region ${String(i + 1).padStart(2, '0')}`;
      const popBase =
        c.income_group === 'High Income'
          ? 1400 + Math.round(seededNoise(counter * 3) * 2800)
          : c.income_group === 'Upper-Middle Income'
          ? 2200 + Math.round(seededNoise(counter * 5) * 4500)
          : 3400 + Math.round(seededNoise(counter * 7) * 6200);
      regions.push({
        region_id: `REG-${String(counter).padStart(3, '0')}`,
        region_name: regionName,
        country: c.name,
        country_code: c.code,
        who_region: c.who_region,
        income_group: c.income_group,
        is_eu: Boolean(c.is_eu),
        is_nordic: Boolean(c.is_nordic),
        population_k: popBase,
      });
      counter++;
    }
  }
  return regions;
}

const BASE_SPEND_BY_COUNTRY: Record<string, number> = {
  'United States': 11400,
  Norway: 7400,
  Germany: 6950,
  Netherlands: 6500,
  Sweden: 6350,
  Denmark: 6250,
  Canada: 6050,
  Australia: 5950,
  France: 5750,
  'United Kingdom': 5200,
  Finland: 5150,
  Japan: 4950,
  Italy: 4100,
  Spain: 3950,
  'South Korea': 3900,
  Poland: 2550,
  'Saudi Arabia': 2350,
  Brazil: 1480,
  Turkey: 1380,
  Mexico: 1220,
  'South Africa': 1140,
  Colombia: 1050,
  Thailand: 920,
  Malaysia: 890,
  Peru: 780,
  Indonesia: 440,
  Egypt: 410,
  Philippines: 390,
  India: 280,
  Nigeria: 165,
  Ethiopia: 78,
  Malawi: 62,
};

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export interface GeneratedHealthDataset {
  regions: RegionDefinition[];
  quarterly_capacity: QuarterlyCapacityRecord[];
  workforce_annual: WorkforceAnnualRecord[];
  disease_burden: DiseaseBurdenRecord[];
  metadata: DatasetMetadata;
}

export function buildBaselineDataset(): GeneratedHealthDataset {
  const regions = generateRegions212();
  const quarterly_capacity: QuarterlyCapacityRecord[] = [];
  const workforce_annual: WorkforceAnnualRecord[] = [];

  for (let rIdx = 0; rIdx < regions.length; rIdx++) {
    const reg = regions[rIdx];
    const regJitter = (seededNoise(rIdx + 11) - 0.5) * 2; // -1 to +1
    const baseSpend = BASE_SPEND_BY_COUNTRY[reg.country] ?? 1800;

    // Country-specific structural profiles so narratives match DATA_DICTIONARY stories cleanly
    const isUK = reg.country === 'United Kingdom';
    const isGermany = reg.country === 'Germany';
    const isNordic = reg.is_nordic;
    const isLowOrLowerMid =
      reg.income_group === 'Low Income' || reg.income_group === 'Lower-Middle Income';

    for (const q of QUARTERS_28) {
      const seasonalWinter = q.q_num === 1 || q.q_num === 4 ? 1 : -0.6;
      const qProgress = q.index / 27;

      // 1. ICU Occupancy (%)
      let icuBase =
        reg.income_group === 'High Income'
          ? 74.5
          : reg.income_group === 'Upper-Middle Income'
          ? 77.0
          : 80.5;
      if (isNordic) icuBase = 69.5;
      if (isGermany) icuBase = 72.5;
      if (isUK) icuBase = 78.5;

      let icuPhaseDelta = 0;
      if (q.phase === 'Pre-Pandemic') {
        icuPhaseDelta = seasonalWinter * 2.6;
      } else if (q.phase === 'Acute Pandemic') {
        icuPhaseDelta = (isNordic ? 9.5 : isGermany ? 11.2 : 14.8) + seasonalWinter * 2.1;
      } else if (q.phase === 'Recovery') {
        icuPhaseDelta = (isUK ? 9.8 : isNordic ? 4.8 : 7.4) + seasonalWinter * 2.0;
      } else {
        // Post-Pandemic
        icuPhaseDelta = (isUK ? 8.6 : isNordic ? 3.2 : isGermany ? 4.4 : 6.1) + seasonalWinter * 1.8;
      }
      const icu_occupancy_pct = round1(
        clamp(icuBase + icuPhaseDelta + regJitter * 3.8 + (seededNoise(rIdx * 31 + q.index) - 0.5) * 2.4, 48, 98.5)
      );

      // 2. ED 4-Hour Target Compliance (%)
      let edBase = isUK ? 84.2 : isNordic ? 89.5 : isGermany ? 87.0 : reg.income_group === 'High Income' ? 85.0 : 75.5;
      let edPhaseDelta = 0;
      if (q.phase === 'Pre-Pandemic') {
        edPhaseDelta = -seasonalWinter * 1.8;
      } else if (q.phase === 'Acute Pandemic') {
        edPhaseDelta = isUK ? -8.5 : -5.4;
      } else if (q.phase === 'Recovery') {
        edPhaseDelta = isUK ? -12.6 : isNordic ? -3.8 : -6.2;
      } else {
        // UK vs EU divergence explicitly visible
        edPhaseDelta = isUK ? -13.2 : isNordic ? -2.9 : isGermany ? -4.1 : -5.8;
      }
      const ed_4hr_pct = round1(
        clamp(edBase + edPhaseDelta - regJitter * 2.6 + (seededNoise(rIdx * 17 + q.index) - 0.5) * 1.9, 44, 96)
      );

      // 3. Elective Surgery Median Wait (weeks)
      // Highlight UK backlog AND Nordic + Germany post-2021 elective wait surge
      let waitBase = isUK ? 8.4 : isNordic ? 5.9 : isGermany ? 5.4 : reg.income_group === 'High Income' ? 7.1 : 10.2;
      let waitPhaseDelta = 0;
      if (q.phase === 'Pre-Pandemic') {
        waitPhaseDelta = 0.2 * (q.index / 8);
      } else if (q.phase === 'Acute Pandemic') {
        waitPhaseDelta = isUK ? 5.6 : isNordic ? 2.4 : isGermany ? 2.1 : 3.5;
      } else if (q.phase === 'Recovery') {
        // Post-2021 Q4 elective surge across Nordics + Germany + UK
        waitPhaseDelta = isUK ? 8.8 : isNordic ? 4.3 : isGermany ? 3.8 : 5.1;
      } else {
        waitPhaseDelta = isUK ? 9.4 : isNordic ? 3.9 : isGermany ? 3.5 : 4.7;
      }
      const elective_wait_weeks = round1(
        clamp(waitBase + waitPhaseDelta + regJitter * 1.4 + (seededNoise(rIdx * 23 + q.index) - 0.5) * 0.9, 2.5, 29.0)
      );

      // 4. Average Length of Stay (days)
      let alosBase = isNordic ? 4.5 : isGermany ? 6.4 : isUK ? 5.8 : reg.income_group === 'High Income' ? 5.4 : 4.8;
      let alosDelta = 0;
      if (q.phase === 'Acute Pandemic') alosDelta = 0.75;
      else if (q.phase === 'Recovery') alosDelta = isUK ? 0.95 : 0.65;
      else if (q.phase === 'Post-Pandemic') alosDelta = isUK ? 0.85 : isLowOrLowerMid ? 0.45 : 0.55;
      const avg_length_of_stay_days = round2(
        clamp(alosBase + alosDelta + regJitter * 0.45 + (seededNoise(rIdx * 19 + q.index) - 0.5) * 0.25, 2.8, 10.5)
      );

      // 5. 30-Day Readmission Rate (%)
      let readmBase = isUK ? 13.8 : isNordic ? 11.4 : isGermany ? 12.6 : reg.income_group === 'High Income' ? 13.1 : 14.6;
      let readmDelta = 0;
      if (q.phase === 'Acute Pandemic') readmDelta = 1.1;
      else if (q.phase === 'Recovery') readmDelta = isUK ? 2.1 : 1.5;
      else if (q.phase === 'Post-Pandemic') readmDelta = isUK ? 1.9 : 1.3;
      const readmission_30d_pct = round1(
        clamp(readmBase + readmDelta + regJitter * 0.9 + (seededNoise(rIdx * 29 + q.index) - 0.5) * 0.6, 7.0, 23.5)
      );

      // 6. Health Spend Per Capita (USD)
      let spendMultiplier = 1 + qProgress * 0.16;
      if (q.phase === 'Acute Pandemic') spendMultiplier += 0.09;
      if (q.phase === 'Recovery') spendMultiplier += 0.06;
      const health_spend_per_capita_usd = Math.round(
        baseSpend * spendMultiplier * (1 + regJitter * 0.08)
      );

      quarterly_capacity.push({
        region_id: reg.region_id,
        region_name: reg.region_name,
        country: reg.country,
        who_region: reg.who_region,
        income_group: reg.income_group,
        quarter: q.quarter,
        year: q.year,
        q_num: q.q_num,
        phase: q.phase,
        icu_occupancy_pct,
        ed_4hr_pct,
        elective_wait_weeks,
        avg_length_of_stay_days,
        readmission_30d_pct,
        health_spend_per_capita_usd,
      });

      // Annual Q4 Workforce Surveys (2018-2024)
      if (q.q_num === 4) {
        let vacBase = isUK ? 7.6 : isNordic ? 5.2 : isGermany ? 6.4 : reg.income_group === 'High Income' ? 6.2 : 11.4;
        let vacDelta = 0;
        if (q.year === 2020) vacDelta = 2.4;
        else if (q.year === 2021) vacDelta = 4.1;
        else if (q.year === 2022) vacDelta = isUK ? 5.1 : 4.4;
        else if (q.year === 2023) vacDelta = isUK ? 4.5 : 3.6;
        else if (q.year === 2024) vacDelta = isUK ? 4.1 : 3.2;

        const vacancy_rate_pct = round1(
          clamp(vacBase + vacDelta + regJitter * 1.3 + (seededNoise(rIdx * 41 + q.year) - 0.5) * 0.8, 2.5, 24.0)
        );

        let burnBase = isUK ? 46 : isNordic ? 39 : isGermany ? 43 : reg.income_group === 'High Income' ? 44 : 52;
        let burnDelta = 0;
        if (q.year === 2020) burnDelta = 15;
        else if (q.year === 2021) burnDelta = 22;
        else if (q.year === 2022) burnDelta = 19;
        else if (q.year === 2023) burnDelta = 14;
        else if (q.year === 2024) burnDelta = 12;

        const burnout_index = round1(
          clamp(burnBase + burnDelta + regJitter * 3.5 + (seededNoise(rIdx * 47 + q.year) - 0.5) * 2.5, 22, 91)
        );

        workforce_annual.push({
          region_id: reg.region_id,
          region_name: reg.region_name,
          country: reg.country,
          who_region: reg.who_region,
          income_group: reg.income_group,
          year: q.year,
          quarter: q.quarter,
          phase: q.phase,
          vacancy_rate_pct,
          burnout_index,
        });
      }
    }
  }

  // Disease burden by WHO Region x Income Group x Year (2018-2024)
  const disease_burden: DiseaseBurdenRecord[] = [];
  const whoCvdBase: Record<WhoRegion, number> = {
    EUR: 9.4,
    AMR: 8.8,
    WPR: 7.6,
    EMR: 8.9,
    SEAR: 7.4,
    AFR: 5.8,
  };
  const whoDiabetesBase: Record<WhoRegion, number> = {
    EUR: 7.3,
    AMR: 10.6,
    WPR: 9.8,
    EMR: 13.4,
    SEAR: 10.1,
    AFR: 5.4,
  };
  const incomeCancerBase: Record<IncomeGroup, number> = {
    'High Income': 318,
    'Upper-Middle Income': 214,
    'Lower-Middle Income': 142,
    'Low Income': 106,
  };

  // Emit valid combinations present across our 32 countries
  const seenPairs = new Set<string>();
  for (const c of COUNTRIES_32) {
    const key = `${c.who_region}::${c.income_group}`;
    if (seenPairs.has(key)) continue;
    seenPairs.add(key);

    for (let year = 2018; year <= 2024; year++) {
      const yOffset = year - 2018;
      const incomeCvdMod =
        c.income_group === 'High Income' ? 0.5 : c.income_group === 'Low Income' ? -0.9 : 0.1;
      const incomeDiabMod =
        c.income_group === 'High Income' ? 0.3 : c.income_group === 'Low Income' ? -1.1 : 0.2;

      disease_burden.push({
        who_region: c.who_region,
        income_group: c.income_group,
        year,
        cvd_prevalence_pct: round1(whoCvdBase[c.who_region] + incomeCvdMod + yOffset * 0.14),
        diabetes_prevalence_pct: round1(whoDiabetesBase[c.who_region] + incomeDiabMod + yOffset * 0.26),
        cancer_incidence_per_100k: Math.round(
          incomeCancerBase[c.income_group] +
            (c.who_region === 'EUR' ? 14 : c.who_region === 'AMR' ? 10 : c.who_region === 'AFR' ? -8 : 0) +
            yOffset * (c.income_group === 'High Income' ? 2.5 : 1.8)
        ),
      });
    }
  }

  return {
    regions,
    quarterly_capacity,
    workforce_annual,
    disease_burden,
    metadata: {
      hackathon: '10Alytics Global Data Hackathon 2026',
      track: 'Track 1: Health Track',
      sdg: 'SDG 12: Responsible Consumption and Production',
      countries_count: 32,
      regions_count: regions.length,
      quarters_count: 28,
      workforce_surveys_count: 7,
      time_span: '2018 Q1–2024 Q4',
      is_override_active: false,
      source_label: 'Placeholder Synthetic Baseline (Pending Grace CSV Analysis)',
      updated_at: '2026-11-27T00:00:00Z',
    },
  };
}

export function applyEdaOverride(
  baseline: GeneratedHealthDataset,
  payload: EdaOverridePayload
): GeneratedHealthDataset {
  const clonedQuarterly = baseline.quarterly_capacity.map((r) => ({ ...r }));
  const clonedWorkforce = baseline.workforce_annual.map((r) => ({ ...r }));
  const clonedDisease = baseline.disease_burden.map((r) => ({ ...r }));

  if (payload.country_overrides && payload.country_overrides.length > 0) {
    const byCountry = new Map(payload.country_overrides.map((o) => [o.country, o]));
    for (const rec of clonedQuarterly) {
      const ov = byCountry.get(rec.country);
      if (!ov) continue;
      if (typeof ov.icu_occupancy_delta === 'number') {
        rec.icu_occupancy_pct = round1(clamp(rec.icu_occupancy_pct + ov.icu_occupancy_delta, 20, 100));
      }
      if (typeof ov.ed_4hr_delta === 'number') {
        rec.ed_4hr_pct = round1(clamp(rec.ed_4hr_pct + ov.ed_4hr_delta, 20, 100));
      }
      if (typeof ov.elective_wait_delta === 'number') {
        rec.elective_wait_weeks = round1(clamp(rec.elective_wait_weeks + ov.elective_wait_delta, 1, 52));
      }
      if (typeof ov.avg_length_of_stay_delta === 'number') {
        rec.avg_length_of_stay_days = round2(clamp(rec.avg_length_of_stay_days + ov.avg_length_of_stay_delta, 1.5, 20));
      }
      if (typeof ov.readmission_30d_delta === 'number') {
        rec.readmission_30d_pct = round1(clamp(rec.readmission_30d_pct + ov.readmission_30d_delta, 2, 40));
      }
      if (typeof ov.health_spend_per_capita_usd === 'number') {
        rec.health_spend_per_capita_usd = Math.max(20, Math.round(ov.health_spend_per_capita_usd));
      }
    }
    for (const wf of clonedWorkforce) {
      const ov = byCountry.get(wf.country);
      if (!ov) continue;
      if (typeof ov.vacancy_rate_delta === 'number') {
        wf.vacancy_rate_pct = round1(clamp(wf.vacancy_rate_pct + ov.vacancy_rate_delta, 0.5, 45));
      }
      if (typeof ov.burnout_index_delta === 'number') {
        wf.burnout_index = round1(clamp(wf.burnout_index + ov.burnout_index_delta, 5, 100));
      }
    }
  }

  if (payload.quarterly_capacity && payload.quarterly_capacity.length > 0) {
    const qLookup = new Map<string, Partial<QuarterlyCapacityRecord>>();
    for (const item of payload.quarterly_capacity) {
      if (item.region_id && item.quarter) {
        qLookup.set(`${item.region_id}::${item.quarter}`, item);
      } else if (item.country && item.quarter) {
        qLookup.set(`COUNTRY::${item.country}::${item.quarter}`, item);
      }
    }
    for (const rec of clonedQuarterly) {
      const direct = qLookup.get(`${rec.region_id}::${rec.quarter}`) ?? qLookup.get(`COUNTRY::${rec.country}::${rec.quarter}`);
      if (!direct) continue;
      if (typeof direct.icu_occupancy_pct === 'number') rec.icu_occupancy_pct = round1(direct.icu_occupancy_pct);
      if (typeof direct.ed_4hr_pct === 'number') rec.ed_4hr_pct = round1(direct.ed_4hr_pct);
      if (typeof direct.elective_wait_weeks === 'number') rec.elective_wait_weeks = round1(direct.elective_wait_weeks);
      if (typeof direct.avg_length_of_stay_days === 'number') rec.avg_length_of_stay_days = round2(direct.avg_length_of_stay_days);
      if (typeof direct.readmission_30d_pct === 'number') rec.readmission_30d_pct = round1(direct.readmission_30d_pct);
      if (typeof direct.health_spend_per_capita_usd === 'number') rec.health_spend_per_capita_usd = Math.round(direct.health_spend_per_capita_usd);
    }
  }

  if (payload.workforce_annual && payload.workforce_annual.length > 0) {
    const wLookup = new Map<string, Partial<WorkforceAnnualRecord>>();
    for (const item of payload.workforce_annual) {
      if (item.region_id && item.year) {
        wLookup.set(`${item.region_id}::${item.year}`, item);
      } else if (item.country && item.year) {
        wLookup.set(`COUNTRY::${item.country}::${item.year}`, item);
      }
    }
    for (const wf of clonedWorkforce) {
      const direct = wLookup.get(`${wf.region_id}::${wf.year}`) ?? wLookup.get(`COUNTRY::${wf.country}::${wf.year}`);
      if (!direct) continue;
      if (typeof direct.vacancy_rate_pct === 'number') wf.vacancy_rate_pct = round1(direct.vacancy_rate_pct);
      if (typeof direct.burnout_index === 'number') wf.burnout_index = round1(direct.burnout_index);
    }
  }

  if (payload.disease_burden && payload.disease_burden.length > 0) {
    const dLookup = new Map<string, Partial<DiseaseBurdenRecord>>();
    for (const item of payload.disease_burden) {
      if (item.who_region && item.income_group && item.year) {
        dLookup.set(`${item.who_region}::${item.income_group}::${item.year}`, item);
      }
    }
    for (const db of clonedDisease) {
      const direct = dLookup.get(`${db.who_region}::${db.income_group}::${db.year}`);
      if (!direct) continue;
      if (typeof direct.cvd_prevalence_pct === 'number') db.cvd_prevalence_pct = round1(direct.cvd_prevalence_pct);
      if (typeof direct.diabetes_prevalence_pct === 'number') db.diabetes_prevalence_pct = round1(direct.diabetes_prevalence_pct);
      if (typeof direct.cancer_incidence_per_100k === 'number') db.cancer_incidence_per_100k = Math.round(direct.cancer_incidence_per_100k);
    }
  }

  return {
    regions: baseline.regions,
    quarterly_capacity: clonedQuarterly,
    workforce_annual: clonedWorkforce,
    disease_burden: clonedDisease,
    metadata: {
      ...baseline.metadata,
      is_override_active: true,
      source_label: payload.source_label || "Grace's EDA Override Active",
      updated_at: payload.updated_at || new Date().toISOString(),
    },
  };
}

export function filterDataset(dataset: GeneratedHealthDataset, filters: FilterState) {
  const matchingRegions = dataset.regions.filter((r) => {
    if (filters.country !== 'ALL' && r.country !== filters.country) return false;
    if (filters.whoRegion !== 'ALL' && r.who_region !== filters.whoRegion) return false;
    if (filters.incomeGroup !== 'ALL' && r.income_group !== filters.incomeGroup) return false;
    return true;
  });

  const regionIds = new Set(matchingRegions.map((r) => r.region_id));
  const countrySet = new Set(matchingRegions.map((r) => r.country));

  const quarterly = dataset.quarterly_capacity.filter((q) => {
    if (!regionIds.has(q.region_id)) return false;
    if (filters.phase !== 'ALL' && q.phase !== filters.phase) return false;
    return true;
  });

  const workforce = dataset.workforce_annual.filter((w) => {
    if (!regionIds.has(w.region_id)) return false;
    if (filters.phase !== 'ALL' && w.phase !== filters.phase) return false;
    return true;
  });

  const disease = dataset.disease_burden.filter((d) => {
    if (filters.whoRegion !== 'ALL' && d.who_region !== filters.whoRegion) return false;
    if (filters.incomeGroup !== 'ALL' && d.income_group !== filters.incomeGroup) return false;
    if (filters.country !== 'ALL') {
      const c = COUNTRIES_32.find((item) => item.name === filters.country);
      if (c && (d.who_region !== c.who_region || d.income_group !== c.income_group)) return false;
    }
    return true;
  });

  return {
    matchingRegions,
    matchingCountriesCount: countrySet.size,
    quarterly,
    workforce,
    disease,
  };
}

export function classifyStrain(icuPct: number, ed4hrPct: number, electiveWeeks: number): StrainStatus {
  if (icuPct >= 86 || ed4hrPct < 74 || electiveWeeks >= 14.5) return 'Critical Strain';
  if (icuPct >= 79 || ed4hrPct < 81 || electiveWeeks >= 10.5) return 'Elevated Watch';
  return 'Nominal';
}

export function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((acc, n) => acc + n, 0) / nums.length;
}

export function runWasteCapacitySimulation(
  quarterly: QuarterlyCapacityRecord[],
  workforce: WorkforceAnnualRecord[],
  inputs: SimulationInputs
): SimulationOutputs {
  const baselineAlosDays = round2(avg(quarterly.map((r) => r.avg_length_of_stay_days)) || 5.6);
  const baselineReadmissionPct = round1(avg(quarterly.map((r) => r.readmission_30d_pct)) || 13.8);
  const baselineVacancyPct = round1(avg(workforce.map((w) => w.vacancy_rate_pct)) || 8.9);
  const baselineIcuPct = round1(avg(quarterly.map((r) => r.icu_occupancy_pct)) || 81.2);
  const baselineElectiveWaitWeeks = round1(avg(quarterly.map((r) => r.elective_wait_weeks)) || 11.4);
  const baselineSpend = avg(quarterly.map((r) => r.health_spend_per_capita_usd)) || 3800;

  const alosFactor = clamp(inputs.alosReductionPct, 0, 35) / 100;
  const readmFactor = clamp(inputs.readmissionReductionPct, 0, 45) / 100;
  const vacFactor = clamp(inputs.vacancyReductionPct, 0, 50) / 100;

  // Modeled operational relationships (explicitly disclosed as scenario approximations, not causal proof)
  const projectedAlosDays = round2(baselineAlosDays * (1 - alosFactor));
  const projectedReadmissionPct = round1(baselineReadmissionPct * (1 - readmFactor));
  const projectedVacancyPct = round1(baselineVacancyPct * (1 - vacFactor));

  // Bed-days freed per 10,000 inpatient admissions:
  // Direct ALOS savings + avoided readmission bed-days
  const alosBedDaysSaved = 10000 * (baselineAlosDays - projectedAlosDays);
  const avoidedReadmissionsPer10kAdmissions = Math.round(
    10000 * ((baselineReadmissionPct - projectedReadmissionPct) / 100)
  );
  const readmissionBedDaysSaved = avoidedReadmissionsPer10kAdmissions * projectedAlosDays;
  const bedDaysFreedPer10kAdmissions = Math.round(alosBedDaysSaved + readmissionBedDaysSaved);

  // Modeled ICU relief (percentage points) & Elective Wait reduction (weeks)
  // Combines freed step-down bed flow + stabilized clinical staffing capacity
  const icuReliefPts =
    alosFactor * 16.5 + readmFactor * 7.2 + vacFactor * 8.4;
  const projectedIcuPct = round1(clamp(baselineIcuPct - icuReliefPts, 45, baselineIcuPct));

  const electiveReliefFactor = clamp(
    alosFactor * 0.55 + readmFactor * 0.25 + vacFactor * 0.42,
    0,
    0.55
  );
  const projectedElectiveWaitWeeks = round1(
    clamp(baselineElectiveWaitWeeks * (1 - electiveReliefFactor), 2.5, baselineElectiveWaitWeeks)
  );

  // SDG 12 avoidable supply & bed-day waste savings
  // Scaled conservatively to regional per-capita spend (~14% of inpatient expenditure is sensitive to excess bed-days & readmission consumables)
  const spendEfficiencyRatio = clamp(
    alosFactor * 0.19 + readmFactor * 0.12 + vacFactor * 0.08,
    0,
    0.14
  );
  const estimatedSpendEfficiencyGainPct = round1(spendEfficiencyRatio * 100);
  const estimatedWasteSavingsUsdPer100kPop = Math.round(
    baselineSpend * 100000 * spendEfficiencyRatio * 0.42
  );
  const estimatedSingleUseSupplyReductionPct = round1(
    clamp(alosFactor * 38 + readmFactor * 26, 0, 22)
  );

  return {
    baselineAlosDays,
    projectedAlosDays,
    baselineReadmissionPct,
    projectedReadmissionPct,
    baselineVacancyPct,
    projectedVacancyPct,
    baselineIcuPct,
    projectedIcuPct,
    baselineElectiveWaitWeeks,
    projectedElectiveWaitWeeks,
    bedDaysFreedPer10kAdmissions,
    avoidedReadmissionsPer10kAdmissions,
    estimatedWasteSavingsUsdPer100kPop,
    estimatedSpendEfficiencyGainPct,
    estimatedSingleUseSupplyReductionPct,
  };
}
