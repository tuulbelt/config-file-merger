#!/usr/bin/env node --import tsx
/**
 * Config File Merger Benchmarks
 *
 * Measures performance of core operations using tatami-ng for statistical rigor.
 *
 * Run: npm run bench
 *
 * See: /docs/BENCHMARKING_STANDARDS.md
 */

import { bench, baseline, group, run } from 'tatami-ng';
import { mergeConfig, ConfigSource } from '../src/index.ts';

// Prevent dead code elimination
let result: any;

// Sample configurations for benchmarking
const smallConfig = { port: 3000, host: 'localhost' };
const mediumConfig = {
  server: { port: 3000, host: 'localhost', ssl: true },
  database: { url: 'postgres://localhost:5432/db', pool: 10 },
  cache: { enabled: true, ttl: 3600, prefix: 'app' },
  logging: { level: 'info', format: 'json', file: '/var/log/app.log' },
};
const largeConfig = {
  ...mediumConfig,
  features: Array.from({ length: 50 }, (_, i) => ({ id: i, enabled: i % 2 === 0 })),
  routes: Array.from({ length: 100 }, (_, i) => ({ path: `/api/v${i}`, handler: `handler${i}` })),
};

// ============================================================================
// Core Operations Benchmarks
// ============================================================================

group('Config Merging', () => {
  baseline('merge: small config (2 keys)', () => {
    result = mergeConfig([
      { source: 'default' as ConfigSource, values: smallConfig },
    ]);
  });

  bench('merge: medium config (4 nested objects)', () => {
    result = mergeConfig([
      { source: 'default' as ConfigSource, values: mediumConfig },
    ]);
  });

  bench('merge: large config (150+ keys)', () => {
    result = mergeConfig([
      { source: 'default' as ConfigSource, values: largeConfig },
    ]);
  });
});

group('Multi-Source Merging', () => {
  baseline('merge: 2 sources', () => {
    result = mergeConfig([
      { source: 'default' as ConfigSource, values: smallConfig },
      { source: 'file' as ConfigSource, values: { port: 8080 } },
    ]);
  });

  bench('merge: 3 sources with override', () => {
    result = mergeConfig([
      { source: 'default' as ConfigSource, values: smallConfig },
      { source: 'file' as ConfigSource, values: { port: 8080 } },
      { source: 'env' as ConfigSource, values: { host: '0.0.0.0' } },
    ]);
  });

  bench('merge: 4 sources with deep nesting', () => {
    result = mergeConfig([
      { source: 'default' as ConfigSource, values: mediumConfig },
      { source: 'file' as ConfigSource, values: { server: { port: 8080 } } },
      { source: 'env' as ConfigSource, values: { database: { pool: 20 } } },
      { source: 'cli' as ConfigSource, values: { logging: { level: 'debug' } } },
    ]);
  });
});

// ============================================================================
// Run Benchmarks
// ============================================================================

await run({
  units: false,
  silent: false,
  json: false,
});
