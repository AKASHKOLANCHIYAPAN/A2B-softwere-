import React, { useEffect, useRef, useState } from 'react';
import { Flame, Pause, Play, Sparkles, Users, Zap } from 'lucide-react';
import {
  HEATMAP_CELL_SIZE,
  HEATMAP_COLS,
  HEATMAP_ROWS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  ZONES,
} from '../simulation/floorPlanLayout';
import { useSimulation } from '../store/useSimulationStore';
import { DiningTableUnit, EmployeeAgent, SimulationState } from '../types/ops';

interface FloorPlanCanvasProps {
  compact?: boolean;
  onZoneClick?: (zoneId: string) => void;
}

interface HoverInfo {
  title: string;
  subtitle: string;
  screenX: number;
  screenY: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function renderFloorPlan(ctx: CanvasRenderingContext2D, state: SimulationState, nowSec: number): void {
  ctx.save();
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Outer architectural slab
  ctx.fillStyle = '#F7F3EA';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Subtle architectural tile grid
  ctx.strokeStyle = 'rgba(180, 170, 152, 0.16)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= LOGICAL_WIDTH; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, LOGICAL_HEIGHT);
    ctx.stroke();
  }
  for (let gy = 0; gy <= LOGICAL_HEIGHT; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(LOGICAL_WIDTH, gy);
    ctx.stroke();
  }

  // 1. KITCHEN (Top Full Width)
  const k = ZONES.KITCHEN;
  drawRoundedRect(ctx, k.x, k.y, k.w, k.h, 12);
  ctx.fillStyle = '#EFF3F8';
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Kitchen Label
  ctx.fillStyle = '#334155';
  ctx.font = '700 11px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('KITCHEN • HOT LINE, SWEET BAY & EXPEDITE', k.x + 14, k.y + 18);

  // Kitchen Sub-stations
  drawKitchenStation(
    ctx,
    ZONES.GRIDDLE,
    'DOSA / TIFFIN GRIDDLE',
    '#EA580C',
    '#FFF7ED',
    state.tickets.filter((t) => t.station === 'KITCHEN_GRIDDLE' && (t.status === 'QUEUED' || t.status === 'COOKING')).length,
    'griddle',
    nowSec
  );
  drawKitchenStation(
    ctx,
    ZONES.MEALS_LINE,
    'MEALS / CURRY LINE',
    '#D97706',
    '#FFFBEB',
    state.tickets.filter((t) => t.station === 'KITCHEN_MEALS' && (t.status === 'QUEUED' || t.status === 'COOKING')).length,
    'meals',
    nowSec
  );
  drawKitchenStation(
    ctx,
    ZONES.SWEET_BAY,
    'SWEET MAKING & REFILL BAY',
    '#B45309',
    '#FEF3C7',
    state.sweetTrays.filter((t) => t.refillPending).length,
    'sweetbay',
    nowSec
  );

  // Expedite / Pass-Through Window
  const exp = ZONES.EXPEDITE_WINDOW;
  drawRoundedRect(ctx, exp.x, exp.y, exp.w, exp.h, 6);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#92400E';
  ctx.font = '700 9px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXPEDITE / PASS-THROUGH', exp.x + exp.w / 2, exp.y + 11);
  ctx.textAlign = 'left';

  // Render Ready Dishes waiting on Expedite Pass-Through
  const readyExpedite = state.tickets.filter(
    (t) =>
      t.status === 'READY' &&
      (t.station === 'KITCHEN_GRIDDLE' || t.station === 'KITCHEN_MEALS')
  );
  readyExpedite.slice(0, 7).forEach((t, idx) => {
    const px = exp.x + 18 + idx * 22;
    const py = exp.y + 20;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = t.batchGroupId ? '#F59E0B' : '#EA580C';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  // Staff Service Door (Kitchen Sweet Bay <-> Sweet Stall)
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(526, 204, 50, 14);
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(526, 204, 50, 14);
  ctx.fillStyle = '#78350F';
  ctx.font = '700 7.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('REFILL DOOR', 551, 214);
  ctx.textAlign = 'left';

  // 2. DINING AREA (Left Column, Full Height down to Entrance)
  const d = ZONES.DINING_AREA;
  drawRoundedRect(ctx, d.x, d.y, d.w, d.h, 12);
  ctx.fillStyle = '#FFFDF8';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '700 11px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('DINING AREA', d.x + 14, d.y + 20);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 9px Inter, sans-serif';
  ctx.fillText('18 Modular Tables (36 Seats) • Auto-Merge', d.x + 94, d.y + 20);

  // Zone Divider in Optimized Mode
  if (state.mode === 'OPTIMIZED') {
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(5, 150, 105, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(d.x + 10, 465);
    ctx.lineTo(d.x + d.w - 10, 465);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#059669';
    ctx.font = '700 8.5px Inter, sans-serif';
    ctx.fillText('UPPER ZONE • RUNNER 1', d.x + 14, 459);
    ctx.fillText('LOWER ZONE • RUNNER 2 (QUICK TURNOVER)', d.x + 14, 477);
  }

  // Right-side dining partition wall with 3 open archways
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(317, 290, 5, 205); // Upper partition
  ctx.fillRect(317, 560, 5, 195); // Lower partition

  // Main Entrance at Bottom-Left
  const ent = ZONES.ENTRANCE;
  ctx.fillStyle = '#D97706';
  ctx.fillRect(ent.x, ent.y - 2, ent.w, 8);
  ctx.fillStyle = '#FFFBEB';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, ent.x + 4, ent.y - 20, ent.w - 8, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#92400E';
  ctx.font = '700 8.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▲ ENTRANCE / EXIT ▼', ent.x + ent.w / 2, ent.y - 9);
  ctx.textAlign = 'left';

  // Promenade Label
  ctx.save();
  ctx.translate(366, 460);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(100, 116, 139, 0.5)';
  ctx.font = '600 8.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CUSTOMER TAKEAWAY PROMENADE', 0, 0);
  ctx.restore();

  // 3. RIGHT COLUMN STACKED STALLS
  drawSweetStallZone(ctx, state, nowSec);
  drawJuiceStallZone(ctx, state, nowSec);
  drawExpressPosZone(ctx, state);

  // 4. HEATMAP OVERLAY (if toggled ON)
  if (state.showHeatmap) {
    for (let r = 0; r < HEATMAP_ROWS; r++) {
      for (let c = 0; c < HEATMAP_COLS; c++) {
        const val = state.heatmapGrid[r][c];
        if (val < 0.25) continue;
        const norm = Math.min(1, val / 6.5);
        const cx = c * HEATMAP_CELL_SIZE + HEATMAP_CELL_SIZE / 2;
        const cy = r * HEATMAP_CELL_SIZE + HEATMAP_CELL_SIZE / 2;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, HEATMAP_CELL_SIZE * 1.15);
        const rCol = 239;
        const gCol = Math.round(180 * (1 - norm * 0.8));
        const bCol = 25;
        grad.addColorStop(0, `rgba(${rCol}, ${gCol}, ${bCol}, ${0.55 * norm})`);
        grad.addColorStop(1, `rgba(${rCol}, ${gCol}, ${bCol}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(
          cx - HEATMAP_CELL_SIZE * 1.15,
          cy - HEATMAP_CELL_SIZE * 1.15,
          HEATMAP_CELL_SIZE * 2.3,
          HEATMAP_CELL_SIZE * 2.3
        );
      }
    }
  }

  // 5. MODULAR DINING TABLES
  for (const tbl of state.tables) {
    if (tbl.mergedIntoId !== null) continue;
    drawModularTable(ctx, tbl, state, nowSec);
  }

  // 6. CUSTOMERS
  for (const cust of state.customers) {
    // Draw tiny cluster for multi-person parties
    const dots = Math.min(3, cust.partySize);
    for (let i = 0; i < dots; i++) {
      const offsetX = dots === 1 ? 0 : (i - (dots - 1) / 2) * 7;
      const offsetY = dots === 1 ? 0 : (i % 2 === 0 ? -3 : 3);
      ctx.beginPath();
      ctx.arc(cust.x + offsetX, cust.y + offsetY, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = cust.color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (cust.partySize >= 3) {
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 8px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${cust.partySize}p`, cust.x, cust.y - 11);
      ctx.textAlign = 'left';
    }
  }

  // 7. EMPLOYEES (with selected highlight & path preview)
  for (const emp of state.employees) {
    drawEmployeeAvatar(ctx, emp, state.selectedEmployeeId === emp.id, nowSec);
  }

  ctx.restore();
}

function drawKitchenStation(
  ctx: CanvasRenderingContext2D,
  zone: { x: number; y: number; w: number; h: number },
  title: string,
  accent: string,
  fill: string,
  activeTicketsCount: number,
  kind: 'griddle' | 'meals' | 'sweetbay',
  nowSec: number
): void {
  drawRoundedRect(ctx, zone.x, zone.y, zone.w, zone.h, 8);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#1E293B';
  ctx.font = '700 8.5px Inter, sans-serif';
  ctx.fillText(title, zone.x + 8, zone.y + 15);

  if (kind === 'griddle') {
    // Two cast iron tawa plates
    for (let i = 0; i < 2; i++) {
      const tx = zone.x + 28 + i * 68;
      const ty = zone.y + 52;
      ctx.beginPath();
      ctx.arc(tx, ty, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#334155';
      ctx.fill();
      if (activeTicketsCount > 0) {
        const pulse = 0.45 + 0.35 * Math.sin(nowSec * 5 + i);
        ctx.strokeStyle = `rgba(249, 115, 22, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  } else if (kind === 'meals') {
    // Four stainless steam vessels
    for (let i = 0; i < 4; i++) {
      const vx = zone.x + 26 + i * 42;
      const vy = zone.y + 52;
      ctx.beginPath();
      ctx.arc(vx, vy, 13, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#F59E0B' : '#FBBF24';
      ctx.fill();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else {
    // Sweet kadai + cooling trays
    ctx.beginPath();
    ctx.arc(zone.x + 44, zone.y + 52, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#FDE68A';
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedRect(ctx, zone.x + 84, zone.y + 34, 82, 36, 4);
    ctx.fillStyle = '#FEF9C3';
    ctx.fill();
    ctx.stroke();
  }

  if (activeTicketsCount > 0) {
    const badgeW = 46;
    drawRoundedRect(ctx, zone.x + zone.w - badgeW - 6, zone.y + zone.h - 20, badgeW, 14, 7);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 8px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      kind === 'sweetbay' ? `${activeTicketsCount} REFILL` : `${activeTicketsCount} KOT`,
      zone.x + zone.w - badgeW / 2 - 6,
      zone.y + zone.h - 10
    );
    ctx.textAlign = 'left';
  }
}

function drawSweetStallZone(ctx: CanvasRenderingContext2D, state: SimulationState, nowSec: number): void {
  const s = ZONES.SWEET_STALL;
  drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 12);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#92400E';
  ctx.font = '700 10.5px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('SWEET STALL', s.x + 12, s.y + 18);

  // Display Glass Counter on left side of Sweet Stall
  drawRoundedRect(ctx, s.x + 8, s.y + 28, 66, 166, 6);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Render the 5 Physical Sweet Trays visually!
  state.sweetTrays.forEach((tray, idx) => {
    const ty = s.y + 34 + idx * 31;
    const tx = s.x + 13;
    const tw = 56;
    const th = 25;
    const pct = Math.max(0, Math.min(1, tray.stockKg / tray.capacityKg));

    drawRoundedRect(ctx, tx, ty, tw, th, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = tray.refillPending
      ? `rgba(220, 38, 38, ${0.5 + 0.5 * Math.sin(nowSec * 6)})`
      : '#D97706';
    ctx.lineWidth = tray.refillPending ? 2 : 1;
    ctx.stroke();

    // Fill level bar
    drawRoundedRect(ctx, tx + 2, ty + 14, (tw - 4) * pct, 8, 2);
    ctx.fillStyle = pct < 0.25 ? '#EF4444' : tray.color;
    ctx.fill();

    ctx.fillStyle = '#451A03';
    ctx.font = '700 7px Inter, sans-serif';
    ctx.fillText(`${tray.shortName.slice(0, 9)}`, tx + 3, ty + 10);
  });

  // Packing Counter & Stacked Gift Boxes
  drawRoundedRect(ctx, s.x + 112, s.y + 118, 108, 66, 6);
  ctx.fillStyle = '#FDE68A';
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.stroke();
  ctx.fillStyle = '#78350F';
  ctx.font = '700 8px Inter, sans-serif';
  ctx.fillText('PACKING & BULK', s.x + 122, s.y + 136);
  ctx.font = '500 8px Inter, sans-serif';
  ctx.fillText(`${state.bulkPreOrders.length} Festive Orders`, s.x + 122, s.y + 150);
}

function drawJuiceStallZone(ctx: CanvasRenderingContext2D, state: SimulationState, nowSec: number): void {
  const j = ZONES.JUICE_STALL;
  drawRoundedRect(ctx, j.x, j.y, j.w, j.h, 12);
  ctx.fillStyle = '#F0FDF4';
  ctx.fill();
  ctx.strokeStyle = '#16A34A';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#14532D';
  ctx.font = '700 10.5px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('JUICE & COFFEE STALL', j.x + 12, j.y + 18);

  // Front Counter
  drawRoundedRect(ctx, j.x + 8, j.y + 28, 60, 162, 6);
  ctx.fillStyle = '#DCFCE7';
  ctx.fill();
  ctx.strokeStyle = '#16A34A';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Filter Coffee Brass Urn + Citrus Station visual
  ctx.beginPath();
  ctx.arc(j.x + 38, j.y + 72, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.strokeStyle = '#78350F';
  ctx.stroke();
  ctx.fillStyle = '#451A03';
  ctx.font = '700 7px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COFFEE', j.x + 38, j.y + 74);

  ctx.beginPath();
  ctx.arc(j.x + 38, j.y + 134, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#4ADE80';
  ctx.fill();
  ctx.strokeStyle = '#14532D';
  ctx.stroke();
  ctx.fillStyle = '#052E16';
  ctx.fillText('JUICE', j.x + 38, j.y + 136);
  ctx.textAlign = 'left';

  // Sync Hold Telemetry indicator
  const syncCount = state.tickets.filter((t) => t.status === 'SYNC_HOLD').length;
  if (syncCount > 0) {
    const pulse = 0.7 + 0.3 * Math.sin(nowSec * 5);
    drawRoundedRect(ctx, j.x + 92, j.y + 42, 126, 26, 6);
    ctx.fillStyle = `rgba(5, 150, 105, ${pulse})`;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 8.5px Inter, sans-serif';
    ctx.fillText(`SYNC HOLD (${syncCount}) • WAITING DOSA`, j.x + 98, j.y + 58);
  } else {
    ctx.fillStyle = '#166534';
    ctx.font = '600 8.5px Inter, sans-serif';
    ctx.fillText('Filter Coffee & Fresh Lime', j.x + 92, j.y + 54);
    ctx.fillStyle = '#4ADE80';
    ctx.fillText('● Beverage Pass Ready', j.x + 92, j.y + 70);
  }
}

function drawExpressPosZone(ctx: CanvasRenderingContext2D, state: SimulationState): void {
  const p = ZONES.EXPRESS_POS;
  drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = '#EEF2FF';
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#312E81';
  ctx.font = '700 10.5px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('EXPRESS POS & BILLING', p.x + 12, p.y + 18);

  // Billing Counter
  drawRoundedRect(ctx, p.x + 8, p.y + 30, 62, 168, 6);
  ctx.fillStyle = '#E0E7FF';
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2-Tap Kiosk terminals
  drawRoundedRect(ctx, p.x + 18, p.y + 52, 42, 32, 4);
  ctx.fillStyle = '#312E81';
  ctx.fill();
  ctx.fillStyle = '#A5B4FC';
  ctx.font = '700 7px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('≤2-TAP', p.x + 39, p.y + 66);
  ctx.fillText('KIOSK', p.x + 39, p.y + 76);

  drawRoundedRect(ctx, p.x + 18, p.y + 124, 42, 32, 4);
  ctx.fillStyle = '#4338CA';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('CASHIER', p.x + 39, p.y + 142);
  ctx.textAlign = 'left';

  const avgTaps = (state.posTapTotal / Math.max(1, state.posOrdersCount)).toFixed(1);
  ctx.fillStyle = '#3730A3';
  ctx.font = '700 9px Inter, sans-serif';
  ctx.fillText(`Avg Steps: ${avgTaps} / order`, p.x + 92, p.y + 52);
  ctx.fillStyle = '#4F46E5';
  ctx.font = '500 8.5px Inter, sans-serif';
  ctx.fillText('Instant KOT Auto-Router', p.x + 92, p.y + 68);
  ctx.fillText('Takeaway Fast Handoff', p.x + 92, p.y + 82);
}

function drawModularTable(
  ctx: CanvasRenderingContext2D,
  tbl: DiningTableUnit,
  state: SimulationState,
  nowSec: number
): void {
  const isSelected = state.selectedTableId === tbl.id;
  const isMerged = tbl.mergedUnitIds.length > 1;

  const palette: Record<DiningTableUnit['state'], { fill: string; stroke: string; text: string }> = {
    FREE: { fill: '#ECFDF5', stroke: '#10B981', text: '#065F46' },
    OCCUPIED_ORDERING: { fill: '#E0F2FE', stroke: '#0284C7', text: '#075985' },
    WAITING_FOOD: { fill: '#FEF3C7', stroke: '#D97706', text: '#92400E' },
    EATING: { fill: '#CCFBF1', stroke: '#0D9488', text: '#115E59' },
    NEEDS_CLEANING: { fill: '#FFE4E6', stroke: '#E11D48', text: '#9F1239' },
  };
  const colors = palette[tbl.state];

  // Draw chairs along left & right edges of table
  const chairCountPerSide = tbl.seats / 2;
  for (let i = 0; i < chairCountPerSide; i++) {
    const cy = tbl.y + 12 + i * ((tbl.height - 24) / Math.max(1, chairCountPerSide - 1 || 1));
    const adjustedY = chairCountPerSide === 1 ? tbl.y + tbl.height / 2 : cy;
    ctx.fillStyle = tbl.state === 'FREE' ? '#CBD5E1' : '#64748B';
    // Left chair
    drawRoundedRect(ctx, tbl.x - 8, adjustedY - 6, 6, 12, 2);
    ctx.fill();
    // Right chair
    drawRoundedRect(ctx, tbl.x + tbl.width + 2, adjustedY - 6, 6, 12, 2);
    ctx.fill();
  }

  // Table Body
  drawRoundedRect(ctx, tbl.x, tbl.y, tbl.width, tbl.height, 7);
  ctx.fillStyle = colors.fill;
  ctx.fill();

  if (tbl.state === 'NEEDS_CLEANING') {
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = isSelected ? '#1E293B' : colors.stroke;
    ctx.lineWidth = isSelected ? 3 : isMerged ? 2.4 : 1.7;
    ctx.stroke();
  }

  // Label & Seats
  ctx.fillStyle = colors.text;
  ctx.font = '700 9px Inter, sans-serif';
  ctx.textAlign = 'center';
  const title = isMerged ? `${tbl.mergedUnitIds[0]}–${tbl.mergedUnitIds[tbl.mergedUnitIds.length - 1]} (${tbl.seats}P)` : `${tbl.label} (${tbl.seats}P)`;
  ctx.fillText(title, tbl.x + tbl.width / 2, tbl.y + (isMerged ? 19 : 15));

  // Sub-status or Live SLA Countdown
  ctx.font = '700 7.8px "JetBrains Mono", monospace';
  if (tbl.state === 'WAITING_FOOD' && tbl.waitStartedAtSim !== null) {
    const elapsed = Math.max(0, Math.round(state.simTimeSec - tbl.waitStartedAtSim));
    const mm = Math.floor(elapsed / 60);
    const ss = elapsed % 60;
    const overSla = elapsed > 110;
    ctx.fillStyle = overSla && Math.sin(nowSec * 6) > 0 ? '#DC2626' : '#B45309';
    ctx.fillText(`Wait ${mm}:${String(ss).padStart(2, '0')}`, tbl.x + tbl.width / 2, tbl.y + (isMerged ? 34 : 28));
  } else if (tbl.state === 'EATING') {
    ctx.fillStyle = '#0F766E';
    ctx.fillText(`Dining`, tbl.x + tbl.width / 2, tbl.y + (isMerged ? 34 : 28));
  } else if (tbl.state === 'NEEDS_CLEANING') {
    ctx.fillStyle = '#BE123C';
    ctx.fillText(`Clear`, tbl.x + tbl.width / 2, tbl.y + (isMerged ? 34 : 28));
  } else if (tbl.state === 'OCCUPIED_ORDERING') {
    ctx.fillStyle = '#0369A1';
    ctx.fillText(`Ordering`, tbl.x + tbl.width / 2, tbl.y + (isMerged ? 34 : 28));
  } else {
    ctx.fillStyle = '#047857';
    ctx.fillText(`Open`, tbl.x + tbl.width / 2, tbl.y + 28);
  }

  if (isMerged) {
    drawRoundedRect(ctx, tbl.x + 7, tbl.y + tbl.height - 16, tbl.width - 14, 12, 4);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 6.8px Inter, sans-serif';
    ctx.fillText(`MERGED ${tbl.seats}P`, tbl.x + tbl.width / 2, tbl.y + tbl.height - 7.5);
  }

  ctx.textAlign = 'left';
}

function drawEmployeeAvatar(
  ctx: CanvasRenderingContext2D,
  emp: EmployeeAgent,
  isSelected: boolean,
  nowSec: number
): void {
  // Draw planned A* path when selected
  if (isSelected && emp.waypoints.length > 0) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = emp.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(emp.x, emp.y);
    for (const wp of emp.waypoints) {
      ctx.lineTo(wp.x, wp.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Spotlight pulse if selected
  if (isSelected) {
    const pulseR = 19 + 4 * Math.sin(nowSec * 6);
    ctx.beginPath();
    ctx.arc(emp.x, emp.y, pulseR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Shadow
  ctx.beginPath();
  ctx.arc(emp.x, emp.y + 2, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fill();

  // Avatar Circle
  ctx.beginPath();
  ctx.arc(emp.x, emp.y, 11, 0, Math.PI * 2);
  ctx.fillStyle = emp.color;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Initials
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 8.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(emp.initials, emp.x, emp.y + 3);

  // Carrying tray indicator (Batch food or Sweet refill tray)
  if (emp.carryingTableIds.length > 0 || emp.carryingRefillTrayId) {
    ctx.beginPath();
    ctx.arc(emp.x + 10, emp.y - 8, 5, 0, Math.PI * 2);
    ctx.fillStyle = emp.carryingTableIds.length > 1 ? '#F59E0B' : '#10B981';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Status badge pill below avatar
  const badgeText =
    emp.carryingTableIds.length > 1
      ? `BATCH x${emp.carryingTableIds.length}`
      : emp.status === 'RESTOCKING'
        ? 'REFILL'
        : emp.status === 'DELIVERING'
          ? 'RUN'
          : emp.status === 'CLEANING'
            ? 'CLEAN'
            : emp.role === 'WAITER' && emp.assignedZone !== 'STATION'
              ? emp.assignedZone === 'FLEX'
                ? 'FLX'
                : emp.assignedZone === 'UPPER'
                  ? 'Z-UP'
                  : 'Z-LW'
              : '';

  if (badgeText) {
    const bw = badgeText.length * 5.2 + 8;
    drawRoundedRect(ctx, emp.x - bw / 2, emp.y + 12, bw, 11, 4);
    ctx.fillStyle = emp.carryingTableIds.length > 1 ? '#B45309' : '#1E293B';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 6.8px Inter, sans-serif';
    ctx.fillText(badgeText, emp.x, emp.y + 20);
  }

  if (isSelected) {
    const label = `${emp.name} • ${emp.currentTask}`;
    const lw = Math.min(200, label.length * 5.1 + 14);
    drawRoundedRect(ctx, emp.x - lw / 2, emp.y - 30, lw, 15, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '600 8px Inter, sans-serif';
    ctx.fillText(label.slice(0, 34), emp.x, emp.y - 20);
  }

  ctx.textAlign = 'left';
}

export const FloorPlanCanvas: React.FC<FloorPlanCanvasProps> = ({ compact = false, onZoneClick }) => {
  const { state, getLiveState, actions } = useSimulation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

  useEffect(() => {
    let rafId = 0;
    const renderLoop = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const targetW = LOGICAL_WIDTH * dpr;
        const targetH = LOGICAL_HEIGHT * dpr;
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          renderFloorPlan(ctx, getLiveState(), performance.now() / 1000);
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [getLiveState]);

  const toLogicalCoords = (e: React.MouseEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = toLogicalCoords(e);
    const live = getLiveState();

    // Check employee hit
    for (const emp of live.employees) {
      if (Math.hypot(emp.x - x, emp.y - y) <= 15) {
        setHoverInfo({
          title: `${emp.name} (${emp.roleLabel})`,
          subtitle: `${emp.status} • ${emp.currentTask}`,
          screenX: e.nativeEvent.offsetX,
          screenY: e.nativeEvent.offsetY,
        });
        return;
      }
    }

    // Check table hit
    for (const tbl of live.tables) {
      if (tbl.mergedIntoId !== null) continue;
      if (x >= tbl.x && x <= tbl.x + tbl.width && y >= tbl.y && y <= tbl.y + tbl.height) {
        const label = tbl.mergedUnitIds.length > 1 ? tbl.mergedUnitIds.join('+') : tbl.label;
        setHoverInfo({
          title: `Table ${label} (${tbl.seats}-Seater • ${tbl.zone})`,
          subtitle: `State: ${tbl.state.replace(/_/g, ' ')}${tbl.partySize ? ` • ${tbl.partySize} Guests` : ''}`,
          screenX: e.nativeEvent.offsetX,
          screenY: e.nativeEvent.offsetY,
        });
        return;
      }
    }

    setHoverInfo(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = toLogicalCoords(e);
    const live = getLiveState();

    for (const emp of live.employees) {
      if (Math.hypot(emp.x - x, emp.y - y) <= 16) {
        actions.selectEmployee(emp.id);
        return;
      }
    }

    for (const tbl of live.tables) {
      if (tbl.mergedIntoId !== null) continue;
      if (x >= tbl.x && x <= tbl.x + tbl.width && y >= tbl.y && y <= tbl.y + tbl.height) {
        actions.selectTable(tbl.id);
        return;
      }
    }

    if (onZoneClick) {
      if (y <= ZONES.KITCHEN.y + ZONES.KITCHEN.h) onZoneClick('KITCHEN_KDS');
      else if (x >= ZONES.SWEET_STALL.x && y <= ZONES.SWEET_STALL.y + ZONES.SWEET_STALL.h) onZoneClick('SWEET_STALL');
      else if (x >= ZONES.EXPRESS_POS.x && y >= ZONES.EXPRESS_POS.y) onZoneClick('EXPRESS_POS');
      else if (x <= ZONES.DINING_AREA.x + ZONES.DINING_AREA.w) onZoneClick('DINING_TABLES');
    }
  };

  const totalSeats = state.tables.length * 2;
  const occupiedSeats = state.tables
    .filter((t) => t.mergedIntoId === null && t.state !== 'FREE')
    .reduce((acc, t) => acc + t.seats, 0);

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden">
      {/* Canvas Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-stone-50/90 border-b border-stone-200">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="font-display text-sm font-bold text-slate-800">
            Live Restaurant Floor Plan
          </h3>
          {!compact && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100/80 text-amber-900">
              {occupiedSeats}/{totalSeats} Seats • {state.tables.length} Tables • {state.customers.length} Guests
            </span>
          )}
        </div>

        {/* Simulation Playback & Overlay Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={actions.toggleRun}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-stone-300 text-slate-700 hover:bg-stone-100 transition"
            title={state.running ? 'Pause simulation' : 'Resume simulation'}
          >
            {state.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{state.running ? 'Pause' : 'Play'}</span>
          </button>

          <div className="inline-flex rounded-lg border border-stone-300 bg-white overflow-hidden">
            {([1, 2, 5] as const).map((spd) => (
              <button
                key={spd}
                onClick={() => actions.setSpeed(spd)}
                className={`px-2 py-1 text-xs font-semibold transition ${
                  state.speedMultiplier === spd
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            onClick={actions.spawnRush}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Spawn Rush</span>
          </button>

          <button
            onClick={() => actions.spawnFamilyGroup(4)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 transition"
            title="Spawn 4-person family to demonstrate modular auto-merge"
          >
            <Users className="w-3.5 h-3.5" />
            <span className="hidden md:inline">+4p Family</span>
          </button>

          <button
            onClick={actions.toggleHeatmap}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
              state.showHeatmap
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-700 border-stone-300 hover:bg-stone-100'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Heatmap</span>
          </button>
        </div>
      </div>

      {/* Floor Plan Viewport */}
      <div className="relative flex-1 flex items-center justify-center bg-[#EAE4D7]/55 p-2 sm:p-3">
        <div
          className="relative w-full"
          style={{ maxWidth: compact ? '420px' : '560px', aspectRatio: `${LOGICAL_WIDTH} / ${LOGICAL_HEIGHT}` }}
        >
          <canvas
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoverInfo(null)}
            onClick={handleClick}
            className="w-full h-full rounded-xl shadow-md cursor-pointer block"
          />

          {hoverInfo && (
            <div
              className="pointer-events-none absolute z-20 px-2.5 py-1.5 rounded-lg bg-slate-900/95 text-white shadow-lg border border-slate-700 whitespace-nowrap"
              style={{
                left: Math.min(240, Math.max(8, hoverInfo.screenX + 12)),
                top: Math.max(8, hoverInfo.screenY - 38),
              }}
            >
              <div className="text-[11px] font-bold text-amber-300">{hoverInfo.title}</div>
              <div className="text-[10px] text-slate-200">{hoverInfo.subtitle}</div>
            </div>
          )}
        </div>
      </div>

      {/* Clear Visual Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-stone-50 border-t border-stone-200 text-[11px] text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> Guests
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 ring-2 ring-white" /> Staff
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-100 border border-emerald-500" /> Open
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-100 border border-amber-500" /> Waiting Food
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-100 border border-teal-600" /> Dining
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-100 border border-rose-500" /> Needs Clear
          </span>
        </div>
        <div className="inline-flex items-center gap-1 text-slate-500">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Hover or click any table / staff badge</span>
        </div>
      </div>
    </div>
  );
};
