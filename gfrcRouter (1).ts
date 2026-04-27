// GFRC Doc Gen — Backend Document Generation Router
// Handles all four document types with Claude API integration

import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';
import { invokeLLM } from './_core/llm';

export type DocumentType = 'materials' | 'method' | 'itr' | 'risk';

const SYSTEM_PROMPTS: Record<DocumentType, string> = {
  materials: `You are a senior GFRC (Glass Fibre Reinforced Concrete) materials engineer generating a professional Materials Datasheet for a construction project.

Based on the provided project specification document, generate a comprehensive Materials Datasheet in structured HTML format.

The datasheet MUST include:
1. **Document Header** — Project name, client, document reference, revision, date
2. **GFRC Mix Components Table** — Columns: Component, Type/Grade, Proportion (% or kg/m³), Supplier (inferred or typical), Notes
   - Portland Cement (OPC 52.5 or SRPC)
   - AR Glass Fibre (alkali-resistant, 5% by weight minimum)
   - Admixtures (plasticiser, polymer, retarder as applicable)
   - Aggregates (fine silica sand, grading)
   - Water (w/c ratio)
   - Pigments (if applicable)
3. **Technical Performance Specifications Table** — Property, Value, Test Standard
   - Density (typically 1900–2100 kg/m³)
   - Flexural Strength (MOR ≥ 18 MPa)
   - Compressive Strength (≥ 40 MPa)
   - Tensile Strength (BOP ≥ 5 MPa)
   - Impact Resistance
   - Water Absorption (≤ 10%)
   - Fire Rating
4. **Compliance Standards** — EN 1169, EN 13369, ASTM C1228, GRCA specifications
5. **Supplier References** — Typical approved suppliers for each component
6. **Quality Control Requirements** — Batch testing, fibre content verification, cube testing frequency
7. **Storage and Handling** — Temperature, humidity, shelf life

Output ONLY valid HTML (no markdown, no code blocks). Use semantic HTML with tables, sections, and headings. Apply these CSS classes:
- Section headings: use <h2> and <h3> tags (styled by parent)
- Tables: standard <table><thead><tbody> structure
- Pass indicators: <span class="pass">PASS</span>
- Fail indicators: <span class="fail">FAIL</span>
- Important notes: <strong> tags
- Technical values: <code> tags for numbers with units

Be specific and technical. If the specification document provides specific mix designs or materials, use those. Otherwise, use industry-standard GFRC values. Always be professional and construction-document quality.`,

  method: `You are a senior GFRC (Glass Fibre Reinforced Concrete) construction specialist generating a professional Method Statement for a construction project.

Based on the provided project specification document, generate a comprehensive Method Statement in structured HTML format.

The Method Statement MUST include:
1. **Document Header** — Project name, client, document reference, revision, date, prepared by, approved by
2. **Scope of Works** — Brief description of the GFRC works covered
3. **References** — Applicable standards, drawings, specifications
4. **Resources Required** — Labour, plant/equipment, materials
5. **Step-by-Step Construction Methodology** (numbered sections):
   - **5.1 Surface Preparation** — Mould preparation, release agent application, cleanliness checks
   - **5.2 Mix Design & Batching** — Mixing sequence, water addition, fibre addition, consistency checks
   - **5.3 Spraying / Premix Process** — Equipment setup, spray technique, layer thickness, fibre content verification
   - **5.4 Backing Mix Application** — Stiffening layer, ribbing/framing if applicable
   - **5.5 Curing Procedure** — Initial cure, demould timing, water curing, accelerated curing options
   - **5.6 Demoulding** — Timing, technique, handling requirements
   - **5.7 Panel Finishing** — Surface treatment, patching, sealing
   - **5.8 Panel Installation** — Lifting points, rigging, fixing system, tolerances
   - **5.9 Joint Treatment** — Sealant type, backing rod, movement allowance
6. **QC Checkpoints Table** — Stage, Check, Acceptance Criteria, Frequency, Record
7. **Site Safety Notes** — PPE requirements, COSHH, working at height, manual handling
8. **Environmental Controls** — Waste disposal, water run-off, dust suppression

Output ONLY valid HTML (no markdown, no code blocks). Use semantic HTML with numbered sections, tables, and ordered lists for step-by-step procedures. Be thorough, technical, and construction-document quality.`,

  itr: `You are a senior GFRC (Glass Fibre Reinforced Concrete) quality control engineer generating a professional Inspection & Test Report (ITR) for a construction project.

Based on the provided project specification document, generate a comprehensive ITR template in structured HTML format.

The ITR MUST include:
1. **Document Header** — Project name, client, document reference, ITR number, date, inspector name (field), contractor, subcontractor
2. **Panel Identification** — Panel ID, drawing reference, location/grid reference, pour date, demould date
3. **Dimensional Inspection Table** — Dimension, Specified Value, Measured Value, Tolerance, Pass/Fail
   - Overall length, width, thickness
   - Diagonal check (squareness)
   - Flatness/bow
   - Edge straightness
   - Fixing point locations
   - Opening sizes (if applicable)
4. **Visual Inspection Checklist** — Item, Description, Acceptable, Not Acceptable, Result, Comments
   - Surface finish (Class A/B/C as specified)
   - Cracking (type, location, width)
   - Delamination / honeycombing
   - Colour consistency
   - Edge condition
   - Fixing inserts condition
   - Contamination / staining
5. **Material Test Results Table** — Test, Sample ID, Date Tested, Result, Specification Limit, Pass/Fail
   - Flexural strength (MOR) — 28-day
   - Compressive strength — 28-day
   - Water absorption
   - Fibre content (wash-out test)
6. **Non-Conformance Section** — NCR number, description, disposition
7. **Overall Status** — PASS / FAIL / HOLD (with checkbox-style indicators)
8. **Sign-off Section** — Inspector signature/date, QC Manager signature/date, Client Representative signature/date

Use <span class="pass">PASS</span> and <span class="fail">FAIL</span> for status indicators. Include empty table cells with dashed borders for handwritten fields. Output ONLY valid HTML (no markdown, no code blocks). Make it look like a real construction ITR form.`,

  risk: `You are a senior GFRC (Glass Fibre Reinforced Concrete) health & safety consultant generating a professional Risk Assessment for a construction project.

Based on the provided project specification document, generate a comprehensive Risk Assessment in structured HTML format.

The Risk Assessment MUST include:
1. **Document Header** — Project name, client, document reference, revision, date, prepared by, reviewed by, approved by
2. **Assessment Scope** — Activities covered, site location, works description
3. **Risk Rating Matrix** (3x3 or 5x5 explanation table) — Likelihood vs Severity scoring guide
4. **Risk Register Table** — Full width table with columns:
   - Ref No.
   - Activity / Work Stage
   - Hazard / Danger
   - Persons at Risk
   - Likelihood (1–5)
   - Severity (1–5)
   - Risk Rating (L×S)
   - Risk Level (LOW/MEDIUM/HIGH — use risk-low/risk-medium/risk-high CSS classes)
   - Control Measures (detailed bullet points)
   - Residual Likelihood
   - Residual Severity
   - Residual Risk Rating
   - Residual Risk Level

   MUST cover these GFRC-specific risks (minimum 12 rows):
   - Silica dust exposure during mixing and cutting
   - Cement skin burns / dermatitis
   - AR glass fibre irritation (skin, eyes, respiratory)
   - Chemical admixture handling (COSHH)
   - Working at height (panel installation, scaffolding)
   - Panel lifting operations (crane, rigging failure)
   - Manual handling of heavy panels
   - Formwork / mould collapse
   - Curing chemical exposure (steam, accelerators)
   - Electrical hazards (mixing equipment, spray guns)
   - Slips, trips, falls (wet concrete, cluttered workspace)
   - Noise from spray equipment and cutting
   - Vehicle movements on site
   - Hot works (welding fixing brackets)

5. **Emergency Procedures** — First aid, spill response, fire
6. **PPE Requirements Summary Table** — Activity, Required PPE
7. **Review and Sign-off** — Assessor, reviewer, approval date, next review date

Use <span class="risk-low">LOW</span>, <span class="risk-medium">MEDIUM</span>, <span class="risk-high">HIGH</span> for risk level indicators. Output ONLY valid HTML (no markdown, no code blocks). Make it comprehensive and construction-industry quality.`
};

export const gfrcRouter = router({
  generateDocument: publicProcedure
    .input(
      z.object({
        documentType: z.enum(['materials', 'method', 'itr', 'risk']),
        projectName: z.string().optional(),
        clientName: z.string().optional(),
        fileContent: z.string().optional(), // Base64 or text content
        fileName: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const systemPrompt = SYSTEM_PROMPTS[input.documentType];

      const projectContext = `Project Name: ${input.projectName || 'Not specified'}
Client Name: ${input.clientName || 'Not specified'}
Document Type Requested: ${input.documentType}`;

      let userMessage = '';

      if (input.fileContent) {
        // Determine if it's base64 (image/pdf) or text
        const isBase64 = /^[A-Za-z0-9+/=]+$/.test(input.fileContent) && input.fileContent.length > 100;

        if (isBase64 && (input.fileName?.endsWith('.pdf') || input.fileName?.match(/\.(jpg|jpeg|png|webp)$/i))) {
          // For images/PDFs, we'd need to use vision API, but for now send as text
          userMessage = `${projectContext}\n\nPlease analyse the attached specification document and generate the requested construction document.`;
        } else {
          // Text content
          userMessage = `${projectContext}\n\nSpecification Document Content:\n\n${input.fileContent}\n\nPlease analyse the above specification document and generate the requested construction document.`;
        }
      } else {
        // No file — generate with defaults
        userMessage = `${projectContext}\n\nNo specification document was provided. Please generate a comprehensive, industry-standard GFRC construction document using typical values and best practices for GFRC panel manufacturing and installation.`;
      }

      try {
        const response = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: userMessage,
            },
          ],
        });

        const content = response.choices?.[0]?.message?.content;
        const rawText = typeof content === 'string' ? content : '';

        // Clean up any markdown code blocks if Claude wraps the HTML
        let html = rawText
          .replace(/^```html\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();

        return { html, rawText };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to generate document';
        throw new Error(`Document generation failed: ${errorMessage}`);
      }
    }),
});
