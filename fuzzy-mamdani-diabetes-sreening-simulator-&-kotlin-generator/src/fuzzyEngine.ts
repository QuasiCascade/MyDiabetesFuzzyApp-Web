/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SimulationResult } from "./types";

// Helper for Triangular Membership
export function getTriangleMembership(x: number, a: number, b: number, c: number): number {
  if (x <= a || x >= c) return 0.0;
  if (x > a && x <= b) {
    return (b - a) === 0 ? 1.0 : (x - a) / (b - a);
  }
  if (x > b && x < c) {
    return (c - b) === 0 ? 1.0 : (c - x) / (c - b);
  }
  return 0.0;
}

// Helper for Trapezoidal Membership
export function getTrapezoidMembership(x: number, a: number, b: number, c: number, d: number): number {
  if (x <= a || x >= d) return 0.0;
  if (x >= b && x <= c) return 1.0;
  if (x > a && x < b) {
    return (b - a) === 0 ? 1.0 : (x - a) / (b - a);
  }
  if (x > c && x < d) {
    return (d - c) === 0 ? 1.0 : (d - x) / (d - c);
  }
  return 0.0;
}

// ----------------------------------------------------
// 1. UMUR MEMBERSHIPS
// ----------------------------------------------------
// Muda: Trapezoid [0, 0, 30, 45]
// Paruh Baya: Triangle [35, 50, 65]
// Tua: Trapezoid [55, 68, 100, 100]
export function getUmurMemberships(x: number) {
  return {
    muda: getTrapezoidMembership(x, 0, 0, 30, 45),
    paruhBaya: getTriangleMembership(x, 35, 50, 65),
    tua: getTrapezoidMembership(x, 55, 68, 100, 100)
  };
}

// ----------------------------------------------------
// 2. BMI MEMBERSHIPS
// ----------------------------------------------------
// Kurus: Trapezoid [0, 0, 17.0, 18.5]
// Normal: Triangle [18.0, 21.7, 25.0]
// Gemuk/Obesitas: Trapezoid [24.0, 27.5, 50.0, 50.0]
export function getBMIMemberships(x: number) {
  return {
    kurus: getTrapezoidMembership(x, 0, 0, 17.0, 18.5),
    normal: getTriangleMembership(x, 18.0, 21.75, 25.0),
    gemuk: getTrapezoidMembership(x, 24.0, 27.5, 50.0, 50.0)
  };
}

// ----------------------------------------------------
// 3. GULA DARAH SEWAKTU (GDA) MEMBERSHIPS
// ----------------------------------------------------
// Rendah: Trapezoid [0, 0, 100, 140]
// Normal: Triangle [120, 160, 200]
// Tinggi: Trapezoid [180, 220, 500, 500]
export function getGDAMemberships(x: number) {
  return {
    rendah: getTrapezoidMembership(x, 0, 0, 100, 140),
    normal: getTriangleMembership(x, 120, 160, 200),
    tinggi: getTrapezoidMembership(x, 180, 220, 500, 500)
  };
}

// ----------------------------------------------------
// 4. AKTIVITAS FISIK MEMBERSHIPS
// ----------------------------------------------------
// Rendah: Trapezoid [0, 0, 1, 3] (Jarang)
// Sedang: Triangle [1.5, 3, 5] (1-3x/minggu)
// Tinggi: Trapezoid [4, 5.5, 7, 7] (>= 4x/minggu)
export function getAktivitasMemberships(x: number) {
  return {
    rendah: getTrapezoidMembership(x, 0, 0, 1, 3),
    sedang: getTriangleMembership(x, 1.5, 3, 5),
    tinggi: getTrapezoidMembership(x, 4, 5.5, 7, 7)
  };
}

// ----------------------------------------------------
// 5. RISIKO DIABETES OUTPUT MEMBERSHIPS (0 to 100)
// ----------------------------------------------------
// Rendah: Trapezoid [0, 0, 20, 40]
// Sedang: Triangle [25, 50, 75]
// Tinggi: Trapezoid [60, 80, 100, 100]
export function getRisikoMemberships(x: number) {
  return {
    rendah: getTrapezoidMembership(x, 0, 0, 20, 40),
    sedang: getTriangleMembership(x, 25, 50, 75),
    tinggi: getTrapezoidMembership(x, 60, 80, 100, 100)
  };
}

// Rule Base definitions interface
interface RulesInput {
  umur: { muda: number; paruhBaya: number; tua: number };
  bmi: { kurus: number; normal: number; gemuk: number };
  gda: { rendah: number; normal: number; tinggi: number };
  aktivitas: { rendah: number; sedang: number; tinggi: number };
}

// Complete 24 Mamdani Inference Rules
export const FUZZY_RULES = [
  {
    id: 1,
    text: "IF BMI Gemuk AND GDA Tinggi THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.bmi.gemuk, i.gda.tinggi)
    })
  },
  {
    id: 2,
    text: "IF Umur Tua AND GDA Tinggi THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.umur.tua, i.gda.tinggi)
    })
  },
  {
    id: 3,
    text: "IF GDA Tinggi AND Aktivitas Rendah THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.gda.tinggi, i.aktivitas.rendah)
    })
  },
  {
    id: 4,
    text: "IF Umur Tua AND BMI Gemuk THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.umur.tua, i.bmi.gemuk)
    })
  },
  {
    id: 5,
    text: "IF Umur Paruh Baya AND GDA Tinggi THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.umur.paruhBaya, i.gda.tinggi)
    })
  },
  {
    id: 6,
    text: "IF Umur Paruh Baya AND BMI Gemuk AND Aktivitas Rendah THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.umur.paruhBaya, i.bmi.gemuk, i.aktivitas.rendah)
    })
  },
  {
    id: 7,
    text: "IF BMI Gemuk AND Aktivitas Rendah THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.bmi.gemuk, i.aktivitas.rendah)
    })
  },
  {
    id: 8,
    text: "IF Umur Tua AND BMI Gemuk AND GDA Tinggi THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: Math.min(i.umur.tua, i.bmi.gemuk, i.gda.tinggi)
    })
  },
  {
    id: 9,
    text: "IF GDA Tinggi THEN Risiko Tinggi",
    eval: (i: RulesInput) => ({
      risk: "Tinggi",
      val: i.gda.tinggi
    })
  },
  {
    id: 10,
    text: "IF BMI Normal AND Aktivitas Rendah THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.bmi.normal, i.aktivitas.rendah)
    })
  },
  {
    id: 11,
    text: "IF GDA Normal AND Aktivitas Sedang THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.gda.normal, i.aktivitas.sedang)
    })
  },
  {
    id: 12,
    text: "IF BMI Normal AND GDA Normal THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.bmi.normal, i.gda.normal)
    })
  },
  {
    id: 13,
    text: "IF Umur Paruh Baya AND BMI Normal THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.umur.paruhBaya, i.bmi.normal)
    })
  },
  {
    id: 14,
    text: "IF Umur Tua AND BMI Normal THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.umur.tua, i.bmi.normal)
    })
  },
  {
    id: 15,
    text: "IF BMI Gemuk AND Aktivitas Tinggi THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.bmi.gemuk, i.aktivitas.tinggi)
    })
  },
  {
    id: 16,
    text: "IF Umur Paruh Baya AND Aktivitas Sedang THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.umur.paruhBaya, i.aktivitas.sedang)
    })
  },
  {
    id: 17,
    text: "IF Umur Tua AND Aktivitas Tinggi THEN Risiko Sedang",
    eval: (i: RulesInput) => ({
      risk: "Sedang",
      val: Math.min(i.umur.tua, i.aktivitas.tinggi)
    })
  },
  {
    id: 18,
    text: "IF Umur Muda AND BMI Normal AND GDA Rendah AND Aktivitas Tinggi THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.umur.muda, i.bmi.normal, i.gda.rendah, i.aktivitas.tinggi)
    })
  },
  {
    id: 19,
    text: "IF Umur Muda AND BMI Kurus AND GDA Rendah THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.umur.muda, i.bmi.kurus, i.gda.rendah)
    })
  },
  {
    id: 20,
    text: "IF Umur Muda AND BMI Normal AND Aktivitas Tinggi THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.umur.muda, i.bmi.normal, i.aktivitas.tinggi)
    })
  },
  {
    id: 21,
    text: "IF GDA Rendah AND Aktivitas Tinggi THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.gda.rendah, i.aktivitas.tinggi)
    })
  },
  {
    id: 22,
    text: "IF BMI Normal AND Aktivitas Tinggi THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.bmi.normal, i.aktivitas.tinggi)
    })
  },
  {
    id: 23,
    text: "IF Umur Muda AND GDA Rendah THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.umur.muda, i.gda.rendah)
    })
  },
  {
    id: 24,
    text: "IF Umur Muda AND Aktivitas Tinggi THEN Risiko Rendah",
    eval: (i: RulesInput) => ({
      risk: "Rendah",
      val: Math.min(i.umur.muda, i.aktivitas.tinggi)
    })
  }
];

// ----------------------------------------------------
// FULL MAMDANI SIMULATION
// ----------------------------------------------------
export function runFuzzySimulation(
  umur: number,
  bmi: number,
  gda: number,
  aktivitas: number
): SimulationResult {
  // Step 1: Fuzzification
  const uMem = getUmurMemberships(umur);
  const bMem = getBMIMemberships(bmi);
  const gMem = getGDAMemberships(gda);
  const aMem = getAktivitasMemberships(aktivitas);

  const inputs: RulesInput = {
    umur: { muda: uMem.muda, paruhBaya: uMem.paruhBaya, tua: uMem.tua },
    bmi: { kurus: bMem.kurus, normal: bMem.normal, gemuk: bMem.gemuk },
    gda: { rendah: gMem.rendah, normal: gMem.normal, tinggi: gMem.tinggi },
    aktivitas: { rendah: aMem.rendah, sedang: aMem.sedang, tinggi: aMem.tinggi }
  };

  // Step 2: Rules Evaluation (Mamdani: min inference)
  const rulesImpact = FUZZY_RULES.map((rule) => {
    const result = rule.eval(inputs);
    return {
      id: rule.id,
      description: rule.text,
      consequence: result.risk,
      degree: result.val
    };
  });

  // Step 3: Aggregation (Mamdani: max aggregation for each output set)
  let aggLow = 0;
  let aggMedium = 0;
  let aggHigh = 0;

  rulesImpact.forEach((imp) => {
    if (imp.consequence === "Rendah") {
      aggLow = Math.max(aggLow, imp.degree);
    } else if (imp.consequence === "Sedang") {
      aggMedium = Math.max(aggMedium, imp.degree);
    } else if (imp.consequence === "Tinggi") {
      aggHigh = Math.max(aggHigh, imp.degree);
    }
  });

  // Step 4: Defuzzification via Centroid (Center of Gravity)
  // Discretize output space: z from 0 to 100 with step size delta_z = 1.0 (101 points total)
  let sumNumerator = 0;
  let sumDenominator = 0;

  const stepSize = 1;
  for (let z = 0; z <= 100; z += stepSize) {
    const rMem = getRisikoMemberships(z);
    
    // Conjunction with aggregated firing strength
    const muLowCut = Math.min(rMem.rendah, aggLow);
    const muMedCut = Math.min(rMem.sedang, aggMedium);
    const muHighCut = Math.min(rMem.tinggi, aggHigh);
    
    // Aggregation of cut shapes (MAX)
    const muAgg = Math.max(muLowCut, muMedCut, muHighCut);

    sumNumerator += z * muAgg;
    sumDenominator += muAgg;
  }

  // Handle division by zero if no rules fire
  let crispValue = 0;
  if (sumDenominator > 0.0001) {
    crispValue = sumNumerator / sumDenominator;
  } else {
    // Fallback default: if absolutely nothing is triggered, return neutral score 50.0
    crispValue = 50.0;
  }

  // Determine categorical classification
  let riskCategory: "Rendah" | "Sedang" | "Tinggi" = "Rendah";
  if (crispValue < 40) {
    riskCategory = "Rendah";
  } else if (crispValue <= 70) {
    riskCategory = "Sedang";
  } else {
    riskCategory = "Tinggi";
  }

  // Pack and return standard results
  return {
    crispValue: parseFloat(crispValue.toFixed(2)),
    riskCategory,
    fuzzified: inputs,
    triggeredRules: rulesImpact.filter(r => r.degree > 0),
    aggregatedOutput: {
      low: aggLow,
      medium: aggMedium,
      high: aggHigh
    }
  };
}
