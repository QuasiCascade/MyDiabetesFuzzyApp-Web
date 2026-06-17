/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FuzzifiedValue {
  label: string;
  degree: number;
}

export interface InputVariableState {
  umur: number;
  bmi: number;
  gda: number; // Gula Darah Sewaktu
  aktivitas: number; // Olahraga per minggu (0 - 7)
}

export interface MembershipRange {
  a: number;
  b: number;
  c: number;
  d?: number; // Optional. If set, it's a trapezial membership function
}

export interface FuzzyRule {
  id: number;
  description: string;
  evaluate: (inputs: {
    umur: Record<string, number>;
    bmi: Record<string, number>;
    gda: Record<string, number>;
    aktivitas: Record<string, number>;
  }) => { consequence: string; degree: number };
}

export interface SimulationResult {
  crispValue: number;
  riskCategory: "Rendah" | "Sedang" | "Tinggi";
  fuzzified: {
    umur: Record<string, number>;
    bmi: Record<string, number>;
    gda: Record<string, number>;
    aktivitas: Record<string, number>;
  };
  triggeredRules: Array<{
    id: number;
    description: string;
    consequence: string;
    degree: number;
  }>;
  aggregatedOutput: {
    low: number;
    medium: number;
    high: number;
  };
}
