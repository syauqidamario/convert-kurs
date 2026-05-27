"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

type HistoryData = {
  year: string;
  exchangeRateUsd: number;
  convertedValueUsd: number;
  exchangeRateJpy: number;
  convertedValueJpy: number;
};

export function FinancialHistoryView({
  inputAmount,
  highestYear,
  lowestYear,
  data,
}: {
  inputAmount: string;
  highestYear: string;
  lowestYear: string;
  data: HistoryData[];
}) {
  return (
    <div className="w-full bg-white p-6 rounded-2xl shadow-xl border border-slate-100 space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 border-slate-100 gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Nilai Input Dasar
          </p>
          <h3 className="text-2xl font-black text-slate-900">{inputAmount}</h3>
        </div>
        <div className="flex gap-3">
          <div className="px-3 py-1.5 bg-emerald-50 rounded-lg border border-emerald-100">
            <p className="text-[10px] font-medium text-emerald-600 uppercase">
              Nilai Terkuat (USD)
            </p>
            <p className="text-sm font-bold text-emerald-700">
              Tahun {highestYear}
            </p>
          </div>
          <div className="px-3 py-1.5 bg-rose-50 rounded-lg border border-rose-100">
            <p className="text-[10px] font-medium text-rose-600 uppercase">
              Nilai Terlemah (USD)
            </p>
            <p className="text-sm font-bold text-rose-700">
              Tahun {lowestYear}
            </p>
          </div>
        </div>
      </div>

      {/* Grafik Garis Ganda */}
      <div className="h-[300px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#f1f5f9"
              vertical={false}
            />
            <XAxis
              dataKey="year"
              fontSize={12}
              tickLine={false}
              stroke="#94a3b8"
            />
            {/* Sumbu Y Kiri untuk USD */}
            <YAxis
              yAxisId="left"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              stroke="#2563eb"
            />
            {/* Sumbu Y Kanan untuk JPY */}
            <YAxis
              yAxisId="right"
              orientation="right"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              stroke="#db2777"
            />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                borderRadius: "12px",
                color: "#fff",
                border: "none",
              }}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            {/* Garis USD */}
            <Line
              yAxisId="left"
              type="monotone"
              name="Nilai dalam USD ($)"
              dataKey="convertedValueUsd"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ stroke: "#2563eb", strokeWidth: 2, r: 4, fill: "#fff" }}
            />
            {/* Garis JPY */}
            <Line
              yAxisId="right"
              type="monotone"
              name="Nilai dalam JPY (¥)"
              dataKey="convertedValueJpy"
              stroke="#db2777"
              strokeWidth={3}
              dot={{ stroke: "#db2777", strokeWidth: 2, r: 4, fill: "#fff" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Tabel Ringkasan Kurs Lengkap */}
      <div className="overflow-hidden border border-slate-100 rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[500px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                <th className="p-3">Tahun</th>
                <th className="p-3">Kurs USD (IDR)</th>
                <th className="p-3 text-blue-600">Hasil USD</th>
                <th className="p-3">Kurs JPY (IDR)</th>
                <th className="p-3 text-pink-600 text-right">Hasil JPY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-slate-700">
              {data?.map((row, index) => (
                <tr
                  key={index}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-3 font-semibold">{row.year}</td>
                  <td className="p-3 text-slate-400">
                    Rp {row.exchangeRateUsd.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 font-bold text-blue-600">
                    ${row.convertedValueUsd.toFixed(2)}
                  </td>
                  <td className="p-3 text-slate-400">
                    Rp {row.exchangeRateJpy.toFixed(2)}
                  </td>
                  <td className="p-3 font-bold text-pink-600 text-right">
                    ¥
                    {row.convertedValueJpy.toLocaleString("id-ID", {
                      maximumFractionDigits: 0,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
