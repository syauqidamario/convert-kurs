import { google } from "@ai-sdk/google";
import { streamObject } from "ai";
import { z } from "zod";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { rupiahAmount } = await req.json();

  const result = streamObject({
    model: google("gemini-2.5-flash"),
    system: `Anda adalah sistem analis keuangan global senior. Tahun saat ini adalah 2026.
    Tugas Anda adalah mengonversi nominal Rupiah (IDR) yang diinput pengguna di tahun 2026 ke nilai mata uang USD DAN JPY (Yen Jepang) pada 5 tahun ke belakang (2021, 2022, 2023, 2024, 2025).
    Gunakan estimasi rata-rata nilai tukar (kurs) resmi yang akurat untuk masing-masing tahun tersebut (1 USD ke IDR, dan 1 JPY ke IDR).
    Berikan analisis tren perbandingan performa daya beli Rupiah terhadap USD dan JPY secara historis.`,
    prompt: `Konversikan Rp ${rupiahAmount} dari tahun 2026 ke nilai USD dan JPY dari tahun 2021 sampai 2025.`,
    schema: z.object({
      analytics: z.object({
        inputAmountRupiah: z
          .string()
          .describe('Nominal Rupiah input, contoh: "Rp 10.000.000"'),
        highestUsdYear: z
          .string()
          .describe("Tahun di mana nilai USD-nya tertinggi"),
        lowestUsdYear: z
          .string()
          .describe("Tahun di mana nilai USD-nya terendah"),
        historicalData: z.array(
          z.object({
            year: z.string().describe("Tahun analisis (2021-2025)"),
            exchangeRateUsd: z
              .number()
              .describe(
                "Kurs 1 USD ke IDR pada tahun tersebut (contoh: 14500)",
              ),
            convertedValueUsd: z
              .number()
              .describe("Hasil konversi ke USD pada tahun tersebut"),
            exchangeRateJpy: z
              .number()
              .describe("Kurs 1 JPY ke IDR pada tahun tersebut (contoh: 105)"),
            convertedValueJpy: z
              .number()
              .describe("Hasil konversi ke JPY pada tahun tersebut"),
          }),
        ),
      }),
      financialInsight: z
        .string()
        .describe(
          "Analisis makroekonomi singkat dan tajam mengenai tren daya beli uang tersebut terhadap USD dan JPY selama 5 tahun terakhir.",
        ),
    }),
  });

  return result.toTextStreamResponse();
}
