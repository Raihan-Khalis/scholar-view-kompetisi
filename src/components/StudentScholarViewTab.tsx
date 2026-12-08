import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Mail,
  Search,
  User,
} from 'lucide-react';
import type { EnrichedPrestasi, Mahasiswa } from '../types/scholar';
import { getInitials, getStudentProfile, searchStudents } from '../utils/scholarLogic';
import { CapaianBadge } from './CapaianBadge';

interface StudentScholarViewTabProps {
  mahasiswa: Mahasiswa[];
  records: EnrichedPrestasi[];
  selectedNim: string;
  isLoading: boolean;
  onSelectStudent: (nim: string) => void;
}

export function StudentScholarViewTab({
  mahasiswa,
  records,
  selectedNim,
  isLoading,
  onSelectStudent,
}: StudentScholarViewTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const allStudents = useMemo(
    () => searchStudents(mahasiswa, '', records),
    [mahasiswa, records]
  );

  const filteredSuggestions = useMemo(
    () => searchStudents(mahasiswa, searchQuery, records),
    [mahasiswa, searchQuery, records]
  );

  const activeNim = useMemo(() => {
    if (selectedNim && allStudents.some((s) => s.nim === String(selectedNim))) {
      return String(selectedNim);
    }
    return allStudents[0]?.nim ?? '';
  }, [selectedNim, allStudents]);

  const profile = useMemo(
    () => (activeNim ? getStudentProfile(activeNim, mahasiswa, records) : null),
    [activeNim, mahasiswa, records]
  );

  if (isLoading && records.length === 0) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-14 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Student Selector & Autocomplete Search */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="scholar-student-search" className="sr-only">
              Cari NIM atau Nama Mahasiswa untuk melihat Scholar View
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="scholar-student-search"
              type="search"
              value={searchQuery}
              onFocus={() => setIsDropdownOpen(true)}
              onBlur={() => setTimeout(() => setIsDropdownOpen(false), 180)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsDropdownOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredSuggestions.length > 0) {
                  e.preventDefault();
                  onSelectStudent(filteredSuggestions[0].nim);
                  setSearchQuery('');
                  setIsDropdownOpen(false);
                }
              }}
              placeholder="Ganti profil mahasiswa: ketik NIM atau Nama..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />

            {isDropdownOpen && (
              <div
                role="listbox"
                aria-label="Pilih profil mahasiswa"
                className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg"
              >
                {filteredSuggestions.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-500">
                    Mahasiswa tidak ditemukan.
                  </div>
                ) : (
                  filteredSuggestions.map((s) => (
                    <button
                      key={s.nim}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelectStudent(s.nim);
                        setSearchQuery('');
                        setIsDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-left text-xs transition-colors last:border-b-0 hover:bg-blue-50/70 ${
                        s.nim === activeNim ? 'bg-blue-50/50 font-semibold' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-900">{s.nama}</div>
                        <div className="font-mono text-slate-500 tabular-nums">
                          {s.nim} · Angkatan {s.angkatan}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-blue-800 tabular-nums">
                        {s.totalKeikutsertaan} proyek
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Quick Select Dropdown */}
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2 min-w-0">
            <label htmlFor="quick-student-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Pilih Mahasiswa:
            </label>
            <select
              id="quick-student-select"
              value={activeNim}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="w-full min-w-0 sm:w-auto sm:max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              {allStudents.map((s) => (
                <option key={s.nim} value={s.nim}>
                  {s.nama} ({s.nim})
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {!profile ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada profil mahasiswa yang dipilih.
        </div>
      ) : (
        <>
          {/* Google Scholar Style Profile Header */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {/* Initials Avatar */}
                <div
                  aria-hidden="true"
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-900 font-display text-2xl font-bold tracking-tight text-white"
                >
                  {getInitials(profile.student.nama)}
                </div>

                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {profile.student.nama}
                  </h1>
                  <p className="mt-1 text-sm font-medium text-blue-800">
                    Program Studi Computer Science
                  </p>

                  {/* Unboxed academic metadata */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="font-mono font-medium text-slate-800 tabular-nums">
                      NIM {profile.student.nim}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Angkatan {profile.student.angkatan}</span>
                    {profile.student.email && (
                      <>
                        <span aria-hidden="true">·</span>
                        <a
                          href={`mailto:${profile.student.email}`}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-800 hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>{profile.student.email}</span>
                        </a>
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {profile.student.github_profile ? (
                      <a
                        href={profile.student.github_profile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                      >
                        <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Profil GitHub</span>
                        <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">Profil GitHub belum ditautkan</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Individual Citation-Style Stats Box (Google Scholar inspired) */}
              <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70 lg:min-w-[340px]">
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <div className="text-[11px] sm:text-xs text-slate-500">Keikutsertaan</div>
                  <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                    {profile.student.totalKeikutsertaan}
                  </div>
                </div>
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <div className="text-[11px] sm:text-xs text-slate-500">Penghargaan</div>
                  <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-blue-800 tabular-nums">
                    {profile.student.totalPenghargaan}
                  </div>
                </div>
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <div className="text-[11px] sm:text-xs text-slate-500">Win Rate</div>
                  <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                    {profile.student.winRate}%
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Google Scholar Style Project Portfolio List */}
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4.5 w-4.5 text-blue-800" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Portofolio Proyek &amp; Karya Kompetisi
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {profile.projects.length} karya tercatat
              </span>
            </div>

            {profile.projects.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Mahasiswa ini belum memiliki catatan proyek kompetisi.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {profile.projects.map((project) => (
                  <article key={project.prestasi_id} className="p-6 transition-colors hover:bg-slate-50/40">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="font-display text-lg font-bold tracking-tight text-blue-900 leading-snug">
                          {project.judul_proyek}
                        </h3>

                        {/* Competition metadata line (clean unboxed text with separators) */}
                        <p className="text-sm text-slate-700">
                          <span className="font-medium text-slate-900">{project.nama_lomba}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{project.penyelenggara}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{project.kategori}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            {project.formattedDateWIB}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <CapaianBadge capaian={project.capaian} />
                        <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap">
                          Tingkat {project.tingkat}
                        </span>
                      </div>
                    </div>

                    {/* Technical Solution Description */}
                    {project.deskripsi && (
                      <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-600">
                        {project.deskripsi}
                      </p>
                    )}

                    {/* Role, Team, Advisor Details */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5 text-slate-800">
                        <User className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                        <span>
                          Peran: <strong className="font-semibold">{project.studentRole}</strong>
                        </span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Tim: <strong className="font-medium text-slate-800">{project.nama_tim}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>Pembimbing: {project.dosen_pembimbing}</span>
                      </span>
                    </div>

                    {/* Clickable Teammates + Action Buttons */}
                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 text-xs text-slate-500">Rekan satu tim:</span>
                        {project.teammates.length === 0 ? (
                          <span className="text-xs text-slate-400">Kompetisi individu / tunggal</span>
                        ) : (
                          project.teammates.map((mate) => (
                            <button
                              key={`${project.prestasi_id}-mate-${mate.nim}`}
                              type="button"
                              onClick={() => onSelectStudent(mate.nim)}
                              className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-blue-900 transition-colors hover:border-blue-400 hover:bg-blue-100"
                            >
                              <span className="font-mono text-[11px] text-blue-700 tabular-nums">
                                {mate.nim}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{mate.nama}</span>
                            </button>
                          ))
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {project.repo_url && (
                          <a
                            href={project.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 hover:border-slate-400 whitespace-nowrap"
                          >
                            <GitBranch className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                            <span>Lihat Repositori</span>
                            <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          </a>
                        )}
                        {project.sertifikat_url && (
                          <a
                            href={project.sertifikat_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-900 whitespace-nowrap"
                          >
                            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Bukti Sertifikat</span>
                            <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
