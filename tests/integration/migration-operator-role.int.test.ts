// Statische Prüfung der Migrationen: Die Betreiberrolle kann sich niemand selbst geben (F-42 AK4).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const migrationsDir = join(process.cwd(), 'supabase', 'migrations');
const migrations = readdirSync(migrationsDir)
  .filter((name) => name.endsWith('.sql'))
  .map((name) => ({ name, sql: readFileSync(join(migrationsDir, name), 'utf8').toLowerCase() }));

describe('F-42 AK4: keine Selbstvergabe der Betreiberrolle in den Migrationen', () => {
  it('F-42 AK4: es gibt keine Funktion, mit der ein Konto seine eigene Rolle setzt', () => {
    expect(migrations.length).toBeGreaterThan(0);
    for (const { name, sql } of migrations) {
      expect(sql, name).not.toContain('set_operator_role');
    }
  });

  it('F-42 AK4: is_operator ist für angemeldete Konten nicht per update änderbar', () => {
    for (const { name, sql } of migrations) {
      expect(sql, name).not.toMatch(/grant\s+update\s*\([^)]*is_operator/);
      expect(sql, name).not.toMatch(/grant\s+update\s+on\s+(table\s+)?public\.profiles\s+to/);
    }
  });
});
