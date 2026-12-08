import { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, Globe, Search, Trophy, Users } from 'lucide-react';
import type { DashboardMetrics, EnrichedPrestasi, Mahasiswa } from '../types/scholar';
import { getInitials, searchStudents } from '../utils/scholarLogic';

interface HomeDashboardTabProps {
  metrics: DashboardMetrics;
  mahasiswa: Mahasiswa[];
  records: EnrichedPrestasi[];
  isLoading: boolean;
  onSelectStudent: (nim: string) => void;
  onNavigateToTeams: () => void;
}

const CATEGORY_COLORS = [
  'bg-blue-700',
  'bg-indigo-600',
  'bg-sky-600',
  'bg-slate-600',
  'bg-blue-500',
];

const TIER_COLORS: Record<string, string> = {
  Internasional: 'bg-indigo-700',
  Nasional: 'bg-blue-600',
  Lokal: 'bg-slate-500',
};

export function HomeDashboardTab({
  metrics,
  mahasiswa,
  records,
  isLoading,
  onSelectStudent,
  onNavigateToTeams,
}: HomeDashboardTabProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const matchingStudents = useMemo(
    () => searchStudents(mahasiswa, heroQuery, records),
    [mahasiswa, heroQuery, records]
  );

  const quickStudents = useMemo(
    () => searchStudents(mahasiswa, '', records).slice(0, 3),
    [mahasiswa, records]
  );

  if (isLoading && records.length === 0) {
    return (
      <div className="space-y-8" aria-busy="true" aria-label="Memuat ringkasan dashboard">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <div className="h-7 w-72 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
          <div className="mt-6 h-12 w-full max-w-2xl animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
              <div className="mt-3 h-8 w-20 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero & Direct Scholar Search */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wide text-blue-800">
            Program Studi Computer Science · Sistem Pelacakan Kompetisi &amp; Portofolio
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Direktori Prestasi &amp; Portofolio Akademik Mahasiswa
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Telusuri rekam jejak kompetisi, capaian kejuaraan, serta karya repositori publik mahasiswa berdasarkan NIM atau nama lengkap dalam tampilan Scholar View.
          </p>

          {/* Hero Search Bar */}
          <div className="relative mt-6">
            <label htmlFor="hero-student-search" className="sr-only">
              Cari mahasiswa berdasarkan NIM atau Nama
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="hero-student-search"
                type="search"
                value={heroQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onBlur={() => {
                  setTimeout(() => setIsDropdownOpen(false), 180);
                }}
                onChange={(e) => {
                  setHeroQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && matchingStudents.length > 0) {
                    e.preventDefault();
                    onSelectStudent(matchingStudents[0].nim);
                  }
                }}
                placeholder="Cari NIM atau nama mahasiswa (mis. 2301841201 atau Alya Putri)..."
                className="w-full rounded-lg border border-slate-300 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            {isDropdownOpen && (
              <div
                role="listbox"
                aria-label="Hasil pencarian mahasiswa"
                className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg"
              >
                {matchingStudents.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-slate-500">
                    Tidak ada mahasiswa yang cocok dengan &ldquo;{heroQuery}&rdquo;.
                  </div>
                ) : (
                  matchingStudents.map((student) => (
                    <button
                      key={student.nim}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelectStudent(student.nim);
                      }}
                      className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-blue-50/60"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-900">
                          {getInitials(student.nama)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-900">
                            {student.nama}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums">{student.nim}</span>
                            <span aria-hidden="true">·</span>
                            <span>Angkatan {student.angkatan}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-xs text-slate-600 tabular-nums">
                        <span>{student.totalKeikutsertaan} Lomba</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-800">
                          {student.totalPenghargaan} Juara
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {quickStudents.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span>Akses cepat profil:</span>
              {quickStudents.map((student) => (
                <button
                  key={student.nim}
                  type="button"
                  onClick={() => onSelectStudent(student.nim)}
                  className="font-medium text-blue-700 hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xs"
                >
                  {student.nama} ({student.nim})
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan indikator utama">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Total Keikutsertaan</span>
              <BarChart3 className="h-4 w-4 text-blue-700" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metrics.totalKeikutsertaan}
            </p>
            <p className="mt-1 text-xs text-slate-500">Tim kompetisi terdaftar</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Total Juara</span>
              <Trophy className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metrics.totalJuara}
            </p>
            <p className="mt-1 text-xs text-slate-500">Juara 1, 2, 3 &amp; Harapan</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Win Rate</span>
              <Globe className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metrics.winRate}%
            </p>
            <p className="mt-1 text-xs text-slate-500">Rasio tim meraih podium</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Mahasiswa Aktif</span>
              <Users className="h-4 w-4 text-slate-600" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metrics.mahasiswaAktif}
            </p>
            <p className="mt-1 text-xs text-slate-500">Berpartisipasi dalam lomba</p>
          </div>
        </div>
      </section>

      {/* Distribution Visualizations */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Distribution Bar Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Distribusi Kategori Kompetisi
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Proporsi partisipasi tim berdasarkan bidang keahlian Computer Science
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateToTeams}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap shrink-0"
            >
              Lihat Tabel Lengkap
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {metrics.kategoriBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada data kategori.</p>
            ) : (
              metrics.kategoriBreakdown.map((item, idx) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{item.label}</span>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {item.count} tim ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                      }`}
                      style={{ width: `${Math.max(item.percentage, 6)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tier Breakdown & Top Advisors */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Sebaran Tingkat Lomba
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Cakupan kompetisi Lokal, Nasional, dan Internasional
            </p>
          </div>

          <div className="mt-5 space-y-3.5">
            {metrics.tingkatBreakdown.map((tier) => (
              <div key={tier.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{tier.label}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {tier.count} tim ({tier.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      TIER_COLORS[tier.label] ?? 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.max(tier.percentage, 6)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Dosen Pembimbing Aktif
            </h3>
            <div className="mt-3 divide-y divide-slate-100">
              {metrics.topAdvisors.slice(0, 4).map((adv) => (
                <div
                  key={adv.nama}
                  className="flex items-center justify-between gap-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-slate-800">{adv.nama}</span>
                  <span className="shrink-0 font-mono text-slate-600 tabular-nums">
                    {adv.totalTim} tim · {adv.totalJuara} juara
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
