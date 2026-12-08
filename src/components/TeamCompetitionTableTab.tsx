import { useMemo, useState } from 'react';
import { RotateCcw, Search, UserCheck } from 'lucide-react';
import type { EnrichedPrestasi, FilterState } from '../types/scholar';
import { filterPrestasiRecords, getUniqueFilterOptions } from '../utils/scholarLogic';
import { CapaianBadge } from './CapaianBadge';

interface TeamCompetitionTableTabProps {
  records: EnrichedPrestasi[];
  isLoading: boolean;
  onSelectStudent: (nim: string) => void;
}

const INITIAL_FILTERS: FilterState = {
  query: '',
  tingkat: 'all',
  kategori: 'all',
  capaian: 'all',
};

export function TeamCompetitionTableTab({
  records,
  isLoading,
  onSelectStudent,
}: TeamCompetitionTableTabProps) {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  const { tingkatOptions, kategoriOptions, capaianOptions } = useMemo(
    () => getUniqueFilterOptions(records),
    [records]
  );

  const filteredRecords = useMemo(
    () => filterPrestasiRecords(records, filters),
    [records, filters]
  );

  const hasActiveFilter =
    filters.query.trim() !== '' ||
    filters.tingkat !== 'all' ||
    filters.kategori !== 'all' ||
    filters.capaian !== 'all';

  if (isLoading && records.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6" aria-busy="true">
        <div className="h-6 w-56 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-10 w-full animate-pulse rounded bg-slate-100" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 w-full animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Intro & Filter Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Data Tim &amp; Kompetisi
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Rekapitulasi keikutsertaan tim, capaian prestasi, dosen pembimbing, dan anggota tim. Klik nama mahasiswa untuk membuka profil Scholar View.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            Menampilkan {filteredRecords.length} dari {records.length} entri
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <label htmlFor="table-search-input" className="sr-only">
              Cari lomba, tim, proyek, anggota, atau dosen pembimbing
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="table-search-input"
              type="search"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="Cari lomba, tim, proyek, NIM, mahasiswa, dosen..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-tingkat" className="sr-only">
              Filter Tingkat Kompetisi
            </label>
            <select
              id="filter-tingkat"
              value={filters.tingkat}
              onChange={(e) => setFilters((prev) => ({ ...prev, tingkat: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="all">Semua Tingkat</option>
              {tingkatOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-kategori" className="sr-only">
              Filter Kategori Kompetisi
            </label>
            <select
              id="filter-kategori"
              value={filters.kategori}
              onChange={(e) => setFilters((prev) => ({ ...prev, kategori: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="all">Semua Kategori</option>
              {kategoriOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <label htmlFor="filter-capaian" className="sr-only">
              Filter Capaian Prestasi
            </label>
            <select
              id="filter-capaian"
              value={filters.capaian}
              onChange={(e) => setFilters((prev) => ({ ...prev, capaian: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="all">Semua Capaian</option>
              {capaianOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                title="Reset semua filter"
                aria-label="Reset semua filter"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Empty State */}
      {filteredRecords.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            Tidak ada data kompetisi yang sesuai
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah kata kunci pencarian atau atur ulang filter tingkat, kategori, dan capaian.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => setFilters(INITIAL_FILTERS)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Data Table */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th scope="col" className="px-4 py-3.5">
                      Nama Lomba &amp; Proyek
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Penyelenggara
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Tingkat
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Tanggal (WIB)
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Tim &amp; Capaian
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Anggota Tim
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Dosen Pembimbing
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRecords.map((row) => (
                    <tr
                      key={row.prestasi_id}
                      className="align-top transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-4 max-w-[260px]">
                        <div className="font-semibold text-slate-900 leading-snug">
                          {row.nama_lomba}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          <span>{row.kategori}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="text-slate-700 font-medium">{row.judul_proyek}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-700 max-w-[170px]">
                        {row.penyelenggara}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {row.tingkat}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {row.formattedDateWIB}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 text-xs mb-1.5">
                          {row.nama_tim}
                        </div>
                        <CapaianBadge capaian={row.capaian} />
                      </td>
                      <td className="px-4 py-4 min-w-[230px]">
                        <div className="flex flex-wrap gap-1.5">
                          {row.members.map((member) => (
                            <button
                              key={`${row.prestasi_id}-${member.nim}`}
                              type="button"
                              onClick={() => onSelectStudent(member.nim)}
                              title={`Buka Scholar View ${member.nama}`}
                              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs text-blue-900 transition-colors hover:border-blue-400 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            >
                              <UserCheck className="h-3 w-3 text-blue-700 shrink-0" aria-hidden="true" />
                              <span className="font-mono text-[11px] text-blue-700 tabular-nums">
                                {member.nim}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium">{member.nama}</span>
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-700 max-w-[180px]">
                        {row.dosen_pembimbing}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Card View */}
          <div className="space-y-4 lg:hidden">
            {filteredRecords.map((row) => (
              <article
                key={row.prestasi_id}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-bold text-slate-900 leading-snug">
                      {row.nama_lomba}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      <span>{row.penyelenggara}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{row.tingkat}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{row.kategori}</span>
                    </p>
                  </div>
                  <CapaianBadge capaian={row.capaian} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>
                    Tim: <strong className="text-slate-900">{row.nama_tim}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Proyek: <strong className="text-slate-800">{row.judul_proyek}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{row.formattedDateWIB}</span>
                </div>

                <div className="mt-3 text-xs text-slate-600">
                  Pembimbing: <span className="font-medium text-slate-800">{row.dosen_pembimbing}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {row.members.map((member) => (
                    <button
                      key={`${row.prestasi_id}-m-${member.nim}`}
                      type="button"
                      onClick={() => onSelectStudent(member.nim)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs text-blue-900 transition-colors hover:bg-blue-100"
                    >
                      <span className="font-mono text-[11px] text-blue-700 tabular-nums">
                        {member.nim}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium">{member.nama}</span>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
