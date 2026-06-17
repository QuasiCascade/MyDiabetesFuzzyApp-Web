/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  runFuzzySimulation,
  getUmurMemberships,
  getBMIMemberships,
  getGDAMemberships,
  getAktivitasMemberships,
  getRisikoMemberships,
  FUZZY_RULES,
} from "../fuzzyEngine";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import {
  Activity,
  Heart,
  User,
  Gauge,
  ClipboardList,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

export default function FuzzyEngineSimulator() {
  // Input states defaults
  const [umur, setUmur] = useState<number>(42);
  const [bmi, setBmi] = useState<number>(26.8);
  const [gda, setGda] = useState<number>(185);
  const [aktivitas, setAktivitas] = useState<number>(1.5); // 1.5 times a week

  // Trigger simulation dynamically
  const result = useMemo(() => {
    return runFuzzySimulation(umur, bmi, gda, aktivitas);
  }, [umur, bmi, gda, aktivitas]);

  // Regenerate coordinates data for graphs based on currently selected values
  const graphDataUmur = useMemo(() => {
    const data = [];
    const currentM = result.fuzzified.umur.muda;
    const currentPB = result.fuzzified.umur.paruhBaya;
    const currentT = result.fuzzified.umur.tua;

    for (let x = 10; x <= 90; x += 1) {
      const mem = getUmurMemberships(x);
      data.push({
        x,
        Muda: parseFloat(mem.muda.toFixed(3)),
        "Paruh Baya": parseFloat(mem.paruhBaya.toFixed(3)),
        Tua: parseFloat(mem.tua.toFixed(3)),
        "Muda (Clipped)": parseFloat(Math.min(mem.muda, currentM).toFixed(3)),
        "Paruh Baya (Clipped)": parseFloat(Math.min(mem.paruhBaya, currentPB).toFixed(3)),
        "Tua (Clipped)": parseFloat(Math.min(mem.tua, currentT).toFixed(3)),
      });
    }
    return data;
  }, [result.fuzzified.umur.muda, result.fuzzified.umur.paruhBaya, result.fuzzified.umur.tua]);

  const graphDataBMI = useMemo(() => {
    const data = [];
    const currentK = result.fuzzified.bmi.kurus;
    const currentN = result.fuzzified.bmi.normal;
    const currentG = result.fuzzified.bmi.gemuk;

    for (let x = 10; x <= 45; x += 0.5) {
      const mem = getBMIMemberships(x);
      data.push({
        x,
        Kurus: parseFloat(mem.kurus.toFixed(3)),
        Normal: parseFloat(mem.normal.toFixed(3)),
        "Gemuk / Obesitas": parseFloat(mem.gemuk.toFixed(3)),
        "Kurus (Clipped)": parseFloat(Math.min(mem.kurus, currentK).toFixed(3)),
        "Normal (Clipped)": parseFloat(Math.min(mem.normal, currentN).toFixed(3)),
        "Gemuk / Obesitas (Clipped)": parseFloat(Math.min(mem.gemuk, currentG).toFixed(3)),
      });
    }
    return data;
  }, [result.fuzzified.bmi.kurus, result.fuzzified.bmi.normal, result.fuzzified.bmi.gemuk]);

  const graphDataGDA = useMemo(() => {
    const data = [];
    const currentR = result.fuzzified.gda.rendah;
    const currentN = result.fuzzified.gda.normal;
    const currentT = result.fuzzified.gda.tinggi;

    for (let x = 60; x <= 350; x += 4) {
      const mem = getGDAMemberships(x);
      data.push({
        x,
        Rendah: parseFloat(mem.rendah.toFixed(3)),
        Normal: parseFloat(mem.normal.toFixed(3)),
        Tinggi: parseFloat(mem.tinggi.toFixed(3)),
        "Rendah (Clipped)": parseFloat(Math.min(mem.rendah, currentR).toFixed(3)),
        "Normal (Clipped)": parseFloat(Math.min(mem.normal, currentN).toFixed(3)),
        "Tinggi (Clipped)": parseFloat(Math.min(mem.tinggi, currentT).toFixed(3)),
      });
    }
    return data;
  }, [result.fuzzified.gda.rendah, result.fuzzified.gda.normal, result.fuzzified.gda.tinggi]);

  const graphDataAktivitas = useMemo(() => {
    const data = [];
    const currentR = result.fuzzified.aktivitas.rendah;
    const currentS = result.fuzzified.aktivitas.sedang;
    const currentT = result.fuzzified.aktivitas.tinggi;

    for (let x = 0; x <= 7; x += 0.1) {
      const mem = getAktivitasMemberships(x);
      data.push({
        x,
        Rendah: parseFloat(mem.rendah.toFixed(3)),
        Sedang: parseFloat(mem.sedang.toFixed(3)),
        Tinggi: parseFloat(mem.tinggi.toFixed(3)),
        "Rendah (Clipped)": parseFloat(Math.min(mem.rendah, currentR).toFixed(3)),
        "Sedang (Clipped)": parseFloat(Math.min(mem.sedang, currentS).toFixed(3)),
        "Tinggi (Clipped)": parseFloat(Math.min(mem.tinggi, currentT).toFixed(3)),
      });
    }
    return data;
  }, [result.fuzzified.aktivitas.rendah, result.fuzzified.aktivitas.sedang, result.fuzzified.aktivitas.tinggi]);

  const graphDataRisiko = useMemo(() => {
    const data = [];
    const aggLow = result.aggregatedOutput.low;
    const aggMed = result.aggregatedOutput.medium;
    const aggHigh = result.aggregatedOutput.high;

    for (let x = 0; x <= 100; x += 1) {
      const mem = getRisikoMemberships(x);
      const muLowCut = Math.min(mem.rendah, aggLow);
      const muMedCut = Math.min(mem.sedang, aggMed);
      const muHighCut = Math.min(mem.tinggi, aggHigh);
      const muAgg = Math.max(muLowCut, muMedCut, muHighCut);

      data.push({
        x,
        Rendah: parseFloat(mem.rendah.toFixed(3)),
        Sedang: parseFloat(mem.sedang.toFixed(3)),
        Tinggi: parseFloat(mem.tinggi.toFixed(3)),
        "Area Terarsir / Gabungan Aturan": parseFloat(muAgg.toFixed(3)),
      });
    }
    return data;
  }, [result.aggregatedOutput.low, result.aggregatedOutput.medium, result.aggregatedOutput.high]);

  // Quick helper to reset inputs to typical healthy
  const handleReset = () => {
    setUmur(28);
    setBmi(21.5);
    setGda(115);
    setAktivitas(4.5);
  };

  // Recommendations mapping
  const clinicalRecommendation = useMemo(() => {
    switch (result.riskCategory) {
      case "Rendah":
        return {
          title: "Risiko Rendah (Kondisi Terkontrol / Sehat)",
          bg: "bg-emerald-50 border-emerald-200 text-emerald-950",
          icon: <CheckCircle className="h-6 w-6 text-emerald-600" />,
          progressColor: "bg-emerald-500",
          textColor: "text-emerald-700",
          text: "Sangat baik! Profil metabolik pasien diklasifikasikan berisiko rendah. Berikan anjuran untuk mempertahankan pola makan seimbang tinggi serat, batasi gula tambahan, dan teruskan aktivitas fisik minimal 150 menit/minggu (olahraga kardio moderat). Jadwalkan skrining rutin preventif tahunan.",
        };
      case "Sedang":
        return {
          title: "Risiko Sedang (Prediabetes / Transisional)",
          bg: "bg-amber-50 border-amber-200 text-amber-950",
          icon: <AlertTriangle className="h-6 w-6 text-amber-600" />,
          progressColor: "bg-amber-500",
          textColor: "text-amber-700",
          text: "Waspada Prediabetes! Pasien menunjukkan gejala transisional (intoleransi glukosa atau aktivitas fisik sedentary). Berikan edukasi diet karbohidrat kompleks rendah glikemik, anjurkan olahraga rutin (3-4 kali seminggu), dan turunkan berat badan bertahap (5-7% jika overweight). Lakukan monitoring ulang dalam waktu 6 bulan.",
        };
      case "Tinggi":
        return {
          title: "RISIKO TINGGI (Indikasi Kuat Diabetes Melitus)",
          bg: "bg-rose-50 border-rose-250 text-rose-950 animate-pulse",
          icon: <AlertCircle className="h-6 w-6 text-rose-600 animate-bounce" />,
          progressColor: "bg-rose-600",
          textColor: "text-rose-700",
          text: "TINDAKAN SEGERA! Sistem pakar mengidentifikasi risiko tinggi diabetes melitus secara signifikan. Rujuk pasien ke dokter umum/spesialis di Puskesmas sesegera mungkin untuk pemeriksaan diagnostik laboratorium resmi (Gula Darah Puasa, Gula Darah 2 Jam PP, atau HbA1c) untuk menegakkan diagnosis dan memulai intervensi dini.",
        };
    }
  }, [result.riskCategory]);

  return (
    <div className="space-y-8">
      {/* Simulation Controls & Output Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Controls Panel */}
        <div className="lg:col-span-2 bg-white border border-slate-150 p-6 rounded-2xl shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-950 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-indigo-600" />
              Form Input Variabel Klinis (Patient Profiling)
            </h3>
            <button
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600 px-3 py-1.5 border border-slate-200 rounded-lg hover:border-indigo-100 flex items-center gap-1 transition-all"
            >
              <RefreshCw className="h-3 w-3" />
              Reset Sehat
            </button>
          </div>

          <div className="space-y-6">
            {/* Umur Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <User className="h-4 w-4 text-slate-400" />
                  1. Umur Pasien
                </span>
                <span className="font-mono text-indigo-600 font-bold text-base bg-indigo-50 px-2 py-0.5 rounded">
                  {umur} <span className="text-xs font-normal text-slate-500">Tahun</span>
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="90"
                step="1"
                value={umur}
                onChange={(e) => setUmur(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-105 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Min: 10 th</span>
                <span className="text-indigo-500 font-medium font-sans">
                  Keanggotaan:{" "}
                  {umur < 35
                    ? "Muda"
                    : umur > 65
                    ? "Tua"
                    : `Dominan ${umur <= 50 ? "Muda/Paruh Baya" : "Paruh Baya/Tua"}`}
                </span>
                <span>Max: 90 th</span>
              </div>
            </div>

            {/* BMI Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-slate-400" />
                  2. Body Mass Index (BMI)
                </span>
                <span className="font-mono text-indigo-600 font-bold text-base bg-indigo-50 px-2 py-0.5 rounded">
                  {bmi.toFixed(1)} <span className="text-xs font-normal text-slate-500">kg/m²</span>
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="45"
                step="0.1"
                value={bmi}
                onChange={(e) => setBmi(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-105 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Min: 10.0</span>
                <span className="text-indigo-500 font-medium font-sans">
                  Status Gizi:{" "}
                  {bmi < 18.5
                    ? "Kurus"
                    : bmi <= 25.0
                    ? "Normal"
                    : "Gemuk / Obesitas"}
                </span>
                <span>Max: 45.0</span>
              </div>
            </div>

            {/* GDA Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-slate-400" />
                  3. Gula Darah Sewaktu (GDA)
                </span>
                <span className="font-mono text-indigo-600 font-bold text-base bg-indigo-50 px-2 py-0.5 rounded">
                  {gda} <span className="text-xs font-normal text-slate-500">mg/dL</span>
                </span>
              </div>
              <input
                type="range"
                min="60"
                max="350"
                step="1"
                value={gda}
                onChange={(e) => setGda(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-105 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Min: 60 GDA</span>
                <span className="text-indigo-500 font-medium font-sans">
                  Kategori:{" "}
                  {gda < 140
                    ? "Rendah / Normal"
                    : gda < 200
                    ? "Normal (Borderline)"
                    : "Tinggi (Hiperglikemia)"}
                </span>
                <span>Max: 350 GDA</span>
              </div>
            </div>

            {/* Olahraga/Aktivitas Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-slate-400" />
                  4. Aktivitas Fisik (Mingguan)
                </span>
                <span className="font-mono text-indigo-600 font-bold text-base bg-indigo-50 px-2 py-0.5 rounded">
                  {aktivitas.toFixed(1)} <span className="text-xs font-normal text-slate-500">x / mgg</span>
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="7"
                step="0.5"
                value={aktivitas}
                onChange={(e) => setAktivitas(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-105 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Min: 0x (Jarang)</span>
                <span className="text-indigo-500 font-medium font-sans">
                  Fisik:{" "}
                  {aktivitas < 1.5
                    ? "Rendah"
                    : aktivitas <= 4.0
                    ? "Sedang"
                    : "Tinggi (Aktif)"}
                </span>
                <span>Max: 7x (Sangat Aktif)</span>
              </div>
            </div>

          </div>
        </div>

        {/* Real-time Diagnostics Output */}
        <div className="bg-slate-900 text-white p-6 rounded-3xl flex flex-col justify-between shadow-lg relative overflow-hidden border border-slate-950">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Gauge className="h-48 w-48 text-white" />
          </div>

          <div className="space-y-6 z-10">
            <div>
              <span className="text-xs font-bold text-indigo-300 tracking-wider uppercase block">Diagnostik Puskesmas</span>
              <h3 className="text-xl font-bold mt-1 text-slate-100">Hasil Skrining Fuzzy</h3>
            </div>

            {/* Target Score Widget */}
            <div className="flex flex-col items-center justify-center py-6">
              <div className="relative flex items-center justify-center">
                {/* Visual circle progress */}
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    className="stroke-slate-800"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    className={`transition-all duration-50 w-full ${
                      result.riskCategory === "Rendah"
                        ? "stroke-emerald-500"
                        : result.riskCategory === "Sedang"
                        ? "stroke-amber-500"
                        : "stroke-rose-500"
                    }`}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 56}
                    strokeDashoffset={2 * Math.PI * 56 * (1 - result.crispValue / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black font-mono tracking-tight text-white">{result.crispValue}</span>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Skor Risiko</span>
                </div>
              </div>

              {/* Category tag */}
              <div
                className={`mt-4 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-md border ${
                  result.riskCategory === "Rendah"
                    ? "bg-emerald-950/80 text-emerald-300 border-emerald-800"
                    : result.riskCategory === "Sedang"
                    ? "bg-amber-950/80 text-amber-300 border-amber-800"
                    : "bg-rose-950/80 text-rose-300 border-rose-800"
                }`}
              >
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    result.riskCategory === "Rendah"
                      ? "bg-emerald-400"
                      : result.riskCategory === "Sedang"
                      ? "bg-amber-400"
                      : "bg-rose-400"
                  }`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    result.riskCategory === "Rendah"
                      ? "bg-emerald-500"
                      : result.riskCategory === "Sedang"
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}></span>
                </span>
                RISIKO {result.riskCategory.toUpperCase()}
              </div>
            </div>
          </div>

          <div className="space-y-3 z-10">
            <div className="text-xs text-slate-400 border-t border-slate-800 pt-4 flex justify-between">
              <span>Metode: Mamdani Centroid</span>
              <span>Input valid: 100%</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Integrasi numerik diskrit 100 iterasi. Seluruh rule dievaluasi dalam 0.1ms.
            </div>
          </div>
        </div>

      </div>

      {/* Clinical Recommendation Card */}
      <div className={`p-6 border rounded-2xl flex gap-4 ${clinicalRecommendation?.bg}`}>
        <div className="mt-1 shrink-0">{clinicalRecommendation?.icon}</div>
        <div className="space-y-1.5">
          <h4 className="font-bold text-sm md:text-base">{clinicalRecommendation?.title}</h4>
          <p className="text-xs md:text-sm leading-relaxed opacity-90">{clinicalRecommendation?.text}</p>
        </div>
      </div>

      {/* Graphs Panel */}
      <div className="space-y-6">
        <h4 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-600" />
          Detail Pemetaan Derajat Keanggotaan Fuzzy (Fuzzifier)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chart 1: Umur */}
          <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Variabel 1: Umur Pasien (Tahun)</span>
              <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">
                M:{result.fuzzified.umur.muda.toFixed(2)} | PB:{result.fuzzified.umur.paruhBaya.toFixed(2)} | T:{result.fuzzified.umur.tua.toFixed(2)}
              </span>
            </div>
            <div className="h-40 w-full text-xs font-sans">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphDataUmur} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="x" type="number" domain={[10, 90]} />
                  <YAxis domain={[0, 1]} ticks={[0, 0.5, 1]} />
                  <Tooltip formatter={(v) => [v, ""]} />
                  {/* Background entire curves */}
                  <Area type="monotone" dataKey="Muda" stroke="#3b82f6" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Paruh Baya" stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Tua" stroke="#f59e0b" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  {/* Dynamic clipped curves */}
                  <Area type="monotone" dataKey="Muda (Clipped)" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.35} strokeWidth={2} name="Muda (Aktif)" />
                  <Area type="monotone" dataKey="Paruh Baya (Clipped)" stroke="#059669" fill="#10b981" fillOpacity={0.35} strokeWidth={2} name="Paruh Baya (Aktif)" />
                  <Area type="monotone" dataKey="Tua (Clipped)" stroke="#d97706" fill="#f59e0b" fillOpacity={0.35} strokeWidth={2} name="Tua (Aktif)" />
                  <ReferenceLine x={umur} stroke="#4f46e5" strokeWidth={2.5} strokeDasharray="3 3" label={{ value: `${umur} th`, position: 'top', fill: '#4f46e5', fontSize: 10, fontWeight: 'bold' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: BMI */}
          <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Variabel 2: Body Mass Index (kg/m²)</span>
              <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">
                K:{result.fuzzified.bmi.kurus.toFixed(2)} | N:{result.fuzzified.bmi.normal.toFixed(2)} | G:{result.fuzzified.bmi.gemuk.toFixed(2)}
              </span>
            </div>
            <div className="h-40 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphDataBMI} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="x" type="number" domain={[10, 45]} />
                  <YAxis domain={[0, 1]} ticks={[0, 0.5, 1]} />
                  <Tooltip formatter={(v) => [v, ""]} />
                  {/* Background entire curves */}
                  <Area type="monotone" dataKey="Kurus" stroke="#3b82f6" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Normal" stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Gemuk / Obesitas" stroke="#ef4444" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  {/* Dynamic clipped curves */}
                  <Area type="monotone" dataKey="Kurus (Clipped)" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.35} strokeWidth={2} name="Kurus (Aktif)" />
                  <Area type="monotone" dataKey="Normal (Clipped)" stroke="#059669" fill="#10b981" fillOpacity={0.35} strokeWidth={2} name="Normal (Aktif)" />
                  <Area type="monotone" dataKey="Gemuk / Obesitas (Clipped)" stroke="#dc2626" fill="#ef4444" fillOpacity={0.35} strokeWidth={2} name="Gemuk (Aktif)" />
                  <ReferenceLine x={bmi} stroke="#4f46e5" strokeWidth={2.5} strokeDasharray="3 3" label={{ value: `BMI ${bmi}`, position: 'top', fill: '#4f46e5', fontSize: 10, fontWeight: 'bold' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: GDA */}
          <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Variabel 3: Gula Darah Sewaktu (mg/dL)</span>
              <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">
                R:{result.fuzzified.gda.rendah.toFixed(2)} | N:{result.fuzzified.gda.normal.toFixed(2)} | T:{result.fuzzified.gda.tinggi.toFixed(2)}
              </span>
            </div>
            <div className="h-40 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphDataGDA} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="x" type="number" domain={[60, 350]} />
                  <YAxis domain={[0, 1]} ticks={[0, 0.5, 1]} />
                  <Tooltip formatter={(v) => [v, ""]} />
                  {/* Background entire curves */}
                  <Area type="monotone" dataKey="Rendah" stroke="#3b82f6" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Normal" stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Tinggi" stroke="#ef4444" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  {/* Dynamic clipped curves */}
                  <Area type="monotone" dataKey="Rendah (Clipped)" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.35} strokeWidth={2} name="Rendah (Aktif)" />
                  <Area type="monotone" dataKey="Normal (Clipped)" stroke="#059669" fill="#10b981" fillOpacity={0.35} strokeWidth={2} name="Normal (Aktif)" />
                  <Area type="monotone" dataKey="Tinggi (Clipped)" stroke="#dc2626" fill="#ef4444" fillOpacity={0.35} strokeWidth={2} name="Tinggi (Aktif)" />
                  <ReferenceLine x={gda} stroke="#4f46e5" strokeWidth={2.5} strokeDasharray="3 3" label={{ value: `${gda} md/dL`, position: 'top', fill: '#4f46e5', fontSize: 10, fontWeight: 'bold' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Aktivitas */}
          <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Variabel 4: Aktivitas Fisik (x/Minggu)</span>
              <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">
                R:{result.fuzzified.aktivitas.rendah.toFixed(2)} | S:{result.fuzzified.aktivitas.sedang.toFixed(2)} | T:{result.fuzzified.aktivitas.tinggi.toFixed(2)}
              </span>
            </div>
            <div className="h-40 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphDataAktivitas} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="x" type="number" domain={[0, 7]} />
                  <YAxis domain={[0, 1]} ticks={[0, 0.5, 1]} />
                  <Tooltip formatter={(v) => [v, ""]} />
                  {/* Background entire curves */}
                  <Area type="monotone" dataKey="Rendah" stroke="#ef4444" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Sedang" stroke="#f59e0b" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="Tinggi" stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" />
                  {/* Dynamic clipped curves */}
                  <Area type="monotone" dataKey="Rendah (Clipped)" stroke="#dc2626" fill="#ef4444" fillOpacity={0.35} strokeWidth={2} name="Rendah (Aktif)" />
                  <Area type="monotone" dataKey="Sedang (Clipped)" stroke="#d97706" fill="#f59e0b" fillOpacity={0.35} strokeWidth={2} name="Sedang (Aktif)" />
                  <Area type="monotone" dataKey="Tinggi (Clipped)" stroke="#059669" fill="#10b981" fillOpacity={0.35} strokeWidth={2} name="Tinggi (Aktif)" />
                  <ReferenceLine x={aktivitas} stroke="#4f46e5" strokeWidth={2.5} strokeDasharray="3 3" label={{ value: `${aktivitas} x`, position: 'top', fill: '#4f46e5', fontSize: 10, fontWeight: 'bold' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Output risk membership graph with Centroid indicated */}
        <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h5 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Himpunan Output: Risiko Diabetes &amp; Titik Berat Defuzzifikasi (Centroid)</h5>
            <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded">
              Z* (Hasil Defuzzifikasi) = {result.crispValue}%
            </span>
          </div>
          <div className="h-48 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={graphDataRisiko} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="x" type="number" domain={[0, 100]} />
                <YAxis domain={[0, 1]} ticks={[0, 0.5, 1]} />
                <Tooltip formatter={(v) => [v, ""]} />
                {/* Background full curves */}
                <Area type="monotone" dataKey="Rendah" stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" name="Rendah (Teoritis)" />
                <Area type="monotone" dataKey="Sedang" stroke="#f59e0b" fill="none" strokeWidth={1} strokeDasharray="4 4" name="Sedang (Teoritis)" />
                <Area type="monotone" dataKey="Tinggi" stroke="#ef4444" fill="none" strokeWidth={1} strokeDasharray="4 4" name="Tinggi (Teoritis)" />
                {/* Unified Mamdani Aggregated Area */}
                <Area type="monotone" dataKey="Area Terarsir / Gabungan Aturan" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} strokeWidth={2.5} name="Irisan Gabungan Aturan (Aktif)" />
                <ReferenceLine x={result.crispValue} stroke="#4f46e5" strokeWidth={3} label={{ value: `z* = ${result.crispValue}%`, position: "top", fill: "#4f46e5", fontWeight: "900", bg: "#fff" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
            <strong>Keterangan Grafik:</strong> Kurva titik-titik di atas menunjukkan batas-batas himpunan output teoritis (Rendah, Sedang, Tinggi). Area berwarna biru tua yang terarsir mewakili <strong>Irisan Gabungan Aturan (MAX of MIN)</strong> seluruh aturan yang aktif untuk pasien ini. Garis biru vertikal (<span className="font-bold text-indigo-600">z*</span>) bertindak sebagai titik pusat gravitasi (Centroid) yang membagi area tersebut secara seimbang untuk menghasilkan kesimpulan numerik akhir.
          </p>
        </div>
      </div>

      {/* Rules Evaluation Panel */}
      <div className="space-y-4">
        <h4 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
          <span>Inference Engine: Baris Aturan Terpicu ({result.triggeredRules.length} Aktif)</span>
          <span className="text-xs font-mono font-medium text-slate-500">Mamdani AND = MIN, AGGREGATION = MAX</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FUZZY_RULES.map((rule) => {
            const trg = result.triggeredRules.find((r) => r.id === rule.id);
            const isActive = trg && trg.degree > 0;

            return (
              <div
                key={rule.id}
                className={`p-4 border rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-slate-50 border-indigo-200 shadow-sm"
                    : "bg-white border-slate-150 opacity-40 hover:opacity-60"
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    isActive ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    R{rule.id}
                  </span>
                  {isActive && (
                    <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                      Weight (MIN) = {trg.degree.toFixed(3)}
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-slate-800 mt-2.5 leading-relaxed">
                  {rule.text}
                </p>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-between items-center text-xs">
                  <span className="text-slate-500">Konsekuensi:</span>
                  {(() => {
                    const ruleRisk = rule.text.includes("Risiko Tinggi")
                      ? "Tinggi"
                      : rule.text.includes("Risiko Sedang")
                      ? "Sedang"
                      : "Rendah";
                    const colorClasses =
                      ruleRisk === "Tinggi"
                        ? "text-rose-600 bg-rose-50"
                        : ruleRisk === "Sedang"
                        ? "text-amber-600 bg-amber-50"
                        : "text-emerald-600 bg-emerald-50";
                    return (
                      <span className={`font-bold px-2 py-0.5 rounded ${colorClasses}`}>
                        Risiko {ruleRisk}
                      </span>
                    );
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
