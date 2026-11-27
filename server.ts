import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  applyEdaOverride,
  buildBaselineDataset,
  filterDataset,
  runWasteCapacitySimulation,
  type GeneratedHealthDataset,
} from './src/data/syntheticDataset.ts';
import type { EdaOverridePayload, FilterState, SimulationInputs } from './src/types/healthData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baselineDataset: GeneratedHealthDataset = buildBaselineDataset();
let activeDataset: GeneratedHealthDataset = baselineDataset;

function validateOverridePayload(body: unknown): { ok: true; data: EdaOverridePayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Payload must be a JSON object.' };
  }
  const obj = body as Record<string, unknown>;
  if (typeof obj.source_label !== 'string' || obj.source_label.trim().length === 0) {
    return { ok: false, error: 'Missing required string field: source_label.' };
  }
  const hasAnySection =
    Array.isArray(obj.country_overrides) ||
    Array.isArray(obj.quarterly_capacity) ||
    Array.isArray(obj.workforce_annual) ||
    Array.isArray(obj.disease_burden);

  if (!hasAnySection) {
    return {
      ok: false,
      error:
        'Provide at least one array: country_overrides, quarterly_capacity, workforce_annual, or disease_burden.',
    };
  }

  return { ok: true, data: obj as unknown as EdaOverridePayload };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      regions: activeDataset.metadata.regions_count,
      countries: activeDataset.metadata.countries_count,
      overrideActive: activeDataset.metadata.is_override_active,
    });
  });

  app.get('/api/dataset', (_req, res) => {
    res.json(activeDataset);
  });

  app.post('/api/dataset/override', (req, res) => {
    const validation = validateOverridePayload(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }
    try {
      activeDataset = applyEdaOverride(baselineDataset, validation.data);
      res.json({
        message: 'EDA override applied.',
        metadata: activeDataset.metadata,
        dataset: activeDataset,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to apply EDA override.',
      });
    }
  });

  app.post('/api/dataset/reset', (_req, res) => {
    activeDataset = baselineDataset;
    res.json({
      message: 'Reset to placeholder synthetic baseline.',
      metadata: activeDataset.metadata,
      dataset: activeDataset,
    });
  });

  app.post('/api/simulate', (req, res) => {
    const body = req.body as { filters?: FilterState; inputs?: SimulationInputs } | undefined;
    const filters: FilterState = body?.filters ?? {
      country: 'ALL',
      whoRegion: 'ALL',
      incomeGroup: 'ALL',
      phase: 'ALL',
    };
    const inputs: SimulationInputs = {
      alosReductionPct: Number(body?.inputs?.alosReductionPct ?? 8),
      readmissionReductionPct: Number(body?.inputs?.readmissionReductionPct ?? 12),
      vacancyReductionPct: Number(body?.inputs?.vacancyReductionPct ?? 15),
    };
    const filtered = filterDataset(activeDataset, filters);
    const outputs = runWasteCapacitySimulation(filtered.quarterly, filtered.workforce, inputs);
    res.json({ outputs, matchingRegions: filtered.matchingRegions.length });
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HealthTrack SDG 12 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
