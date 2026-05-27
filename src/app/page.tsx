"use client";

import { useState } from "react";
import { FinancialHistoryView } from "@/components/financial-views";

type FinancialData = {
  analytics?: {
    inputAmountRupiah: string;
    highestUsdYear: string;
    lowestUsdYear: string;
    historicalData: {
      year: string;
      exchangeRateUsd: number;
      convertedValueUsd: number;
      exchangeRateJpy: number;
      convertedValueJpy: number;
    }[];
  };
  financialInsight?: string;
};

// Fungsi helper untuk mengubah angka mentah menjadi format bertitik (e.g., 50.000)
const formatRibuan = (value: string) => {
  const nomorSaja = value.replace(/[^0-9]/g, "");
  return nomorSaja.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function Home() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FinancialData | null>(null);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();

    // Bersihkan semua titik pembatas ribuan sebelum konversi ke Number dan validasi
    const cleanAmount = amount.replace(/\./g, "");
    if (!cleanAmount.trim() || isNaN(Number(cleanAmount))) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Kirim angka bersih yang ramah API backend ke server
        body: JSON.stringify({ rupiahAmount: cleanAmount }),
      });

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        accumulatedText += decoder.decode(value);

        try {
          const lastCurly = accumulatedText.lastIndexOf("}");
          if (lastCurly !== -1) {
            const validJsonChunk = accumulatedText.substring(0, lastCurly + 1);
            const parsed = JSON.parse(validJsonChunk);
            setResult(parsed);
          }
        } catch (err) {}
      }
    } catch (error) {
      console.error("Gagal melakukan konversi:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-6 md:p-12 bg-slate-50 text-slate-900">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold tracking-wide uppercase mb-1">
            Temporal Crypto & Fiat Tool
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            Rupiah Historical Convert Engine
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Uji daya beli uang Rupiah kamu saat ini jika ditarik mundur ke nilai
            tukar USD sepanjang 5 tahun terakhir.
          </p>
        </div>

        {/* Form Input Angka dengan Formatter Otomatis */}
        <form
          onSubmit={handleConvert}
          className="bg-white p-4 rounded-xl shadow-md border border-slate-100 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <span className="absolute left-4 top-2.5 text-slate-400 font-bold text-sm">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(formatRibuan(e.target.value))}
              placeholder="Masukkan nominal, contoh: 50.000.000"
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50 text-slate-900 font-semibold"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg shadow hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
            disabled={loading}
          >
            {loading ? "Calculating..." : "Hitung Mundur Kurs"}
          </button>
        </form>

        {/* Tampilan Output Analitik */}
        <div className="space-y-6">
          {result?.analytics?.historicalData && (
            <FinancialHistoryView
              inputAmount={result.analytics.inputAmountRupiah}
              highestYear={result.analytics.highestUsdYear}
              lowestYear={result.analytics.lowestUsdYear}
              data={result.analytics.historicalData}
            />
          )}

          {result?.financialInsight && (
            <div className="bg-blue-900 text-blue-100 p-5 rounded-2xl shadow-md space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300">
                💡 Analisis Makro AI (Daya Beli)
              </h4>
              <p className="text-sm leading-relaxed font-medium">
                {result.financialInsight}
              </p>
            </div>
          )}

          {!result && !loading && (
            <div className="text-center text-sm text-slate-400 py-16 border border-dashed rounded-2xl bg-white/50">
              Masukkan angka nominal Rupiah di atas untuk memulai simulasi
              linimasa ekonomi.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
