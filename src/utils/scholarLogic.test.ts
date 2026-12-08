import test from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_SCHOLAR_RESPONSE } from '../data/fallbackData';
import {
  computeDashboardMetrics,
  filterPrestasiRecords,
  formatTanggalWIB,
  getInitials,
  getStudentProfile,
  getYearWIB,
  isJuaraCapaian,
  normalizeScholarData,
  searchStudents,
} from './scholarLogic';

test('formatTanggalWIB converts UTC ISO strings to Asia/Jakarta date accurately', () => {
  assert.equal(formatTanggalWIB('2026-09-17T17:00:00.000Z'), '18 Sep 2026');
  assert.equal(getYearWIB('2026-09-17T17:00:00.000Z'), '2026');
  assert.equal(formatTanggalWIB('2026-12-31T17:00:00.000Z'), '1 Jan 2027');
  assert.equal(getYearWIB('2026-12-31T17:00:00.000Z'), '2027');
});

test('normalizeScholarData matches numeric nim against string nim reliably', () => {
  const { mahasiswa, records } = normalizeScholarData(FALLBACK_SCHOLAR_RESPONSE.data);
  assert.equal(mahasiswa.length, 6);
  assert.equal(records.length, 6);

  const neuralSpark = records.find((r) => r.prestasi_id === 'PRS-06');
  assert.ok(neuralSpark);
  assert.equal(neuralSpark.members.length, 1);
  assert.equal(neuralSpark.members[0].nim, '2401952302');
  assert.equal(neuralSpark.members[0].nama, 'Dimas Wijaya Kusuma');
});

test('isJuaraCapaian identifies Juara 1, 2, 3, and Harapan while excluding Finalis', () => {
  assert.equal(isJuaraCapaian('Juara 1'), true);
  assert.equal(isJuaraCapaian('Juara 2'), true);
  assert.equal(isJuaraCapaian('Juara 3'), true);
  assert.equal(isJuaraCapaian('Harapan'), true);
  assert.equal(isJuaraCapaian('Finalis'), false);
});

test('computeDashboardMetrics calculates KPIs, win rate, and breakdowns accurately', () => {
  const { mahasiswa, records } = normalizeScholarData(FALLBACK_SCHOLAR_RESPONSE.data);
  const metrics = computeDashboardMetrics(records, mahasiswa);

  assert.equal(metrics.totalKeikutsertaan, 6);
  assert.equal(metrics.totalJuara, 5);
  assert.equal(metrics.winRate, 83.3);
  assert.equal(metrics.mahasiswaAktif, 6);
  assert.equal(metrics.kategoriBreakdown[0].label, 'AI');
  assert.equal(metrics.kategoriBreakdown[0].count, 2);
});

test('filterPrestasiRecords filters by tingkat, kategori, capaian, and search query', () => {
  const { records } = normalizeScholarData(FALLBACK_SCHOLAR_RESPONSE.data);

  const byTier = filterPrestasiRecords(records, {
    query: '',
    tingkat: 'Internasional',
    kategori: 'all',
    capaian: 'all',
  });
  assert.equal(byTier.length, 1);
  assert.equal(byTier[0].nama_tim, 'AlgoRhythm');

  const byStudentName = filterPrestasiRecords(records, {
    query: 'Farah',
    tingkat: 'all',
    kategori: 'all',
    capaian: 'all',
  });
  assert.equal(byStudentName.length, 1);
  assert.equal(byStudentName[0].nama_tim, 'MobileForge');
});

test('searchStudents and getStudentProfile build complete Scholar View data', () => {
  const { mahasiswa, records } = normalizeScholarData(FALLBACK_SCHOLAR_RESPONSE.data);

  const matches = searchStudents(mahasiswa, '2301841201', records);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].nama, 'Alya Putri Pratama');
  assert.equal(matches[0].totalKeikutsertaan, 2);
  assert.equal(matches[0].totalPenghargaan, 1);
  assert.equal(matches[0].winRate, 50);

  const profile = getStudentProfile('2301841201', mahasiswa, records);
  assert.ok(profile);
  assert.equal(profile.projects.length, 2);
  const gemastik = profile.projects.find((p) => p.prestasi_id === 'PRS-01');
  assert.ok(gemastik);
  assert.equal(gemastik.studentRole, 'Team Leader & AI Engineer');
  assert.equal(gemastik.teammates.length, 1);
  assert.equal(gemastik.teammates[0].nama, 'Budi Santoso');
  assert.equal(getInitials('Alya Putri Pratama'), 'AP');
});
