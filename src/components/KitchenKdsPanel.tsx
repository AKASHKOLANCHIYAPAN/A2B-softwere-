import React from 'react';
import {
  ChefHat,
  Coffee,
  Flame,
  Layers,
  Sparkles,
  Timer,
} from 'lucide-react';
import { OCCASION_PROFILES } from '../data/a2bCatalog';
import { useSimulation } from '../store/useSimulationStore';
import { OccasionType, StationType } from '../types/ops';

const STATIONS: Array<{ id: StationType; title: string; chef: string; maxSlots: number }> = [
  { id: 'KITCHEN_GRIDDLE', title: 'Dosa / Tiffin Griddle', chef: 'Chef Murugan', maxSlots: 6 },
  { id: 'KITCHEN_MEALS', title: 'Meals / Curry Line', chef: 'Chef Karthik', maxSlots: 5 },
  { id: 'JUICE_STALL', title: 'Juice & Filter Coffee', chef: 'Bala V.', maxSlots: 5 },
  { id: 'SWEET_STALL', title: 'Sweet Stall Packing', chef: 'Selvi M.', maxSlots: 4 },
];

export const KitchenKdsPanel: React.FC = () => {
  const { state, actions } = useSimulation();
  const profile = OCCASION_PROFILES[state.occasion];

  const activeTickets = state.tickets.filter((t) => t.status !== 'DELIVERED');
  const batchedTickets = activeTickets.filter((t) => t.batchGroupId !== null);

  // Group batches for summary
  const batchGroups = new Map<string, { itemName: string; count: number; station: StationType }>();
  for (const t of batchedTickets) {
    if (!t.batchGroupId) continue;
    const prev = batchGroups.get(t.batchGroupId);
    if (prev) prev.count += 1;
    else batchGroups.set(t.batchGroupId, { itemName: t.itemName, count: 1, station: t.station });
  }

  const parHits = state.telemetry.parHitsCount;
  const prepEfficiencyPct = state.mode === 'OPTIMIZED' ? Math.min(97, 89 + Math.min(8, batchGroups.size * 2)) : 74;

  return (
    <div className="space-y-4">
      {/* Occasion Selector Matrix */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-orange-600" />
              <span>Occasion-Driven Kitchen Display System (KDS)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Active Strategy: <span className="font-semibold text-slate-800">{profile.kdsStrategyHint}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 tabular-nums">
              Prep Efficiency: {prepEfficiencyPct}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {(Object.keys(OCCASION_PROFILES) as OccasionType[]).map((key) => {
            const p = OCCASION_PROFILES[key];
            const active = state.occasion === key;
            return (
              <button
                key={key}
                onClick={() => actions.setOccasion(key)}
                className={`text-left p-3 rounded-xl border transition ${
                  active
                    ? 'border-amber-500 bg-amber-50/90 ring-2 ring-amber-200'
                    : 'border-stone-200 bg-stone-50/40 hover:bg-stone-100/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-xs text-slate-900">{p.label}</span>
                  {active && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{p.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Batch-Cooking Grouping + Predictive Par Buffer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-orange-600" />
              <span>Active Batch-Cooking Groups (+35% Throughput)</span>
            </h4>
            <span className="text-xs font-bold text-orange-700">{batchGroups.size} Active Batches</span>
          </div>
          {batchGroups.size === 0 ? (
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-slate-500">
              Batch engine standing by — identical queued items on Griddle/Meals automatically cluster into one batch.
            </div>
          ) : (
            <div className="space-y-2">
              {Array.from(batchGroups.entries()).map(([batchId, info]) => (
                <div
                  key={batchId}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-orange-50/80 border border-orange-200"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-orange-600 text-white text-[10px] font-bold">
                      {batchId}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      Batch {info.count}x {info.itemName} together
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-orange-800">Griddle Sync</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Predictive Par-Cooking Buffer */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Predictive Par-Cooking Buffer</span>
            </h4>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                state.mode === 'OPTIMIZED'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-100 text-slate-500'
              }`}
            >
              {state.mode === 'OPTIMIZED' ? `ACTIVE • ${parHits} Par Hits` : 'DISABLED IN STANDARD'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Steamed Idli', val: state.parBuffer.idliReady, icon: Flame },
              { label: 'Medu Vada', val: state.parBuffer.vadaReady, icon: Flame },
              { label: 'Filter Coffee', val: state.parBuffer.coffeeReady, icon: Coffee },
            ].map((item) => (
              <div
                key={item.label}
                className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-center"
              >
                <div className="text-[11px] font-semibold text-slate-600">{item.label}</div>
                <div className="text-lg font-display font-bold text-slate-900 tabular-nums mt-0.5">
                  {state.mode === 'OPTIMIZED' ? item.val : 0}{' '}
                  <span className="text-[10px] font-normal text-slate-400">
                    / {state.parBuffer.maxPerItem}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Station Load & Live KOT Queue */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {STATIONS.map((station) => {
          const stationTickets = activeTickets.filter((t) => t.station === station.id);
          const loadPct = Math.min(100, Math.round((stationTickets.length / station.maxSlots) * 100));

          return (
            <div key={station.id} className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{station.title}</h4>
                  <span className="text-[11px] text-slate-500">Lead: {station.chef}</span>
                </div>
                <span className="text-xs font-bold text-slate-700 tabular-nums">
                  Load {loadPct}% ({stationTickets.length} KOT)
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-stone-100 overflow-hidden mb-3">
                <div
                  className={`h-full transition-all duration-300 ${
                    loadPct > 80 ? 'bg-rose-500' : loadPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.max(8, loadPct)}%` }}
                />
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {stationTickets.length === 0 ? (
                  <div className="text-xs text-slate-400 py-3 text-center">Station clear — ready for next KOT</div>
                ) : (
                  stationTickets.map((t) => {
                    const pctDone = Math.min(
                      100,
                      Math.round(((t.prepTotalSec - t.prepRemainingSec) / Math.max(1, t.prepTotalSec)) * 100)
                    );
                    return (
                      <div
                        key={t.id}
                        className="p-2 rounded-lg border border-stone-200 bg-stone-50/60 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 truncate">{t.itemName}</span>
                            {t.batchGroupId && (
                              <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 text-[9px] font-bold">
                                {t.batchGroupId}
                              </span>
                            )}
                            {t.parCooked && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                                PAR
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {t.tableId ? `Table ${t.tableId}` : 'Takeaway'} • {t.status.replace(/_/g, ' ')}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                            <Timer className="w-3 h-3 text-amber-600" />
                            {Math.ceil(t.prepRemainingSec)}s
                          </span>
                          <div className="w-12 h-1.5 rounded-full bg-stone-200 overflow-hidden">
                            <div
                              className={`h-full ${
                                t.status === 'READY'
                                  ? 'bg-emerald-500'
                                  : t.status === 'SYNC_HOLD'
                                    ? 'bg-indigo-500'
                                    : 'bg-amber-500'
                              }`}
                              style={{ width: `${t.status === 'READY' ? 100 : pctDone}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
