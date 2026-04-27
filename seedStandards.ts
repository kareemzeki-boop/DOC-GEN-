// Seed script for GFRC Standards
// Run with: node --loader tsx server/seedStandards.ts

import { drizzle } from "drizzle-orm/mysql2";
import { gfrcStandards } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

const STANDARDS_DATA = [
  // ─── UAE STANDARDS ───────────────────────────────────────────────────────
  {
    code: "DCD",
    name: "Dubai Civil Defence",
    category: "uae" as const,
    region: "Dubai",
    description: "Fire resistance classification per UAE Fire & Life Safety Code of Practice. GFRC panels must comply with Class A1 or A2-s1,d0 non-combustibility.",
    requirements: JSON.stringify([
      "Class A1 or A2-s1,d0 non-combustibility",
      "Cone calorimeter or SBI test evidence required for facade cladding",
      "Dubai Municipality NOC requirement for facade systems above 15m",
    ]),
    testMethods: JSON.stringify([
      "Cone Calorimeter Test (ISO 5660-1)",
      "SBI Test (EN 13823)",
    ]),
    limits: JSON.stringify([
      { parameter: "PCS (FIGRA)", limit: "120 W/s", unit: "W/s" },
      { parameter: "LFS", limit: "edge of specimen", unit: "mm" },
      { parameter: "THR600s", limit: "7.5 MJ", unit: "MJ" },
    ]),
    checklistItems: JSON.stringify([
      "NOC obtained",
      "Fire test report attached",
      "Material spec sheet attached",
    ]),
    applicableDocuments: "materials,itr,compliance",
  },
  {
    code: "ADDED",
    name: "Abu Dhabi Civil Defence (ADDED)",
    category: "uae" as const,
    region: "Abu Dhabi",
    description: "Abu Dhabi International Building Code (ADIBC) + IBC 2018 base. GFRC facade panels: non-combustible per ASTM E136 or equivalent.",
    requirements: JSON.stringify([
      "Non-combustible per ASTM E136",
      "High-rise (>23m): full-assembly fire test per NFPA 285 or BS 8414",
      "Seismic design per ASCE 7",
      "Wind load per UAE wind map + ASCE 7 Chapter 30",
    ]),
    testMethods: JSON.stringify([
      "ASTM E136 (Non-combustibility)",
      "NFPA 285 (Multi-story fire test)",
      "BS 8414 (Fire performance of cavity trays)",
    ]),
    limits: JSON.stringify([
      { parameter: "Temperature rise", limit: "50°C", unit: "°C" },
      { parameter: "Mass loss", limit: "5%", unit: "%" },
    ]),
    checklistItems: JSON.stringify([
      "ADDED Approval No. obtained",
      "QCC Registration completed",
      "Seismic zone identified",
      "Design wind speed confirmed",
    ]),
    applicableDocuments: "materials,method,itr,compliance",
  },
  {
    code: "UAE_FIRE_CODE",
    name: "UAE Fire & Life Safety Code of Practice",
    category: "uae" as const,
    region: "UAE",
    description: "Edition 2023 or as amended. Section 6.2 (External wall cladding) and Section 6.4 (Spandrel/infill panels).",
    requirements: JSON.stringify([
      "Full-scale facade fire test report OR certified non-combustible classification",
      "Insulation behind GFRC must be non-combustible or pass composite test",
      "External wall cladding systems must be non-combustible",
    ]),
    testMethods: JSON.stringify([
      "Full-scale facade fire test",
      "Material non-combustibility test",
    ]),
    limits: JSON.stringify([
      { parameter: "Flame spread", limit: "0", unit: "index" },
      { parameter: "Smoke development", limit: "0", unit: "index" },
    ]),
    checklistItems: JSON.stringify([
      "Fire test report attached",
      "Non-combustible classification verified",
      "Insulation specification confirmed",
    ]),
    applicableDocuments: "materials,itr,compliance",
  },
  {
    code: "DM_GREEN",
    name: "Dubai Municipality Green Building Regulations",
    category: "uae" as const,
    region: "Dubai",
    description: "Al Sa'fat rating system compliance. GFRC contribution to thermal performance and recycled content documentation.",
    requirements: JSON.stringify([
      "Al Sa'fat rating compliance",
      "U-value of GFRC assembly documentation",
      "Recycled content documentation if claiming credit",
    ]),
    testMethods: JSON.stringify([
      "Thermal transmittance calculation (U-value)",
      "Recycled content verification",
    ]),
    limits: JSON.stringify([
      { parameter: "U-value", limit: "varies by climate zone", unit: "W/m²K" },
    ]),
    checklistItems: JSON.stringify([
      "Al Sa'fat Rating Target identified",
      "U-value calculation completed",
      "Recycled content verified",
    ]),
    applicableDocuments: "materials,compliance",
  },

  // ─── INTERNATIONAL STANDARDS ────────────────────────────────────────────
  {
    code: "PCI_MNL_130",
    name: "PCI MNL-130 (GFRC Manual)",
    category: "international" as const,
    region: "Global",
    description: "Precast/Prestressed Concrete Institute GFRC Manual. Comprehensive guidance on mix design, mechanical properties, and quality control.",
    requirements: JSON.stringify([
      "AR Glass fiber content: minimum 5% by weight",
      "Alkali-resistant (AR) glass fiber: min 16mm length (spray), 25-50mm (premix)",
      "Water/cement ratio: ≤0.35 (spray), ≤0.40 (premix)",
      "Cement type: Portland Type I/II or equivalent",
      "Sand:cement ratio: 1:1 (spray), up to 1.5:1 (premix)",
      "Minimum skin thickness: 12mm (spray), 19mm (premix)",
    ]),
    testMethods: JSON.stringify([
      "Fiber content (wash-out test)",
      "Modulus of Rupture (MOR)",
      "Bend-Over-Point (BOP)",
      "Compressive strength",
      "Accelerated aging (ASTM C1225)",
    ]),
    limits: JSON.stringify([
      { parameter: "MOR (spray)", limit: "≥10 MPa", unit: "MPa" },
      { parameter: "MOR (premix)", limit: "≥7 MPa", unit: "MPa" },
      { parameter: "BOP", limit: "≥5 MPa", unit: "MPa" },
      { parameter: "Compressive strength", limit: "≥40 MPa", unit: "MPa" },
      { parameter: "Density (spray)", limit: "1900-2200 kg/m³", unit: "kg/m³" },
      { parameter: "Aged MOR retention", limit: "≥65%", unit: "%" },
    ]),
    checklistItems: JSON.stringify([
      "PCI Plant Certification No.",
      "Daily fiber content check",
      "Weekly MOR testing",
      "Monthly density testing",
      "Aged test report attached",
    ]),
    applicableDocuments: "materials,method,itr,compliance",
  },
  {
    code: "ASTM_C1228",
    name: "ASTM C1228 - Flexural/Tensile Bond Test",
    category: "international" as const,
    region: "Global",
    description: "Standard test method for determining the flexural and tensile bond strength of GRC to substrate.",
    requirements: JSON.stringify([
      "Bond strength testing required for adhesive systems",
    ]),
    testMethods: JSON.stringify([
      "Flexural bond test",
      "Tensile bond test",
    ]),
    limits: JSON.stringify([
      { parameter: "Minimum bond strength", limit: "≥1.0 MPa", unit: "MPa" },
    ]),
    checklistItems: JSON.stringify([
      "Bond strength test result (MPa)",
      "Adhesive system specification",
    ]),
    applicableDocuments: "materials,itr,compliance",
  },
  {
    code: "ASTM_C1229",
    name: "ASTM C1229 - Glass Fiber Content",
    category: "international" as const,
    region: "Global",
    description: "Standard test method for determination of glass fiber content in GRC using the wash-out procedure.",
    requirements: JSON.stringify([
      "Glass fiber content determination",
      "Minimum 5% by weight for GFRC",
    ]),
    testMethods: JSON.stringify([
      "Wash-out test (ASTM C1229)",
    ]),
    limits: JSON.stringify([
      { parameter: "Fiber content", limit: "≥5%", unit: "% by weight" },
    ]),
    checklistItems: JSON.stringify([
      "Fiber content test result (%)",
      "Test report attached",
    ]),
    applicableDocuments: "materials,itr,compliance",
  },
  {
    code: "ASTM_C1325",
    name: "ASTM C1325 - GFRC Specification",
    category: "international" as const,
    region: "Global",
    description: "Standard specification for Glass Fiber Reinforced Concrete (GFRC).",
    requirements: JSON.stringify([
      "General GFRC compliance",
      "Material and production requirements",
      "Performance requirements",
    ]),
    testMethods: JSON.stringify([
      "Various ASTM test methods",
    ]),
    limits: JSON.stringify([
      { parameter: "General compliance", limit: "per ASTM C1325", unit: "standard" },
    ]),
    checklistItems: JSON.stringify([
      "ASTM C1325 compliance verified",
      "Material certificates attached",
    ]),
    applicableDocuments: "materials,method,compliance",
  },
  {
    code: "ASTM_E136",
    name: "ASTM E136 - Non-Combustibility",
    category: "international" as const,
    region: "Global",
    description: "Standard test method for behavior of materials in a tube furnace at 750°C.",
    requirements: JSON.stringify([
      "Non-combustible material classification",
    ]),
    testMethods: JSON.stringify([
      "Tube furnace test at 750°C",
    ]),
    limits: JSON.stringify([
      { parameter: "Temperature rise", limit: "≤50°C", unit: "°C" },
      { parameter: "Mass loss", limit: "≤5%", unit: "%" },
    ]),
    checklistItems: JSON.stringify([
      "ASTM E136 test result",
      "Non-combustible classification obtained",
    ]),
    applicableDocuments: "materials,itr,compliance",
  },
  {
    code: "BS_EN_1170",
    name: "BS EN 1170 - GRC Test Methods",
    category: "international" as const,
    region: "Global",
    description: "Test methods for Glass Reinforced Cement (GRC) - Parts 1-8 covering consistency, fiber content, bending strength, impact, density, tensile strength, and weathering.",
    requirements: JSON.stringify([
      "Consistency measurement (flow table)",
      "Fiber content measurement (wash-out)",
      "Bending strength (MOR, BOP)",
      "Impact resistance testing",
      "Absorption and bulk density",
      "Tensile strength",
      "Cyclic weathering test",
    ]),
    testMethods: JSON.stringify([
      "BS EN 1170-1: Consistency",
      "BS EN 1170-2: Fiber content",
      "BS EN 1170-4: Bending strength",
      "BS EN 1170-5: Impact resistance",
      "BS EN 1170-6: Density",
      "BS EN 1170-7: Tensile strength",
      "BS EN 1170-8: Weathering",
    ]),
    limits: JSON.stringify([
      { parameter: "Flow table slump", limit: "varies by type", unit: "mm" },
      { parameter: "Fiber content", limit: "≥5%", unit: "%" },
    ]),
    checklistItems: JSON.stringify([
      "BS EN 1170 test results",
      "All parts applicable verified",
    ]),
    applicableDocuments: "materials,itr,compliance",
  },
  {
    code: "BS_EN_15191",
    name: "BS EN 15191 - GRC Performance Classification",
    category: "international" as const,
    region: "Global",
    description: "Classification of GRC performance into three classes: Class A (low), Class B (standard), Class C (high) based on mechanical properties.",
    requirements: JSON.stringify([
      "Class A: Low performance (basic applications)",
      "Class B: Standard performance (typical cladding)",
      "Class C: High performance (demanding applications)",
    ]),
    testMethods: JSON.stringify([
      "MOR and BOP testing",
      "Performance classification based on results",
    ]),
    limits: JSON.stringify([
      { parameter: "Class A MOR", limit: "≥7 MPa", unit: "MPa" },
      { parameter: "Class B MOR", limit: "≥10 MPa", unit: "MPa" },
      { parameter: "Class C MOR", limit: "≥12 MPa", unit: "MPa" },
    ]),
    checklistItems: JSON.stringify([
      "Performance class determined",
      "MOR/BOP results documented",
      "Class assignment confirmed",
    ]),
    applicableDocuments: "materials,compliance",
  },
  {
    code: "BS_8297",
    name: "BS 8297 - Non-Loadbearing Precast Concrete Cladding",
    category: "international" as const,
    region: "Global",
    description: "Code of practice for design and installation of non-loadbearing precast concrete cladding including GFRC panels.",
    requirements: JSON.stringify([
      "Design requirements for cladding systems",
      "Installation procedures",
      "Durability and maintenance",
    ]),
    testMethods: JSON.stringify([
      "Structural performance testing",
      "Durability assessment",
    ]),
    limits: JSON.stringify([
      { parameter: "Design life", limit: "≥30 years", unit: "years" },
    ]),
    checklistItems: JSON.stringify([
      "BS 8297 design compliance verified",
      "Installation procedures documented",
    ]),
    applicableDocuments: "method,compliance",
  },
  {
    code: "ASCE_7",
    name: "ASCE 7 - Minimum Design Loads",
    category: "international" as const,
    region: "Global",
    description: "Minimum design loads and associated criteria for buildings and other structures. Used in Abu Dhabi ADIBC for wind and seismic design.",
    requirements: JSON.stringify([
      "Wind load design per ASCE 7 Chapter 30",
      "Seismic design per ASCE 7 Chapter 12",
      "Cladding component design",
    ]),
    testMethods: JSON.stringify([
      "Wind load calculation",
      "Seismic load calculation",
    ]),
    limits: JSON.stringify([
      { parameter: "Design wind speed", limit: "varies by location", unit: "m/s" },
      { parameter: "Seismic zone", limit: "varies by location", unit: "zone" },
    ]),
    checklistItems: JSON.stringify([
      "Design wind speed confirmed",
      "Seismic zone identified",
      "Load calculations completed",
    ]),
    applicableDocuments: "method,compliance",
  },
];

async function seedStandards() {
  try {
    console.log("🌱 Seeding GFRC Standards...");
    
    for (const standard of STANDARDS_DATA) {
      await db.insert(gfrcStandards).values(standard);
      console.log(`✅ Inserted: ${standard.code} - ${standard.name}`);
    }
    
    console.log("\n✨ All standards seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seedStandards();
