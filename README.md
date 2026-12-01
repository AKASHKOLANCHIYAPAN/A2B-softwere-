# Adyar Ananda Bhavan (A2B) SmartOps — Restaurant Operations & Live Spatial Twin

> Repository: `A2B-softwere-` — Technical assessment & spatial simulation showcase.

An interactive, end-to-end **Restaurant Operations Command Center & 2D Spatial Simulation System** built with **React 18, TypeScript, Vite, Tailwind CSS, HTML5 2D Canvas (A* Pathfinding), Recharts, and Lucide Icons**.

---

## Live Localhost Previews

- **Live Spatial Simulation App:** `http://127.0.0.1:5173/`
- **Interactive Presentation Slide Preview:** `http://127.0.0.1:5173/presentation.html`
- **PowerPoint Deck:** [`A2B_SmartOps_Presentation.pptx`](./A2B_SmartOps_Presentation.pptx)

---

## Core Functional Modules

1. **Exact 2D Architectural Spatial Twin (`src/components/FloorPlanCanvas.tsx`, `src/simulation/floorPlanLayout.ts`)**
   - Top full-width **Kitchen** (Dosa/Tiffin Griddle, Meals/Curry Line, Sweet Making & Refill Bay, Expedite Window).
   - Left full-height **Dining Area** (18 modular 2-seaters / 36 seats across 4 banks + bottom-left main entrance).
   - Stacked right column: **Sweet Stall** (bordering Kitchen), **Juice & Filter Coffee Stall**, and **Express POS / Billing Desk**.
   - A* shortest-path navigation (`findPathAStar`), `1x/2x/5x` speed controls, `Spawn Rush`, and real-time `Heatmap` overlay.

2. **Minimal-Step Express POS (`src/components/ExpressPosPanel.tsx`)**
   - Engineered for **≤ 2 taps per order** (1-Tap Instant & 2-Tap Confirm) vs 6–8 steps in legacy POS.
   - Instant **Auto-Routing KOT** splitting combos across Kitchen Griddle, Sweet Stall, and Juice Stall.

3. **Sweet Stall Management (`src/components/SweetStallPanel.tsx`)**
   - Live physical tray stacks (kg/pieces) & shelf-life monitoring across 5 trays.
   - **Auto-Replenishment (<25%):** Automatically fires a Kitchen Sweet Bay ticket and animates the Sweet Stall attendant walking to restock.
   - **Bulk & Festive Pre-Orders** reserving stock ahead of walk-in demand.

4. **Small-Space Dynamic Table & Chair Management (`src/components/DiningTablesPanel.tsx`)**
   - Modular 2-seaters dynamically **auto-merge** into 4-seaters and 6-seaters for families in Upper Dining while protecting Entrance seats (`BANK_D`) for solo/duo turnover, and **auto-split** upon cleaning.

5. **Occasion-Driven Kitchen KDS (`src/components/KitchenKdsPanel.tsx`)**
   - Live switching across `Normal Weekday`, `Morning Tiffin Rush`, `Weekend Family Peak`, and `Diwali / Festival Surge`.
   - Automatic **Batch-Cooking Grouping** and **Predictive Par-Cooking Buffer**.

6. **Data-Driven Kitchen-to-Table Delivery Time Optimizer (`src/components/OptimizerLabPanel.tsx`)**
   - Compares **`Standard Ops` vs `Data-Driven Optimized`** in real time using:
     1. Zone-Based Runner Assignment
     2. Order Batching (Cluster Delivery)
     3. Predictive Par-Cooking
     4. Synchronized Beverage + Food Dispatch (`SYNC_HOLD`)

7. **Live Employee Work Status & Automated Daily HR Mail (`src/components/StaffTrackerPanel.tsx`, `src/components/HrMailReportPanel.tsx`)**
   - Tracks 8 named employees with map spotlighting, distance walked (m), utilization %, >90% burnout alert, simulated HR email dispatch, and HTML/CSV export.

---

## Error-Minimization Engineering Practices

- **Strict TypeScript Compiler Gates:** `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true` enforced via `npm run build` (`tsc -b && vite build`).
- **Decoupled 60fps Canvas Loop:** High-frequency agent movement reads directly from a mutable `liveRef` in `SimulationProvider`, preventing React re-render overhead.
- **State-Machine & Physical Guardrails:** Pre-ordered POS Dine-In guests bypass duplicate table ordering on arrival; runners strictly match pickup stations (`EXPEDITE_PICKUP` vs `JUICE_RUNNER_PICKUP`).
- **Deterministic + Stochastic Invariant Verification:** Automated Node/ESBuild verification harness tests 320+ simulated seconds across multiple occasions and modes, confirming zero `NaN` values, 24-seat merge/split conservation, and `<25%` sweet refill execution.

---

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
