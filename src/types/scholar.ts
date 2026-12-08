export interface Mahasiswa {
  nim: string | number;
  nama: string;
  angkatan: number | string;
  email: string;
  github_profile: string;
}

export interface Kompetisi {
  kompetisi_id: string;
  nama_lomba: string;
  penyelenggara: string;
  tingkat: string;
  kategori: string;
  tanggal_event: string;
}

export interface TimPrestasi {
  prestasi_id: string;
  kompetisi_id: string;
  nama_tim: string;
  capaian: string;
  judul_proyek: string;
  deskripsi: string;
  repo_url: string;
  sertifikat_url: string;
  dosen_pembimbing: string;
}

export interface AnggotaTim {
  id: string;
  prestasi_id: string;
  nim: string | number;
  role: string;
}

export interface MasterJoined extends TimPrestasi {
  nama_lomba: string;
  penyelenggara: string;
  tingkat: string;
  kategori: string;
  tanggal_event: string;
}

export interface ScholarApiData {
  mahasiswa: Mahasiswa[];
  kompetisi: Kompetisi[];
  tim_prestasi: TimPrestasi[];
  anggota_tim: AnggotaTim[];
  master_joined?: MasterJoined[];
}

export interface ScholarApiResponse {
  status: string;
  updated_at?: string;
  data: ScholarApiData;
}

export interface EnrichedTeamMember {
  id: string;
  nim: string;
  nama: string;
  angkatan: number | string;
  email: string;
  github_profile: string;
  role: string;
}

export interface EnrichedPrestasi {
  prestasi_id: string;
  kompetisi_id: string;
  nama_tim: string;
  capaian: string;
  judul_proyek: string;
  deskripsi: string;
  repo_url: string;
  sertifikat_url: string;
  dosen_pembimbing: string;
  nama_lomba: string;
  penyelenggara: string;
  tingkat: string;
  kategori: string;
  tanggal_event: string;
  formattedDateWIB: string;
  yearWIB: string;
  members: EnrichedTeamMember[];
  isJuara: boolean;
}

export interface BreakdownItem {
  label: string;
  count: number;
  percentage: number;
}

export interface AdvisorStat {
  nama: string;
  totalTim: number;
  totalJuara: number;
}

export interface DashboardMetrics {
  totalKeikutsertaan: number;
  totalJuara: number;
  winRate: number;
  mahasiswaAktif: number;
  kategoriBreakdown: BreakdownItem[];
  tingkatBreakdown: BreakdownItem[];
  capaianBreakdown: BreakdownItem[];
  topAdvisors: AdvisorStat[];
}

export interface FilterState {
  query: string;
  tingkat: string;
  kategori: string;
  capaian: string;
}

export interface StudentSearchResult {
  nim: string;
  nama: string;
  angkatan: number | string;
  email: string;
  github_profile: string;
  totalKeikutsertaan: number;
  totalPenghargaan: number;
  winRate: number;
}

export interface StudentProjectItem extends EnrichedPrestasi {
  studentRole: string;
  teammates: EnrichedTeamMember[];
}

export interface StudentProfileData {
  student: StudentSearchResult;
  projects: StudentProjectItem[];
}

export type ActiveTab = 'home' | 'teams' | 'scholar';
export type DataSourceMode = 'live' | 'fallback';
