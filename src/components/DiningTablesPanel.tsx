import React from 'react';
import {
  Clock,
  Layers,
  Maximize2,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSimulation } from '../store/useSimulationStore';
import { DiningTableUnit } from '../types/ops';

const CLUSTERS: Array<{ id: string; title: string; subtitle: string; zone: 'UPPER' | 'LOWER' }> = [
  { id: 'BANK_A', title: 'Bank A • Upper Left Wall', subtitle: 'Family Merge Priority (T1–T4)', zone: 'UPPER' },
  { id: 'BANK_C', title: 'Bank C • Upper Aisle', subtitle: 'Family & Group Overflow (T10–T13)', zone: 'UPPER' },
  { id: 'BANK_B', title: 'Bank B • Lower Left Wall', subtitle: 'Mixed 2P / 4P Seating (T5–T9)', zone: 'LOWER' },
  { id: 'BANK_D', title: 'Bank D • Lower Aisle (Entrance)', subtitle: 'Quick-Turnover 1–2P Priority (T14–T18)', zone: 'LOWER' },
];

const STATE_BADGES: Record<DiningTableUnit['state'], { label: string; cls: string }> = {
  FREE: { label: 'Open', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  OCCUPIED_ORDERING: { label: 'Ordering', cls: 'bg-sky-100 text-sky-800 border-sky-200' },
  WAITING_FOOD: { label: 'Waiting Food', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  EATING: { label: 'Dining', cls: 'bg-teal-100 text-teal-800 border-teal-200' },
  NEEDS_CLEANING: { label: 'Needs Clear', cls: 'bg-rose-100 text-rose-800 border-rose-200' },
};

export const DiningTablesPanel: React.FC = () => {
  const { state, actions } = useSimulation();

  const totalSeats = state.tables.length * 2;
  const primaryTables = state.tables.filter((t) => t.mergedIntoId === null);
  const occupiedSeats = primaryTables
    .filter((t) => t.state !== 'FREE')
    .reduce((acc, t) => acc + t.seats, 0);
  const activeMerges = primaryTables.filter((t) => t.mergedUnitIds.length > 1).length;
  const sqFtEfficiency = Math.min(98, Math.round((occupiedSeats / Math.max(1, totalSeats)) * 100));

  return (
    <div className="space-y-4">
      {/* Top KPI + Demo Actions */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Small-Space Modular Seating & Auto-Merge Engine</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {state.tables.length} modular 2-seaters ({totalSeats} seats) auto-merge into 4P/6P tables for families in Upper Zone, keeping Entrance tables free for quick solo/duo diners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => actions.spawnFamilyGroup(4)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Spawn 4p Family (Auto-Merge)</span>
          </button>
          <button
            onClick={() => actions.spawnFamilyGroup(6)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Spawn 6p Family (Triple Merge)</span>
          </button>
        </div>
      </div>

      {/* Space Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-stone-200 p-3">
          <div className="text-[11px] font-medium text-slate-500">Seats Occupied</div>
          <div className="text-xl font-display font-bold text-slate-900 tabular-nums mt-0.5">
            {occupiedSeats} <span className="text-xs font-normal text-slate-400">/ {totalSeats}</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-3">
          <div className="text-[11px] font-medium text-slate-500">Active Merges</div>
          <div className="text-xl font-display font-bold text-indigo-700 tabular-nums mt-0.5">
            {activeMerges} <span className="text-xs font-normal text-slate-400">Clusters</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-3">
          <div className="text-[11px] font-medium text-slate-500">Space Efficiency</div>
          <div className="text-xl font-display font-bold text-emerald-700 tabular-nums mt-0.5">
            {sqFtEfficiency}%
          </div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-3">
          <div className="text-[11px] font-medium text-slate-500">Turnover Rate</div>
          <div className="text-xl font-display font-bold text-amber-700 tabular-nums mt-0.5">
            {state.mode === 'OPTIMIZED'
              ? state.telemetry.optimizedTurnoverPerHour.toFixed(1)
              : state.telemetry.standardTurnoverPerHour.toFixed(1)}
            <span className="text-xs font-normal text-slate-400">/hr</span>
          </div>
        </div>
      </div>

      {/* Modular Banks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CLUSTERS.map((cluster) => {
          const clusterTables = state.tables
            .filter((t) => t.clusterId === cluster.id && t.mergedIntoId === null)
            .sort((a, b) => a.slotIndex - b.slotIndex);

          return (
            <div key={cluster.id} className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{cluster.title}</h4>
                  <p className="text-[11px] text-slate-500">{cluster.subtitle}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cluster.zone === 'UPPER'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {cluster.zone} ZONE
                </span>
              </div>

              <div className="space-y-2">
                {clusterTables.map((tbl) => {
                  const isMerged = tbl.mergedUnitIds.length > 1;
                  const title = isMerged ? tbl.mergedUnitIds.join(' + ') : tbl.label;
                  const badge = STATE_BADGES[tbl.state];
                  const waitElapsed =
                    tbl.state === 'WAITING_FOOD' && tbl.waitStartedAtSim !== null
                      ? Math.max(0, Math.round(state.simTimeSec - tbl.waitStartedAtSim))
                      : null;

                  return (
                    <div
                      key={tbl.id}
                      onClick={() => actions.selectTable(tbl.id)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                        state.selectedTableId === tbl.id
                          ? 'border-slate-900 bg-stone-50 ring-1 ring-slate-900'
                          : isMerged
                            ? 'border-indigo-300 bg-indigo-50/40'
                            : 'border-stone-200 bg-white hover:bg-stone-50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">{title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                            {tbl.seats}-Seater
                          </span>
                          {isMerged && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">
                              <Sparkles className="w-2.5 h-2.5" /> MERGED
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                          <span>{tbl.partySize > 0 ? `${tbl.partySize} Guests` : 'Available unit'}</span>
                          {waitElapsed !== null && (
                            <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-700">
                              <Clock className="w-3 h-3" />
                              {Math.floor(waitElapsed / 60)}:{String(waitElapsed % 60).padStart(2, '0')} SLA
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}>
                          {badge.label}
                        </span>
                        {tbl.state !== 'FREE' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              actions.forceCleanTable(tbl.id);
                            }}
                            title="Clear & Auto-Split back to 2-seaters"
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 transition"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
