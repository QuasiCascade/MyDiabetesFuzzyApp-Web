/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import FuzzyEngineSimulator from "./components/FuzzyEngineSimulator";
import KotlinCodeViewer from "./components/KotlinCodeViewer";
import FuzzyTheoryGuide from "./components/FuzzyTheoryGuide";
import {
  Gauge,
  Code2,
  BookOpen,
  Settings,
  Activity,
  Heart,
  Smartphone,
  ChevronRight,
  Shield,
  Layers,
  HelpCircle
} from "lucide-react";

export default function App() {
  const [activeScreen, setActiveScreen] = useState<"simulator" | "code" | "theory">("simulator");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Top Navigation banner/Header */}
      <header className="bg-white border-b border-slate-150 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100 flex items-center justify-center">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">Puskesmas Digital</span>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded-md border border-indigo-100">Sistem Pakar v1.0</span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">Platform Skrining Kesehatan Primer &amp; Generator Kode Android</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-slate-400" />
                Jetpack Compose
              </span>
              <span className="h-1 w-1 bg-slate-300 rounded-full"></span>
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-slate-400" />
                MVVM Architecture
              </span>
              <span className="h-1 w-1 bg-slate-300 rounded-full"></span>
              <span className="flex items-center gap-1.5">
                <Heart className="h-3.5 w-3.5 text-teal-500" />
                Standar Puskesmas RI
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner Section */}
      <div className="bg-white border-b border-slate-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
            <div className="space-y-2 max-w-3xl">
              <h1 className="font-display text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                Skrining Risiko Diabetes berbasis Algoritma Fuzzy Mamdani
              </h1>
              <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                Platform penunjang keputusan klinis mandiri untuk Nakes di lapangan. Hitung risiko diabetes instan tanpa laboratorium penuh berbekal optimalisasi parameter <span className="font-semibold text-slate-800">Umur, BMI, Gula Darah Sewaktu,</span> dan <span className="font-semibold text-slate-800">Aktivitas Fisik</span> menggunakan inferensi inferik berkecepatan tinggi.
              </p>
            </div>
            
            {/* Quick stats panel */}
            <div className="flex gap-4 items-center bg-slate-50 p-4 border border-slate-150 rounded-2xl md:self-center shrink-0">
              <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                <Shield className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <span className="font-bold text-slate-900 block font-mono">100% Kotlin Portable</span>
                <span className="text-slate-500 block mt-0.5">Ringan, aman baterai &amp; aman memori</span>
              </div>
            </div>
          </div>

          {/* Tab Selection Row */}
          <div className="flex border-b border-slate-100 mt-8 gap-6 text-sm">
            <button
              onClick={() => setActiveScreen("simulator")}
              className={`pb-3.5 font-bold transition-all flex items-center gap-2 border-b-2 ${
                activeScreen === "simulator"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <Gauge className="h-4.5 w-4.5" />
              <span>Simulator Skrining (Klinis)</span>
            </button>

            <button
              onClick={() => setActiveScreen("code")}
              className={`pb-3.5 font-bold transition-all flex items-center gap-2 border-b-2 ${
                activeScreen === "code"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <Code2 className="h-4.5 w-4.5" />
              <span>Kode Sumber Android (Kotlin)</span>
            </button>

            <button
              onClick={() => setActiveScreen("theory")}
              className={`pb-3.5 font-bold transition-all flex items-center gap-2 border-b-2 ${
                activeScreen === "theory"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <BookOpen className="h-4.5 w-4.5" />
              <span>Teori &amp; Panduan Integrasi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeScreen === "simulator" && (
          <div className="space-y-6">
            <FuzzyEngineSimulator />
          </div>
        )}

        {activeScreen === "code" && (
          <div className="space-y-8">
            <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col md:flex-row gap-5 items-start border border-slate-950">
              <div className="bg-indigo-600 text-white p-3 rounded-xl shadow-md">
                <Code2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Kode Sumber Android Studio (Siap Salin)</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Arsitektur MVVM modern murni terstruktur dengan Jetpack Compose UI dan Material Theme 3. Didesain modular tanpa dependensi pihak ketiga untuk memastikan keringanan performa optimal pada HP kelas menengah nakes di Puskesmas pedesaan.
                </p>
              </div>
            </div>
            
            <KotlinCodeViewer />

            {/* Quick Step Integration Guide */}
            <div className="bg-white border border-slate-150 p-6 rounded-2xl space-y-4">
              <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wide">
                <ChevronRight className="h-4 w-4 text-indigo-600" />
                Cara Integrasi Cepat di Android Studio
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                  <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">1</div>
                  <h5 className="font-bold text-slate-900">Salin File Engine</h5>
                  <p className="text-slate-600 leading-relaxed">
                    Buat package baru bernama <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1 py-0.5 rounded">fuzzy</code> di Android Studio Anda, buat file <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1 py-0.5 rounded">FuzzyEngine.kt</code>, lalu salin kode lengkap dari tab di atas.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                  <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">2</div>
                  <h5 className="font-bold text-slate-900">Salin ViewModel</h5>
                  <p className="text-slate-600 leading-relaxed">
                    Buat package <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1 py-0.5 rounded">viewmodel</code>, buat file <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1 py-0.5 rounded">DiabetesViewModel.kt</code>, lalu tempelkan kodenya. Logika reactive StateFlow akan terintegrasi otomatis.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                  <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">3</div>
                  <h5 className="font-bold text-slate-900">Panggil Layout Compose</h5>
                  <p className="text-slate-600 leading-relaxed">
                    Salin isi <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1 py-0.5 rounded">ScreenSkrining.kt</code> ke package UI Anda. Terakhir, panggil fungsi composable <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1.5 py-0.5 rounded">ScreenSkrining()</code> di dalam <code className="font-mono text-indigo-700 bg-indigo-50/50 px-1 py-0.5 rounded">MainActivity.kt</code> Anda.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeScreen === "theory" && (
          <div className="space-y-8">
            <FuzzyTheoryGuide />

            {/* Field Testing and Verification guidelines */}
            <div className="bg-white border border-slate-150 p-6 rounded-2xl space-y-6">
              <h3 className="font-bold text-slate-950 flex items-center gap-2 border-b border-slate-100 pb-3 text-base">
                <Settings className="h-5 w-5 text-indigo-600" />
                Uji Coba Lapangan &amp; Kasus Pengujian Klinis Puskesmas
              </h3>
              
              <p className="text-sm text-slate-600 leading-relaxed">
                Untuk memverifikasi bahwa kode Kotlin berjalan secara akurat, Anda dapat menguji simulator ini dan mencocokkan nilainya dengan hasil Android App menggunakan 3 skenario tes klinis berikut:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Case 1: Healthy */}
                <div className="bg-emerald-50/30 border border-emerald-100/80 p-5 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold bg-emerald-150 text-emerald-800 px-2 py-0.5 rounded-full uppercase">Kasus 1: Sehat Aktif</span>
                    <span className="text-[11px] font-mono text-emerald-700 font-bold">Rendah (~18%)</span>
                  </div>
                  <ul className="text-xs font-mono text-slate-600 space-y-1 border-t border-emerald-100/50 pt-2 shadow-none">
                    <li>- Umur: 25 Tahun (Muda)</li>
                    <li>- BMI: 21.5 (Normal)</li>
                    <li>- GDA: 90 mg/dL (Rendah)</li>
                    <li>- Fisik: 5.0x / mgg (Tinggi)</li>
                  </ul>
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    Output: Sesuai dengan Rule 4, sistem akan menetapkan derajat fungsional Rendah dengan skor di bawah 25%.
                  </p>
                </div>

                {/* Case 2: Pre-diabetes intermediate */}
                <div className="bg-amber-50/30 border border-amber-100/80 p-5 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold bg-amber-150 text-amber-800 px-2 py-0.5 rounded-full uppercase">Kasus 2: Transisi / Prediabetes</span>
                    <span className="text-[11px] font-mono text-amber-700 font-bold">Sedang (~50%)</span>
                  </div>
                  <ul className="text-xs font-mono text-slate-600 space-y-1 border-t border-amber-100/50 pt-2">
                    <li>- Umur: 50 Tahun (Paruh Baya)</li>
                    <li>- BMI: 23.0 (Normal)</li>
                    <li>- GDA: 155 mg/dL (Normal/Prediab)</li>
                    <li>- Fisik: 2.0x / mgg (Sedang)</li>
                  </ul>
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    Output: Menghasilkan kurva irisan tengah yang mengaktifkan Rule 8 &amp; 9, menarik nilai centroid ke poin moderat 50%.
                  </p>
                </div>

                {/* Case 3: High Risk */}
                <div className="bg-rose-50/30 border border-rose-100/85 p-5 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold bg-rose-150 text-rose-800 px-2 py-0.5 rounded-full uppercase">Kasus 3: Bahaya Metabolik</span>
                    <span className="text-[11px] font-mono text-rose-700 font-bold">Tinggi (~82%)</span>
                  </div>
                  <ul className="text-xs font-mono text-slate-600 space-y-1 border-t border-rose-100/50 pt-2">
                    <li>- Umur: 68 Tahun (Tua)</li>
                    <li>- BMI: 31.0 (Obesitas)</li>
                    <li>- GDA: 245 mg/dL (Tinggi GDA)</li>
                    <li>- Fisik: 0.5x / mgg (Rendah)</li>
                  </ul>
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    Output: Mengaktifkan Rule 1, 3, 5, 6, dan 12 secara bersamaan. Menggeser centroid secara murni ke area &gt;80% (Sangat Tinggi).
                  </p>
                </div>

              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-150 py-6 mt-16 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Puskesmas Digital Companion App. Sistem Pakar Logika Fuzzy Mamdani Skrining Risiko Diabetes.</p>
          <p className="mt-1">Dibuat khusus untuk penguatan layanan kesehatan primer digital di Indonesia.</p>
        </div>
      </footer>

    </div>
  );
}
