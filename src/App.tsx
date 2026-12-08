import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Database } from 'lucide-react';
import { Header } from './components/Header';
import { HomeDashboardTab } from './components/HomeDashboardTab';
import { StudentScholarViewTab } from './components/StudentScholarViewTab';
import { TeamCompetitionTableTab } from './components/TeamCompetitionTableTab';
import { API_URL, FALLBACK_SCHOLAR_RESPONSE } from './data/fallbackData';
import type { ActiveTab, DataSourceMode, ScholarApiResponse } from './types/scholar';
import {
  computeDashboardMetrics,
  formatUpdatedAtWIB,
  normalizeScholarData,
} from './utils/scholarLogic';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedNim, setSelectedNim] = useState<string>('');
  const [rawPayload, setRawPayload] = useState<ScholarApiResponse | null>(null);
  const [sourceMode, setSourceMode] = useState<DataSourceMode>('live');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadScholarData = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = (await response.json()) as ScholarApiResponse;
      if (!json || json.status !== 'success' || !json.data) {
        throw new Error('Format respons API tidak valid');
      }

      setRawPayload(json);
      setSourceMode('live');
    } catch (err) {
      clearTimeout(timeoutId);
      const message =
        err instanceof Error ? err.message : 'Koneksi ke Google Apps Script gagal';
      setRawPayload(FALLBACK_SCHOLAR_RESPONSE);
      setSourceMode('fallback');
      setFetchError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadScholarData();
  }, [loadScholarData]);

  const { mahasiswa, records } = useMemo(() => {
    if (!rawPayload?.data) {
      return { mahasiswa: [], records: [] };
    }
    return normalizeScholarData(rawPayload.data);
  }, [rawPayload]);

  const metrics = useMemo(
    () => computeDashboardMetrics(records, mahasiswa),
    [records, mahasiswa]
  );

  const handleSelectStudent = useCallback((nim: string) => {
    setSelectedNim(String(nim));
    setActiveTab('scholar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updatedAtLabel = useMemo(
    () => formatUpdatedAtWIB(rawPayload?.updated_at),
    [rawPayload?.updated_at]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onRefresh={() => void loadScholarData()}
        isLoading={isLoading}
      />

      {/* Status & Sync Metadata Strip */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            {sourceMode === 'live' ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Live from Google Sheets</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-medium text-amber-800">
                <Database className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>Mode Data Fallback</span>
              </span>
            )}
            <span className="text-slate-500 font-mono tabular-nums">
              {isLoading ? 'Menyinkronkan data...' : `Pembaruan: ${updatedAtLabel}`}
            </span>
          </div>

          <div className="text-slate-500">
            Program Studi <strong className="font-semibold text-slate-700">Computer Science</strong>
          </div>
        </div>
      </div>

      {/* Fallback Warning Banner (only shown if API fetch failed/blocked) */}
      {sourceMode === 'fallback' && fetchError && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 sm:px-6"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                Koneksi langsung ke endpoint Google Apps Script tidak tersedia ({fetchError}). Menampilkan data demonstrasi lokal agar aplikasi tetap dapat dieksplorasi.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void loadScholarData()}
              className="shrink-0 font-semibold text-amber-900 underline hover:text-amber-950"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'home' && (
          <HomeDashboardTab
            metrics={metrics}
            mahasiswa={mahasiswa}
            records={records}
            isLoading={isLoading}
            onSelectStudent={handleSelectStudent}
            onNavigateToTeams={() => setActiveTab('teams')}
          />
        )}

        {activeTab === 'teams' && (
          <TeamCompetitionTableTab
            records={records}
            isLoading={isLoading}
            onSelectStudent={handleSelectStudent}
          />
        )}

        {activeTab === 'scholar' && (
          <StudentScholarViewTab
            mahasiswa={mahasiswa}
            records={records}
            selectedNim={selectedNim}
            isLoading={isLoading}
            onSelectStudent={handleSelectStudent}
          />
        )}
      </main>

      {/* Academic Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-medium text-slate-700">
            Scholar View — Sistem Pelacakan Kompetisi &amp; Portofolio Mahasiswa Computer Science
          </p>
          <p>
            Data tersinkronisasi langsung dengan Google Sheets Master &amp; Looker Studio.
          </p>
        </div>
      </footer>
    </div>
  );
}
