/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BookOpen, HelpCircle, Activity, Award, CheckCircle } from "lucide-react";

export default function FuzzyTheoryGuide() {
  return (
    <div className="space-y-8 text-slate-800" id="fuzzy-theory-guide">
      {/* Introduction Card */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 p-6 rounded-2xl flex flex-col md:flex-row gap-5 items-start">
        <div className="bg-emerald-600 text-white p-3 rounded-xl shadow-md">
          <BookOpen className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-emerald-950">Teori Dasar & Desain Sistem Inferensi Fuzzy Mamdani</h3>
          <p className="mt-2 text-slate-700 leading-relaxed text-sm">
            Metode Fuzzy Mamdani pertama kali diperkenalkan oleh Ebrahim Mamdani pada tahun 1975. Metode ini sangat cocok untuk skrining klinis di tingkat dasar (Puskesmas) karena mampu memodelkan keahlian pakar klinis menjadi baris aturan verbal tanpa bergantung penuh pada laboratorium lengkap yang mahal.
          </p>
        </div>
      </div>

      {/* 4 Steps of Mamdani */}
      <div>
        <h4 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-6">4 Tahapan Algoritma Mamdani</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm relative hover:shadow-md transition-all">
            <div className="absolute top-4 right-4 text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">Step 1</div>
            <h5 className="font-bold text-indigo-950 text-sm mt-2">1. Fuzzifikasi</h5>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Mengubah input tegas (crisp) seperti Umur = 42 tahun atau GDA = 150 mg/dL menjadi derajat keanggotaan fuzzy <span className="font-mono text-slate-900">&mu;(x) &in; [0, 1]</span> berdasarkan Fungsi Keanggotaan yang didefinisikan.
            </p>
          </div>

          <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm relative hover:shadow-md transition-all">
            <div className="absolute top-4 right-4 text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">Step 2</div>
            <h5 className="font-bold text-indigo-950 text-sm mt-2">2. Aplikasi Operator</h5>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Menerapkan operator logika (AND menggunakan fungsi <span className="font-semibold text-slate-800">MIN</span>) pada kondisi sebelum (anteseden) aturan logika untuk mendapatkan bobot keaktifan aturan (firing strength).
            </p>
          </div>

          <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm relative hover:shadow-md transition-all">
            <div className="absolute top-4 right-4 text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">Step 3</div>
            <h5 className="font-bold text-indigo-950 text-sm mt-2">3. Agregasi Aturan</h5>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Menggabungkan seluruh konsekuensi output dari aturan yang aktif menggunakan operator <span className="font-semibold text-slate-800">MAX</span> untuk memperoleh area fuzzy komparatif yang utuh.
            </p>
          </div>

          <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm relative hover:shadow-md transition-all">
            <div className="absolute top-4 right-4 text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">Step 4</div>
            <h5 className="font-bold text-indigo-950 text-sm mt-2">4. Defuzzifikasi</h5>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Mengubah keluaran fuzzy kolektif menjadi nilai tegas tunggal (<span className="font-bold text-indigo-900">Skor Risiko: 0-100</span>) menggunakan Metode <span className="font-semibold text-slate-800">Centroid (Center of Gravity)</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Formulas & Calculation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl space-y-4">
          <h4 className="font-bold text-slate-900 flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-600" />
            Asumsi Parameter Fungsi Keanggotaan
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            Fungsi Keanggotaan dirancang berdasarkan logika patofisiologis klinis dan konsensus medis (PERKENI) tentang risiko diabetes melitus:
          </p>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-white border border-slate-150 rounded-lg">
              <span className="font-semibold text-slate-900">1. Umur (Skala 10 - 90 tahun):</span>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-600">
                <li><strong className="text-slate-800">Muda:</strong> Trapesium [0, 0, 30, 45]. Usia muda (&lt;30) sangat minim risiko, mulai naik perlahan seiring perkembangan metabolisme di usia 35-45.</li>
                <li><strong className="text-slate-800">Paruh Baya:</strong> Segitiga [35, 50, 65]. Usia transisi dengan penurunan fungsi pankreas.</li>
                <li><strong className="text-slate-800">Tua:</strong> Trapesium [55, 68, 100, 100]. Usia &gt;60 memiliki kerentanan tinggi terhadap resistensi insulin.</li>
              </ul>
            </div>

            <div className="p-3 bg-white border border-slate-150 rounded-lg">
              <span className="font-semibold text-slate-900">2. BMI (Skala 10 - 45 kg/m²):</span>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-600">
                <li><strong className="text-slate-800">Kurus:</strong> Trapesium [0, 0, 17, 18.5]. Indeks Massa Tubuh di bawah standar.</li>
                <li><strong className="text-slate-800">Normal:</strong> Segitiga [18, 21.75, 25]. Kondisi metabolisme lemak &amp; otot yang optimal.</li>
                <li><strong className="text-slate-800">Gemuk:</strong> Trapesium [24, 27.5, 50, 50]. Overweight/obesitas yang berisiko memicu resistensi insulin lemak visceral.</li>
              </ul>
            </div>

            <div className="p-3 bg-white border border-slate-150 rounded-lg">
              <span className="font-semibold text-slate-900">3. Gula Darah Sewaktu / GDA (60 - 350 mg/dL):</span>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-600">
                <li><strong className="text-slate-800">Rendah:</strong> Trapesium [0, 0, 100, 140]. Gula darah normal pasca makan (&lt;140).</li>
                <li><strong className="text-slate-800">Normal (Prediabetes):</strong> Segitiga [120, 160, 200]. Kondisi intoleransi glukosa (TGT).</li>
                <li><strong className="text-slate-800">Tinggi:</strong> Trapesium [180, 220, 500, 500]. Hiperglikemia persisten (&ge;200).</li>
              </ul>
            </div>

            <div className="p-3 bg-white border border-slate-150 rounded-lg">
              <span className="font-semibold text-slate-900">4. Aktivitas Fisik (0 - 7x / minggu):</span>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-600">
                <li><strong className="text-slate-800">Rendah:</strong> Trapesium [0, 0, 1, 3]. Sedentary lifestyle, kurang gerak.</li>
                <li><strong className="text-slate-800">Sedang:</strong> Segitiga [1.5, 3, 5]. Olahraga moderat (1-3x seminggu).</li>
                <li><strong className="text-slate-800">Tinggi:</strong> Trapesium [4, 5.5, 7, 7]. Aktivitas kardio optimal (&ge;4x seminggu).</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-teal-600" />
              Metode Defuzzifikasi Centroid
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Metode Centroid menghitung titik berat (Center of Gravity) dari area agregat output yang terbentuk. Formula matematisnya adalah:
            </p>

            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-center text-sm md:text-base border border-slate-800 my-4">
              {"Z* = \u222B (z \u22C5 \u03BC_agg(z)) dz / \u222B \u03BC_agg(z) dz"}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Dalam implementasi Kotlin murni pada perangkat Android, integrasi kalkulus diubah menjadi penjumlahan diskrit berkinerja tinggi guna menghemat memori baterai ponsel:
            </p>

            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-xs border border-slate-800 my-4 overflow-x-auto">
              {`var sumNumerator = 0.0
var sumDenominator = 0.0
for (z in 0..100) {
    val muAgg = max(min(muLow(z), aggLow), ...)
    sumNumerator += z * muAgg
    sumDenominator += muAgg
}
val score = sumNumerator / sumDenominator`}
            </div>
          </div>

          <div className="p-4 bg-teal-50 border border-teal-100 rounded-xl flex items-start gap-3 mt-4">
            <Award className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <p className="text-xs text-teal-900 leading-relaxed">
              <strong>Klinis:</strong> Pembagian ambang batas (threshold) klasifikasi akhir dirumuskan sebagai: <span className="font-semibold">Skor &lt; 40% (Risiko Rendah)</span>, <span className="font-semibold">Skor 40% - 70% (Risiko Sedang)</span>, dan <span className="font-semibold">Skor &gt; 70% (Risiko Tinggi)</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
