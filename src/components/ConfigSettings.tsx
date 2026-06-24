import React, { useState, useEffect } from "react";
import { 
  Database, 
  CloudLightning, 
  Link, 
  Save, 
  CheckCircle,
  HelpCircle,
  Info,
  Copy,
  FileCode,
  Terminal,
  AlertTriangle,
  Play,
  Share2,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  LogOut,
  Chrome
} from "lucide-react";
import { googleSheetsApi } from "../lib/googleSheets";
import { googleSignIn, googleLogout, getAccessToken } from "../lib/firebaseAuth";

interface ConfigSettingsProps {
  config: { DATA_PERSISTENCE_MODE: string; GAS_WEB_APP_URL: string; SPREADSHEET_ID: string };
  onUpdateConfig: (newConfig: { DATA_PERSISTENCE_MODE: string; GAS_WEB_APP_URL: string; SPREADSHEET_ID: string }) => Promise<void>;
}

export const ConfigSettings: React.FC<ConfigSettingsProps> = ({ config, onUpdateConfig }) => {
  const [mode, setMode] = useState<string>(config.DATA_PERSISTENCE_MODE);
  const [gasUrl, setGasUrl] = useState<string>(config.GAS_WEB_APP_URL);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(config.SPREADSHEET_ID);
  
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  const [appsScriptCode, setAppsScriptCode] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [loadingCode, setLoadingCode] = useState(false);
  const [showCodeViewer, setShowCodeViewer] = useState(false);

  // Direct sheets auth & list states
  const [isGoogleAuthorized, setIsGoogleAuthorized] = useState(false);
  const [googleEmail, setGoogleEmail] = useState<string>("");
  const [loadingSheets, setLoadingSheets] = useState(false);
  const [mySpreadsheets, setMySpreadsheets] = useState<{ id: string; name: string }[]>([]);
  const [creatingSheet, setCreatingSheet] = useState(false);

  useEffect(() => {
    // Load Apps Script code template
    setLoadingCode(true);
    fetch("/api/appsscript-code")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setAppsScriptCode(res.code);
        }
      })
      .catch((err) => console.error("Gagal memuat kode Apps Script:", err))
      .finally(() => setLoadingCode(false));

    // Check if token exists on load
    checkGoogleToken();
  }, []);

  const checkGoogleToken = async () => {
    try {
      const token = await getAccessToken();
      if (token) {
        setIsGoogleAuthorized(true);
        // Load recent spreadsheets
        loadDriveSpreadsheets(token);
      } else {
        setIsGoogleAuthorized(false);
      }
    } catch {
      setIsGoogleAuthorized(false);
    }
  };

  const loadDriveSpreadsheets = async (token: string) => {
    setLoadingSheets(true);
    try {
      const files = await googleSheetsApi.listSpreadsheets(token);
      setMySpreadsheets(files);
    } catch (err: any) {
      console.error("Gagal memuat spreadsheet dari Drive:", err);
    } finally {
      setLoadingSheets(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg("");
    try {
      const result = await googleSignIn();
      if (result) {
        setIsGoogleAuthorized(true);
        setGoogleEmail(result.user.email || "Google Account");
        await loadDriveSpreadsheets(result.accessToken);
        setSuccessMsg("Berhasil terhubung dengan Google Account!");
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err: any) {
      setErrorMsg("Gagal melakukan login Google: " + err.message);
    }
  };

  const handleGoogleLogoutClick = async () => {
    await googleLogout();
    setIsGoogleAuthorized(false);
    setGoogleEmail("");
    setMySpreadsheets([]);
  };

  const handleCreateNewSheetAutomatically = async () => {
    setErrorMsg("");
    setCreatingSheet(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error("Sesi Google Anda kedaluwarsa. Silakan masuk kembali.");
      }
      const title = `Mekanik Timja SDK Biak (Auto-Sync) - ${new Date().getFullYear()}`;
      const newSheetId = await googleSheetsApi.createSpreadsheet(token, title);
      setSpreadsheetId(newSheetId);
      
      // Load spreadsheet list again
      await loadDriveSpreadsheets(token);
      
      setSuccessMsg(`Spreadsheet "${title}" berhasil dibuat secara gratis dan diintegrasi!`);
      setTimeout(() => setSuccessMsg(""), 6000);
    } catch (err: any) {
      setErrorMsg("Gagal membuat spreadsheet otomatis: " + err.message);
    } finally {
      setCreatingSheet(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      await onUpdateConfig({
        DATA_PERSISTENCE_MODE: mode,
        GAS_WEB_APP_URL: gasUrl.trim(),
        SPREADSHEET_ID: spreadsheetId.trim(),
      });
      setSuccessMsg("Konfigurasi penyimpanan database utama berhasil diperbarui!");
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (e: any) {
      setErrorMsg("Gagal memperbarui konfigurasi: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Informational banner alert */}
      <div className="p-4 rounded-xl bg-sky-50 border border-sky-100 flex gap-3 text-slate-700">
        <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-bold">Informasi Sinkronisasi Database</p>
          <p className="mt-1 leading-relaxed opacity-90 font-medium">
            Aplikasi Mekanik Timja SDK sekarang mendukung <strong>Google Sheets Direct API (Satu-Klik)</strong>! 
            Anda tidak perlu lagi mengoreksi kode Web App Apps Script, melainkan cukup masuk dengan akun Google 
            dan biarkan sistem membuat serta menyinkronkan seluruh database sheet secara langsung.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center gap-2 font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-650 shrink-0" />
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 font-bold">
          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Settings Card */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <Link className="w-5 h-5 text-sky-600" />
            Konfigurasi Database Utama
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Pilih Saluran Penyimpanan Data
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setMode("local")}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    mode === "local"
                      ? "border-sky-600 bg-sky-50/50 text-sky-900 ring-2 ring-sky-100 font-bold"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 font-semibold"
                  }`}
                >
                  <Database className={`w-6 h-6 mb-1.5 ${mode === "local" ? "text-sky-600" : "text-slate-400"}`} />
                  <span className="text-xs">Local DB</span>
                  <span className="text-[8px] mt-1 opacity-70 leading-snug">Penyimpanan internal aman & instan.</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("direct-sheet")}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    mode === "direct-sheet"
                      ? "border-emerald-600 bg-emerald-50/50 text-emerald-900 ring-2 ring-emerald-100 font-bold"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 font-semibold"
                  }`}
                >
                  <Chrome className={`w-6 h-6 mb-1.5 ${mode === "direct-sheet" ? "text-emerald-600" : "text-slate-400"}`} />
                  <span className="text-xs">Direct Sheet</span>
                  <span className="text-[8px] mt-1 opacity-70 leading-snug">Koneksi langsung, Tanpa Coding Apps Script.</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("sheet")}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    mode === "sheet"
                      ? "border-amber-600 bg-amber-50/50 text-amber-900 ring-2 ring-amber-100 font-bold"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 font-semibold"
                  }`}
                >
                  <CloudLightning className={`w-6 h-6 mb-1.5 ${mode === "sheet" ? "text-amber-600" : "text-slate-400"}`} />
                  <span className="text-xs">Apps Script</span>
                  <span className="text-[8px] mt-1 opacity-70 leading-snug">Sinkronisasi ganda via script exec URL.</span>
                </button>
              </div>
            </div>

            {/* CASE 1: DIRECT GOOGLE SHEETS API SYNC */}
            {mode === "direct-sheet" && (
              <div className="space-y-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="block text-[11px] font-black tracking-wider uppercase text-sky-850">Langkah 1: Hubungkan Akun Google</span>
                
                {!isGoogleAuthorized ? (
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow cursor-pointer transition-all active:scale-95"
                  >
                    <Chrome className="w-4 h-4" />
                    Hubungkan dengan Google Account (Drive/Sheets)
                  </button>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-semibold text-slate-700">Mekanik Direct Auth: Aktif</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleGoogleLogoutClick}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Putus Koneksi
                    </button>
                  </div>
                )}

                {isGoogleAuthorized && (
                  <div className="space-y-4 border-t border-slate-200 pt-3">
                    <span className="block text-[11px] font-black tracking-wider uppercase text-sky-850">Langkah 2: Pilih / Buat Spreadsheet</span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                      <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-800 block">Buat Otomatis</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5 leading-relaxed font-medium">Buat file Google Sheet spreadsheet kosong terstruktur baru di Google Drive Anda secara instan.</span>
                        </div>
                        <button
                          type="button"
                          disabled={creatingSheet}
                          onClick={handleCreateNewSheetAutomatically}
                          className="mt-3 w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:bg-slate-350"
                        >
                          {creatingSheet ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              Memproses...
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Buat Sheet Baru
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-800 block">Atur ID Manual</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5 leading-relaxed font-medium">Tempel ID google sheet Anda (Rangkaian karakter panjang di URL google doc sheet).</span>
                        </div>
                        <div className="mt-3">
                          <input
                            type="text"
                            value={spreadsheetId}
                            onChange={(e) => setSpreadsheetId(e.target.value)}
                            placeholder="Contoh: 1b_X9m_..."
                            className="w-full px-3 py-1 bg-slate-50 border border-slate-200 rounded text-[11px] font-mono text-slate-700 focus:outline-none focus:bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Drive spreadsheets list */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Pilih dari Drive Anda (30 Terakhir):</label>
                      {loadingSheets ? (
                        <div className="text-[10.5px] text-slate-500 italic py-2 flex items-center gap-1">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                          Memuat spreadsheet dari Google Drive...
                        </div>
                      ) : mySpreadsheets.length === 0 ? (
                        <div className="text-[10.5px] text-slate-405 italic py-1">Tidak ditemukan spreadsheet Google di Drive Anda. Silakan klik tombol "Buat Sheet Baru" di atas.</div>
                      ) : (
                        <div className="max-h-36 overflow-y-auto border border-slate-200 bg-white rounded-xl divide-y divide-slate-100">
                          {mySpreadsheets.map((s) => (
                            <button
                              type="button"
                              key={s.id}
                              onClick={() => {
                                setSpreadsheetId(s.id);
                                setSuccessMsg(`Spreadsheet "${s.name}" terpilih! Silakan tekan tombol Simpan Konfigurasi untuk mendaftarkan.`);
                                setTimeout(() => setSuccessMsg(""), 5000);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                                spreadsheetId === s.id ? "bg-emerald-50/60 font-bold" : ""
                              }`}
                            >
                              <span className="flex items-center gap-1.5 truncate text-slate-700">
                                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span className="truncate">{s.name}</span>
                              </span>
                              {spreadsheetId === s.id ? (
                                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md font-mono">Aktif</span>
                              ) : (
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Hubungkan</span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CASE 2: GOOGLE APPS SCRIPT WEB APP */}
            {mode === "sheet" && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Google Apps Script Web App URL
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <input
                    type="url"
                    value={gasUrl}
                    onChange={(e) => setGasUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/xxxxxxxxxxxxxxxxxxxxx/exec"
                    required={mode === "sheet"}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono text-xs text-slate-700 bg-slate-50 focus:bg-white"
                  />
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed font-semibold font-sans">
                  Pastikan deploy URL didefinisikan sebagai <strong>"Web App"</strong>, Execute as <strong>"Me"</strong>, dan Who has access <strong>"Anyone"</strong> di lingkungan Google Script Anda agar terintegrasi.
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving || (mode === "direct-sheet" && !spreadsheetId)}
                className="px-5 py-2.5 bg-sky-700 text-white hover:bg-sky-850 disabled:bg-slate-350 rounded-lg font-bold text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
              >
                <Save className="w-4 h-4" />
                {saving ? "Menyimpan..." : "Simpan Konfigurasi"}
              </button>
            </div>
          </form>
        </div>

        {/* Informative Side Card */}
        <div className="bg-slate-900 text-slate-300 rounded-2xl p-6 shadow-sm border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <HelpCircle className="w-5 h-5 text-cyan-400" />
              Langkah Integrasi Sheet
            </h3>
            {mode === "direct-sheet" ? (
              <ul className="space-y-4 text-xs font-medium">
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">1</span>
                  <span>Hubungkan akun Google Drive dengan mengklik tombol integrasi di sebelah kiri.</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">2</span>
                  <span>Klik tombol <strong>"Buat Sheet Baru"</strong> untuk otomatis menginisialisasi spreadsheet terstruktur 2026.</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">3</span>
                  <span>Simpan konfigurasi untuk mendaftarkan database ke akun Anda. Seluruh input data akan disinkronasikan langsung!</span>
                </li>
              </ul>
            ) : (
              <ul className="space-y-4 text-xs font-medium">
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">1</span>
                  <span>Buat Google Sheet baru secara manual atau duplikasi yang sudah ada.</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">2</span>
                  <span>Buka menu <strong>Extension &gt; Apps Script</strong> dari Google Sheet Anda.</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">3</span>
                  <span>Salin kode Apps Script lengkap dari panel bawah ke editor.</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-cyan-400 text-[10px]">4</span>
                  <span>Klik <strong>Deploy &gt; New Deployment</strong>, pilih "Web App", salin link URL ke form.</span>
                </li>
              </ul>
            )}
          </div>

          <div className="pt-6 border-t border-slate-800 mt-6 text-[10px] text-slate-400 font-medium">
            *Worksheets Tabel Sheet yang dicakup: <br />
            <code className="text-cyan-450 font-mono font-bold bg-slate-950 px-1 py-0.5 rounded">Users</code>,{" "}
            <code className="text-cyan-450 font-mono font-bold bg-slate-950 px-1 py-0.5 rounded">Pemeriksaan</code>,{" "}
            <code className="text-cyan-450 font-mono font-bold bg-slate-950 px-1 py-0.5 rounded">Dokumen</code>,{" "}
            <code className="text-cyan-450 font-mono font-bold bg-slate-950 px-1 py-0.5 rounded">Temuan</code>,{" "}
            <code className="text-cyan-450 font-mono font-bold bg-slate-950 px-1 py-0.5 rounded">MasterSatwas</code>
          </div>
        </div>
      </div>

      {/* Google Apps Script Code Copy Section (Show always for developer guidance) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <FileCode className="w-5 h-5 text-sky-600 animate-pulse" />
              Kode Google Apps Script Berkapabilitas Auto-Table
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Hanya digunakan jika Anda memilih mode penyimpanan "Apps Script" Web App URL di atas.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!appsScriptCode) return;
              try {
                await navigator.clipboard.writeText(appsScriptCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch (e) {
                alert("Gagal menyalin kode, silakan salin teks di bawah secara manual.");
              }
            }}
            disabled={!appsScriptCode}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer transition-all ${
              copied 
                ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                : "bg-slate-800 hover:bg-slate-900 text-white"
            }`}
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Disalin!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Salin Kode Apps Script
              </>
            )}
          </button>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-950">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900 text-slate-400 text-[10px] font-mono leading-none">
            <span className="flex items-center gap-1.5 font-bold">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              AppsScript_Code.gs
            </span>
            <button
              onClick={() => setShowCodeViewer(!showCodeViewer)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold tracking-tight cursor-pointer"
            >
              {showCodeViewer ? "Sembunyikan Kode" : "Tampilkan Detail Kode"}
            </button>
          </div>
          {showCodeViewer ? (
            <div className="max-h-72 overflow-y-auto p-4 text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre font-medium antialiased">
              {appsScriptCode || "Memuat kode..."}
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-slate-405 font-medium">
              Sembunyikan kode panjang. Anda tetap dapat langsung menekan tombol <strong className="text-white">"Salin Kode Apps Script"</strong> di atas untuk menyalin seluruh baris kode.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
