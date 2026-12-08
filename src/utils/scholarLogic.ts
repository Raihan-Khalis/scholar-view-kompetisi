import type {
  AdvisorStat,
  BreakdownItem,
  DashboardMetrics,
  EnrichedPrestasi,
  EnrichedTeamMember,
  FilterState,
  Kompetisi,
  Mahasiswa,
  ScholarApiData,
  StudentProfileData,
  StudentProjectItem,
  StudentSearchResult,
} from '../types/scholar';

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function extractWIBParts(dateInput: string): { day: number; month: number; year: number } | null {
  if (!dateInput) return null;
  const trimmed = String(dateInput).trim();
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    return {
      year: Number(dateOnlyMatch[1]),
      month: Number(dateOnlyMatch[2]),
      day: Number(dateOnlyMatch[3]),
    };
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  const parts = formatter.formatToParts(parsed);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '0');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '0');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '0');
  if (!year || !month || !day) return null;

  return { day, month, year };
}

export function formatTanggalWIB(dateInput: string): string {
  const parts = extractWIBParts(dateInput);
  if (!parts) return dateInput || '-';
  const monthName = MONTHS_ID[parts.month - 1] ?? '';
  return `${parts.day} ${monthName} ${parts.year}`;
}

export function getYearWIB(dateInput: string): string {
  const parts = extractWIBParts(dateInput);
  return parts ? String(parts.year) : '-';
}

export function formatUpdatedAtWIB(isoString?: string): string {
  if (!isoString) return 'Baru saja';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(parsed);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '0');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '0');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '0');
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const monthName = MONTHS_ID[month - 1] ?? '';
  return `${day} ${monthName} ${year}, ${hour}:${minute} WIB`;
}

export function isJuaraCapaian(capaian: string): boolean {
  const normalized = String(capaian || '').trim().toLowerCase();
  return (
    normalized.includes('juara 1') ||
    normalized.includes('juara 2') ||
    normalized.includes('juara 3') ||
    normalized.includes('harapan') ||
    normalized.includes('best') ||
    normalized.includes('winner')
  );
}

export function getInitials(name: string): string {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function normalizeScholarData(data: ScholarApiData): {
  mahasiswa: Mahasiswa[];
  records: EnrichedPrestasi[];
} {
  const mahasiswaList = Array.isArray(data.mahasiswa) ? data.mahasiswa : [];
  const kompetisiList = Array.isArray(data.kompetisi) ? data.kompetisi : [];
  const timPrestasiList = Array.isArray(data.tim_prestasi) ? data.tim_prestasi : [];
  const anggotaList = Array.isArray(data.anggota_tim) ? data.anggota_tim : [];
  const masterJoined = Array.isArray(data.master_joined) ? data.master_joined : [];

  const mahasiswaByNim = new Map<string, Mahasiswa>();
  for (const m of mahasiswaList) {
    mahasiswaByNim.set(String(m.nim).trim(), m);
  }

  const kompetisiById = new Map<string, Kompetisi>();
  for (const k of kompetisiList) {
    kompetisiById.set(String(k.kompetisi_id).trim(), k);
  }

  const baseRows =
    masterJoined.length > 0
      ? masterJoined
      : timPrestasiList.map((tp) => {
          const komp = kompetisiById.get(String(tp.kompetisi_id).trim());
          return {
            ...tp,
            nama_lomba: komp?.nama_lomba ?? 'Kompetisi Tidak Diketahui',
            penyelenggara: komp?.penyelenggara ?? '-',
            tingkat: komp?.tingkat ?? '-',
            kategori: komp?.kategori ?? '-',
            tanggal_event: komp?.tanggal_event ?? '',
          };
        });

  const records: EnrichedPrestasi[] = baseRows.map((row) => {
    const pid = String(row.prestasi_id).trim();
    const rawMembers = anggotaList.filter(
      (a) => String(a.prestasi_id).trim() === pid
    );

    const members: EnrichedTeamMember[] = rawMembers.map((a) => {
      const nimStr = String(a.nim).trim();
      const mhs = mahasiswaByNim.get(nimStr);
      return {
        id: String(a.id),
        nim: nimStr,
        nama: mhs?.nama ?? `Mahasiswa (${nimStr})`,
        angkatan: mhs?.angkatan ?? '-',
        email: mhs?.email ?? '',
        github_profile: mhs?.github_profile ?? '',
        role: a.role || 'Anggota Tim',
      };
    });

    return {
      prestasi_id: pid,
      kompetisi_id: String(row.kompetisi_id ?? '').trim(),
      nama_tim: row.nama_tim || '-',
      capaian: row.capaian || 'Finalis',
      judul_proyek: row.judul_proyek || '-',
      deskripsi: row.deskripsi || '',
      repo_url: row.repo_url || '',
      sertifikat_url: row.sertifikat_url || '',
      dosen_pembimbing: row.dosen_pembimbing || '-',
      nama_lomba: row.nama_lomba || '-',
      penyelenggara: row.penyelenggara || '-',
      tingkat: row.tingkat || '-',
      kategori: row.kategori || '-',
      tanggal_event: row.tanggal_event || '',
      formattedDateWIB: formatTanggalWIB(row.tanggal_event || ''),
      yearWIB: getYearWIB(row.tanggal_event || ''),
      members,
      isJuara: isJuaraCapaian(row.capaian || ''),
    };
  });

  records.sort((a, b) => {
    const tA = new Date(a.tanggal_event).getTime() || 0;
    const tB = new Date(b.tanggal_event).getTime() || 0;
    return tB - tA;
  });

  return {
    mahasiswa: mahasiswaList,
    records,
  };
}

function buildBreakdown(items: string[], total: number): BreakdownItem[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const label = String(item || 'Lainnya').trim() || 'Lainnya';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function computeDashboardMetrics(
  records: EnrichedPrestasi[],
  mahasiswaList: Mahasiswa[]
): DashboardMetrics {
  const totalKeikutsertaan = records.length;
  const totalJuara = records.filter((r) => r.isJuara).length;
  const winRate =
    totalKeikutsertaan > 0
      ? Math.round((totalJuara / totalKeikutsertaan) * 1000) / 10
      : 0;

  const activeNimSet = new Set<string>();
  for (const r of records) {
    for (const m of r.members) {
      activeNimSet.add(String(m.nim).trim());
    }
  }
  const mahasiswaAktif =
    activeNimSet.size > 0 ? activeNimSet.size : mahasiswaList.length;

  const kategoriBreakdown = buildBreakdown(
    records.map((r) => r.kategori),
    totalKeikutsertaan
  );
  const tingkatBreakdown = buildBreakdown(
    records.map((r) => r.tingkat),
    totalKeikutsertaan
  );
  const capaianBreakdown = buildBreakdown(
    records.map((r) => r.capaian),
    totalKeikutsertaan
  );

  const advisorMap = new Map<string, AdvisorStat>();
  for (const r of records) {
    const nama = String(r.dosen_pembimbing || '').trim();
    if (!nama || nama === '-') continue;
    const current = advisorMap.get(nama) ?? { nama, totalTim: 0, totalJuara: 0 };
    current.totalTim += 1;
    if (r.isJuara) current.totalJuara += 1;
    advisorMap.set(nama, current);
  }
  const topAdvisors = Array.from(advisorMap.values()).sort(
    (a, b) => b.totalJuara - a.totalJuara || b.totalTim - a.totalTim || a.nama.localeCompare(b.nama)
  );

  return {
    totalKeikutsertaan,
    totalJuara,
    winRate,
    mahasiswaAktif,
    kategoriBreakdown,
    tingkatBreakdown,
    capaianBreakdown,
    topAdvisors,
  };
}

export function filterPrestasiRecords(
  records: EnrichedPrestasi[],
  filters: FilterState
): EnrichedPrestasi[] {
  const q = filters.query.trim().toLowerCase();
  return records.filter((r) => {
    if (filters.tingkat !== 'all' && r.tingkat !== filters.tingkat) {
      return false;
    }
    if (filters.kategori !== 'all' && r.kategori !== filters.kategori) {
      return false;
    }
    if (filters.capaian !== 'all' && r.capaian !== filters.capaian) {
      return false;
    }
    if (q) {
      const memberText = r.members
        .map((m) => `${String(m.nim)} ${m.nama} ${m.role}`)
        .join(' ')
        .toLowerCase();
      const haystack = [
        r.nama_lomba,
        r.penyelenggara,
        r.tingkat,
        r.kategori,
        r.nama_tim,
        r.capaian,
        r.judul_proyek,
        r.dosen_pembimbing,
        memberText,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function getUniqueFilterOptions(records: EnrichedPrestasi[]): {
  tingkatOptions: string[];
  kategoriOptions: string[];
  capaianOptions: string[];
} {
  const tingkatSet = new Set<string>();
  const kategoriSet = new Set<string>();
  const capaianSet = new Set<string>();

  for (const r of records) {
    if (r.tingkat && r.tingkat !== '-') tingkatSet.add(r.tingkat);
    if (r.kategori && r.kategori !== '-') kategoriSet.add(r.kategori);
    if (r.capaian && r.capaian !== '-') capaianSet.add(r.capaian);
  }

  return {
    tingkatOptions: Array.from(tingkatSet).sort(),
    kategoriOptions: Array.from(kategoriSet).sort(),
    capaianOptions: Array.from(capaianSet).sort(),
  };
}

export function searchStudents(
  mahasiswaList: Mahasiswa[],
  query: string,
  records: EnrichedPrestasi[]
): StudentSearchResult[] {
  const q = query.trim().toLowerCase();

  const statsByNim = new Map<string, { total: number; awards: number }>();
  for (const r of records) {
    for (const m of r.members) {
      const nimKey = String(m.nim).trim();
      const curr = statsByNim.get(nimKey) ?? { total: 0, awards: 0 };
      curr.total += 1;
      if (r.isJuara) curr.awards += 1;
      statsByNim.set(nimKey, curr);
    }
  }

  return mahasiswaList
    .map((m) => {
      const nimStr = String(m.nim).trim();
      const stats = statsByNim.get(nimStr) ?? { total: 0, awards: 0 };
      const winRate =
        stats.total > 0 ? Math.round((stats.awards / stats.total) * 1000) / 10 : 0;
      return {
        nim: nimStr,
        nama: m.nama,
        angkatan: m.angkatan,
        email: m.email,
        github_profile: m.github_profile,
        totalKeikutsertaan: stats.total,
        totalPenghargaan: stats.awards,
        winRate,
      };
    })
    .filter((s) => {
      if (!q) return true;
      return (
        String(s.nim).toLowerCase().includes(q) ||
        s.nama.toLowerCase().includes(q) ||
        String(s.angkatan).toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.totalPenghargaan - a.totalPenghargaan || b.totalKeikutsertaan - a.totalKeikutsertaan || a.nama.localeCompare(b.nama));
}

export function getStudentProfile(
  nim: string,
  mahasiswaList: Mahasiswa[],
  records: EnrichedPrestasi[]
): StudentProfileData | null {
  const targetNim = String(nim).trim();
  const allStudents = searchStudents(mahasiswaList, '', records);
  const student = allStudents.find((s) => String(s.nim) === targetNim);
  if (!student) return null;

  const projects: StudentProjectItem[] = [];
  for (const r of records) {
    const memberEntry = r.members.find((m) => String(m.nim) === targetNim);
    if (!memberEntry) continue;
    const teammates = r.members.filter((m) => String(m.nim) !== targetNim);
    projects.push({
      ...r,
      studentRole: memberEntry.role,
      teammates,
    });
  }

  return {
    student,
    projects,
  };
}
