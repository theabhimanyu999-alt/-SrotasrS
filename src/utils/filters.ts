import { TestItem, PackageItem, DoctorItem } from '../data/dataService';

export function filterTestsByCategory(tests: TestItem[], category: string | null): TestItem[] {
  if (!category || category === 'All') return tests;
  return tests.filter((t) => t.category.toLowerCase() === category.toLowerCase());
}

export function filterPackagesByConcern(packages: PackageItem[], concern: string | null): PackageItem[] {
  if (!concern || concern === 'All') return packages;
  const cLower = concern.toLowerCase();
  return packages.filter(
    (p) =>
      p.concerns.some((c) => c.toLowerCase() === cLower) ||
      p.tile.toLowerCase().includes(cLower) ||
      (p.carePlan || '').toLowerCase().includes(cLower)
  );
}

export function filterDoctorsBySpecialty(doctors: DoctorItem[], specialty: string | null): DoctorItem[] {
  if (!specialty || specialty === 'All') return doctors;
  return doctors.filter((d) => d.specialty.toLowerCase() === specialty.toLowerCase());
}
