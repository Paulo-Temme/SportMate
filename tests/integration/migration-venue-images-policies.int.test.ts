// Statische Prüfung von Migration 0008: Upload und Löschen von Hallenbildern prüfen den Ordner der Datei, nicht den Hallennamen (BUG-11, F-61).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(join(process.cwd(), 'supabase', 'migrations', '0008_venue_images.sql'), 'utf8')
  .replace(/--.*$/gm, '')
  .toLowerCase();

function readPolicy(policyName: string): string {
  return sql.match(new RegExp(`create policy ${policyName}\\s[^;]*;`))?.[0] ?? '';
}

describe('BUG-11: Ordnerprüfung der Hallenbilder in storage.objects', () => {
  it.each(['venue_images_objects_insert_operator', 'venue_images_objects_delete_operator'])(
    'BUG-11: %s nutzt den qualifizierten Spaltennamen objects.name',
    (policyName) => {
      expect(readPolicy(policyName)).toMatch(/storage\.foldername\(\s*objects\.name\s*\)/);
    },
  );

  it('BUG-11: nirgends steht ein unqualifiziertes foldername(name), das Postgres als venues.name auflöst', () => {
    expect(sql).not.toMatch(/foldername\(\s*name\s*\)/);
  });
});
