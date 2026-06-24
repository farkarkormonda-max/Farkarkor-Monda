import React from "react";
import { 
  FileCheck, 
  ThumbsUp, 
  ThumbsDown, 
  Percent, 
  TrendingUp, 
  TrendingDown 
} from "lucide-react";
import { DashboardStats } from "../types";

interface KPICardsProps {
  stats: DashboardStats;
}

export const KPICards: React.FC<KPICardsProps> = ({ stats }) => {
  const cards = [
    {
      id: "total",
      title: "Total Pemeriksaan",
      value: stats.totalPemeriksaan,
      desc: "Keseluruhan Giat Pengawasan",
      color: "from-sky-50 to-sky-100 border-sky-200 text-sky-800",
      iconColor: "bg-sky-500/10 text-sky-700",
      icon: FileCheck,
    },
    {
      id: "taat",
      title: "Pelaku Usaha Taat",
      value: stats.totalTaat,
      desc: "Memenuhi Seluruh Ketentuan",
      color: "from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-800",
      iconColor: "bg-emerald-500/10 text-emerald-700",
      icon: ThumbsUp,
    },
    {
      id: "tidak-taat",
      title: "Ketaatan Kurang (Tidak Taat)",
      value: stats.totalTidakTaat,
      desc: "Butuh Tindak Lanjut / Catatan",
      color: "from-rose-50 to-rose-100 border-rose-200 text-rose-800",
      iconColor: "bg-rose-500/10 text-rose-700",
      icon: ThumbsDown,
    },
    {
      id: "avg",
      title: "Rata-rata Nilai",
      value: `${stats.rataRataNilai}%`,
      desc: "Tingkat Kepatuhan Regional",
      color: "from-violet-50 to-violet-100 border-violet-200 text-violet-800",
      iconColor: "bg-violet-500/10 text-violet-700",
      icon: Percent,
    },
    {
      id: "max",
      title: "Nilai Tertinggi",
      value: stats.nilaiTertinggi,
      desc: "Kepatuhan Sempurna (Sangat Baik)",
      color: "from-amber-50 to-amber-100 border-amber-200 text-amber-800",
      iconColor: "bg-amber-500/10 text-amber-700",
      icon: TrendingUp,
    },
    {
      id: "min",
      title: "Nilai Terendah",
      value: stats.nilaiTerendah,
      desc: "Atensi Khusus Perbaikan",
      color: "from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-800",
      iconColor: "bg-indigo-500/10 text-indigo-700",
      icon: TrendingDown,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <div
            id={card.id}
            key={card.title}
            className={`rounded-2xl border bg-gradient-to-br ${card.color} p-6 shadow-sm transition-all hover:scale-[1.01] hover:shadow-md flex items-center justify-between gap-4`}
          >
            <div className="flex-1">
              <span className="text-xs uppercase tracking-wider font-semibold opacity-75">{card.title}</span>
              <h3 className="text-3xl font-extrabold font-mono mt-1 tracking-tight">{card.value}</h3>
              <p className="text-xs mt-1 font-medium opacity-80">{card.desc}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${card.iconColor}`}>
              <IconComponent className="w-6 h-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
