import { TestItem, PackageItem, DoctorItem } from '../data/dataService';

/**
 * Search catalogue across name, alsoKnownAs, concerns, organs, lifestyle, category, and tile.
 */
export function searchCatalogue(query: string, tests: TestItem[], packages: PackageItem[]) {
  const clean = query.trim().toLowerCase();
  if (!clean) return { tests: [], packages: [] };

  const matchedTests = tests.filter(
    (t) =>
      t.name.toLowerCase().includes(clean) ||
      t.category.toLowerCase().includes(clean) ||
      t.tile.toLowerCase().includes(clean) ||
      (t.alsoKnownAs || []).some((a) => a.toLowerCase().includes(clean)) ||
      (t.concerns || []).some((c) => c.toLowerCase().includes(clean)) ||
      (t.organs || []).some((o) => o.toLowerCase().includes(clean)) ||
      (t.lifestyle || []).some((l) => l.toLowerCase().includes(clean))
  );

  const matchedPackages = packages.filter(
    (p) =>
      p.name.toLowerCase().includes(clean) ||
      p.tile.toLowerCase().includes(clean) ||
      (p.fullBodyTier || '').toLowerCase().includes(clean) ||
      (p.carePlan || '').toLowerCase().includes(clean) ||
      (p.whoFor || '').toLowerCase().includes(clean) ||
      (p.concerns || []).some((c) => c.toLowerCase().includes(clean)) ||
      (p.organs || []).some((o) => o.toLowerCase().includes(clean)) ||
      (p.lifestyle || []).some((l) => l.toLowerCase().includes(clean))
  );

  return { tests: matchedTests, packages: matchedPackages };
}

export function searchDoctors(query: string, doctors: DoctorItem[]) {
  const clean = query.trim().toLowerCase();
  if (!clean) return doctors;

  return doctors.filter(
    (d) =>
      d.name.toLowerCase().includes(clean) ||
      d.specialty.toLowerCase().includes(clean) ||
      d.clinic.toLowerCase().includes(clean) ||
      d.metro.toLowerCase().includes(clean)
  );
}
