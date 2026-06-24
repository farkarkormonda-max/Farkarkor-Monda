import React, { useState } from "react";
import { Pemeriksaan, MasterSatwas } from "../types";
import { 
  Plus, 
  ChevronDown, 
  ChevronUp, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  FileSpreadsheet, 
  Download,
  AlertCircle,
  Calendar,
  X
} from "lucide-react";

interface PemeriksaanListProps {
  records: Pemeriksaan[];
  satwasList: MasterSatwas[];
  userRole: string;
  onAddClick: () => void;
  onEditClick: (record: Pemeriksaan) => void;
  onDeleteClick: (id: string, name: string) => void;
  onUploadDocClick: (record: Pemeriksaan) => void;
  onCreateTemuanClick: (record: Pemeriksaan) => void;
}

export const PemeriksaanList: React.FC<PemeriksaanListProps> = ({
  records,
  satwasList,
  userRole,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onUploadDocClick,
  onCreateTemuanClick,
}) => {
  const [search, setSearch] = useState("");
  const [filterSatwas, setFilterSatwas] = useState("");
  const [filterKetaatan, setFilterKetaatan] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Toggle expanded card row
  const toggleRow = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Filter records
  const filteredRecords = records.filter((r) => {
    const pelakuUsaha = r.pelaku_usaha || "";
    const perusahaan = r.perusahaan || "";
    const nomorSpt = r.nomor_spt || "";
    const jenisUsaha = r.jenis_usaha || "";

    const matchSearch =
      pelakuUsaha.toLowerCase().includes(search.toLowerCase()) ||
      perusahaan.toLowerCase().includes(search.toLowerCase()) ||
      nomorSpt.toLowerCase().includes(search.toLowerCase()) ||
      jenisUsaha.toLowerCase().includes(search.toLowerCase());

    const matchSatwas = filterSatwas ? r.satwas === filterSatwas : true;
    const matchKetaatan = filterKetaatan ? r.status_ketaatan === filterKetaatan : true;
    const matchStartDate = startDate ? r.tanggal >= startDate : true;
    const matchEndDate = endDate ? r.tanggal <= endDate : true;

    return matchSearch && matchSatwas && matchKetaatan && matchStartDate && matchEndDate;
  });

  // Role permissions checks
  const canCreate = userRole === "Administrator" || userRole === "Satwas";
  const canEdit = userRole === "Administrator" || userRole === "Satwas" || userRole === "Verifikator";
  const canDelete = userRole === "Administrator";

  return (
    <div className="space-y-6">
      {/* Header with Search and filters */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        {/* Filters and search in one bar */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari kapal (vessel), pelaku usaha atau perusahaan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-xs font-semibold placeholder-slate-400"
            />
          </div>

          {/* Satwas Filter dropdown */}
          <div className="relative">
            <select
              value={filterSatwas}
              onChange={(e) => setFilterSatwas(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="">Semua Satwas</option>
              {satwasList.map((s) => (
                <option key={s.id} value={s.nama_satwas}>
                  {s.nama_satwas}
                </option>
              ))}
            </select>
          </div>

          {/* Compliance Filter dropdown */}
          <div className="relative">
            <select
              value={filterKetaatan}
              onChange={(e) => setFilterKetaatan(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="">Status Ketaatan</option>
              <option value="TAAT">TAAT</option>
              <option value="TIDAK TAAT">TIDAK TAAT</option>
            </select>
          </div>

          {/* Date range filters */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mulai:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2 py-1 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              />
            </div>
            
            <div className="h-4 w-px bg-slate-200 hidden sm:block mx-1" />

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Selesai:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2 py-1 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              />
            </div>

            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
                className="p-1 text-slate-400 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded transition cursor-pointer"
                title="Reset Tanggal"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Create checklist button */}
        {canCreate && (
          <button
            onClick={onAddClick}
            className="px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap self-start"
          >
            <Plus className="w-4 h-4" />
            Buat Pemeriksaan Baru
          </button>
        )}
      </div>

      {/* Primary Data List */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white border rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
          <AlertCircle className="w-10 h-10 text-slate-350" />
          <h4 className="font-bold text-slate-700 text-sm">Tidak Ada Giat Pemeriksaan</h4>
          <p className="text-xs text-slate-400 max-w-sm">No matches found. Clear filters or add some new records.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-[10px] font-extrabold uppercase tracking-widest border-b border-slate-100">
                  <th className="w-10 px-4"></th>
                  <th className="px-5 py-4">Tanggal / Giat</th>
                  <th className="px-5 py-4">Nama Pelaku Usaha</th>
                  <th className="px-5 py-4">Satwas SDKP</th>
                  <th className="px-5 py-4">Ketaatan</th>
                  <th className="px-5 py-4 text-center">Skor Total</th>
                  <th className="px-5 py-4">Predikat</th>
                  <th className="px-5 py-4 text-right pr-6">Peralatan</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-slate-100 font-medium text-slate-700">
                {filteredRecords.map((r) => {
                  const isExpanded = expandedId === r.id;
                  const dateFormatted = new Date(r.tanggal).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  });

                  return (
                    <React.Fragment key={r.id}>
                      <tr className={`hover:bg-slate-50/40 transition-colors cursor-pointer ${isExpanded ? "bg-slate-50/50" : ""}`} onClick={() => toggleRow(r.id)}>
                        <td className="px-4 text-center" onClick={(e) => { e.stopPropagation(); toggleRow(r.id); }}>
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </td>
                        <td className="px-5 py-4">
                          <span className="block font-bold text-slate-900">{dateFormatted}</span>
                          <span className="block text-[10px] text-slate-400 font-mono mt-0.5 max-w-[200px] truncate" title={r.nomor_spt}>
                            {r.nomor_spt}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="block font-bold text-slate-950 truncate max-w-[180px]" title={r.pelaku_usaha}>{r.pelaku_usaha}</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5 truncate max-w-[140px]" title={r.jenis_usaha}>{r.jenis_usaha}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-500 font-semibold">{r.satwas}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide ${
                            r.status_ketaatan === "TAAT"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700 animate-pulse"
                          }`}>
                            {r.status_ketaatan}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center font-extrabold font-mono text-sm text-slate-800">
                          {r.nilai_total} <span className="text-[10px] text-slate-350 font-normal">/100</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            r.predikat === "Sangat Baik"
                              ? "bg-emerald-500 text-white"
                              : r.predikat === "Baik"
                              ? "bg-cyan-500 text-white"
                              : r.predikat === "Cukup"
                              ? "bg-amber-500 text-white"
                              : "bg-rose-500 text-white"
                          }`}>
                            {r.predikat}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right pr-6" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Upload Drive Link button */}
                            {canCreate && (
                              <button
                                onClick={() => onUploadDocClick(r)}
                                title="Attach Drive Link"
                                className="px-2 py-1 bg-sky-50 text-sky-700 hover:bg-sky-100 text-[10px] font-extrabold rounded cursor-pointer border border-sky-100"
                              >
                                Berkas
                              </button>
                            )}

                            {/* Attach issue (Temuan) button */}
                            {userRole !== "Kepala Stasiun" && (
                              <button
                                onClick={() => onCreateTemuanClick(r)}
                                title="Tambah Temuan Baru"
                                className="px-2 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 text-[10px] font-extrabold rounded cursor-pointer border border-amber-100"
                              >
                                Temuan
                              </button>
                            )}

                            {canEdit && (
                              <button
                                onClick={() => onEditClick(r)}
                                title="Ubah Pemeriksaan"
                                className="p-1 px-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {canDelete && (
                              <button
                                onClick={() => onDeleteClick(r.id, r.pelaku_usaha)}
                                title="Hapus Berkas"
                                className="p-1 px-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expandable sub-view detail card */}
                      {isExpanded && (
                        <tr className="bg-slate-50/50">
                          <td colSpan={8} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-slate-700 border-l-2 border-sky-600 pl-4">
                              
                              {/* Audit Checklist Status */}
                              <div className="bg-white rounded-xl p-4 border border-slate-150">
                                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-3 block">Matrik Checklists</h4>
                                <ul className="space-y-2 text-xs font-semibold">
                                  <li className="flex items-center justify-between">
                                    <span className="text-slate-500">Surat Pemberitahuan</span>
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10.5px] font-extrabold ${r.persiapan_spt ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                                      {r.persiapan_spt ? "+ 20 Pts" : "0 Pts"}
                                    </span>
                                  </li>
                                  <li className="flex items-center justify-between">
                                    <span className="text-slate-500">Surat Tugas Kegiatan</span>
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10.5px] font-extrabold ${r.persiapan_st ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                                      {r.persiapan_st ? "+ 20 Pts" : "0 Pts"}
                                    </span>
                                  </li>
                                  <li className="flex items-center justify-between">
                                    <span className="text-slate-500">Berkas Lap. Hasil Pengawasan</span>
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10.5px] font-extrabold ${r.pelaksanaan_dhp ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                                      {r.pelaksanaan_dhp ? "+ 20 Pts" : "0 Pts"}
                                    </span>
                                  </li>
                                  <li className="flex items-center justify-between">
                                    <span className="text-slate-500 font-sans">Tanpa revisi Verifikator</span>
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10.5px] font-extrabold ${r.pelaksanaan_no_revisi ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                                      {r.pelaksanaan_no_revisi ? "+ 20 Pts" : "0 Pts"}
                                    </span>
                                  </li>
                                  <li className="flex items-center justify-between">
                                    <span className="text-slate-500">Kelengkapan Dokumentasi</span>
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10.5px] font-extrabold ${r.pelaporan_lengkap ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                                      {r.pelaporan_lengkap ? "+ 20 Pts" : "0 Pts"}
                                    </span>
                                  </li>
                                </ul>
                              </div>

                              {/* Details Content */}
                              <div className="bg-white rounded-xl p-4 border border-slate-150">
                                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2 block">Daftar Temuan Kegiatan</h4>
                                <p className="text-xs text-slate-800 leading-relaxed font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-100 h-28 overflow-y-auto">
                                  {r.temuan || "Tidak ada temuan lapangan khusus."}
                                </p>
                              </div>

                              {/* Action Log / Recommendations */}
                              <div className="bg-white rounded-xl p-4 border border-slate-150">
                                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2 block">Hasil Rekomendasi Pengawasan</h4>
                                <p className="text-xs text-slate-800 leading-relaxed font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-100 h-28 overflow-y-auto">
                                  {r.rekomendasi || "Tidak ada rilis tindakan rekomendasi."}
                                </p>
                              </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
