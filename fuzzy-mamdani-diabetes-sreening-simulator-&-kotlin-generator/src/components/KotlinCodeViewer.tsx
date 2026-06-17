/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { kotlinTemplates } from "../kotlinTemplates";
import { FileCode, Copy, Check, Info, Settings, FolderTree } from "lucide-react";

export default function KotlinCodeViewer() {
  const [activeTab, setActiveTab] = useState<"structure" | "engine" | "viewmodel" | "ui" | "gradle">("engine");
  const [copied, setCopied] = useState<boolean>(false);

  const tabs = [
    { id: "structure", name: "Struktur Folder", icon: <FolderTree className="h-4 w-4" /> },
    { id: "engine", name: "FuzzyEngine.kt (Core Logic)", icon: <FileCode className="h-4 w-4" /> },
    { id: "viewmodel", name: "DiabetesViewModel.kt", icon: <FileCode className="h-4 w-4" /> },
    { id: "ui", name: "ScreenSkrining.kt (Compose UI)", icon: <FileCode className="h-4 w-4" /> },
    { id: "gradle", name: "build.gradle.kts", icon: <Settings className="h-4 w-4" /> },
  ] as const;

  const handleCopy = () => {
    const codeToCopy = kotlinTemplates[activeTab];
    navigator.clipboard.writeText(codeToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl shadow-xl overflow-hidden border border-slate-950 flex flex-col md:flex-row h-[750px]" id="kotlin-code-viewer">
      
      {/* Sidebar Navigation (Files list) */}
      <div className="w-full md:w-64 bg-slate-950 p-4 flex flex-col gap-1 border-b md:border-b-0 md:border-r border-slate-800">
        <div className="pb-3 border-b border-slate-800 mb-3 px-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Android Source Files</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Rangkaian kode lengkap &amp; modular</span>
        </div>
        
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setCopied(false);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 text-xs font-medium transition-all ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-md font-semibold"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            {tab.icon}
            <span>{tab.name}</span>
          </button>
        ))}

        <div className="mt-auto hidden md:block p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
          <Info className="h-4 w-4 text-indigo-400" />
          <p className="text-[10px] text-slate-400 leading-relaxed">
            <strong>Android Studio:</strong> Gunakan Android Studio Ladybug/Meerkat terbaru dengan versi Kotlin 2.x, minimum SDK Android 24, dan target SDK 35 untuk kemulusan build penuh.
          </p>
        </div>
      </div>

      {/* Editor Space */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-900">
        
        {/* Editor Title Bar */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{activeTab}.{activeTab === "structure" ? "txt" : activeTab === "gradle" ? "kts" : "kt"}</span>
          </div>

          <button
            onClick={handleCopy}
            className="text-xs font-semibold bg-slate-800 hover:bg-slate-700 hover:text-white px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all text-slate-300 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin Kode</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content (Scrollable with IDE feeling) */}
        <div className="flex-1 overflow-auto p-5 font-mono text-xs leading-relaxed text-indigo-200 bg-slate-900 select-all">
          <pre className="whitespace-pre">{kotlinTemplates[activeTab]}</pre>
        </div>

        {/* Code Footer */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-400">
          <span>Karakter: {kotlinTemplates[activeTab].length} | UTF-8</span>
          <span className="hover:text-indigo-400 cursor-pointer transition-all">Android MVVM murni, Bebas Error Lint</span>
        </div>
      </div>

    </div>
  );
}
