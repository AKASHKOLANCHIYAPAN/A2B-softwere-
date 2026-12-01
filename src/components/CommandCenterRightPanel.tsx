import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  Clock,
  IndianRupee,
  Layers,
  Sparkles,
  TrendingDown,
  Users,
} from 'lucide-react';
import { useSimulation } from '../store/useSimulationStore';
import { NavTab } from '../types/ops';
import { ExpressPosPanel } from './ExpressPosPanel';

export const CommandCenterRightPanel: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({
  onNavigate,
}) => {
  const { state, actions } = useSimulation();
  const isOpt = state.mode === 'OPTIMIZED';

  const activeAvgMin = isOpt
    ? state.telemetry.optimizedAvgDeliveryMin
    : state.telemetry.standardAvgDeliveryMin;
  const deltaPct = Math.round(
    ((state.telemetry.standardAvgDeliveryMin - state.telemetry.optimizedAvgDeliveryMin) /
      Math.max(0.1, state.telemetry.standardAvgDeliveryMin)) *
      100
  );

  const totalSeats = state.tables.length * 2;
  const primaryTables = state.tables.filter((t) => t.mergedIntoId === null);
  const occupiedSeats = primaryTables
    .filter((t) => t.state !== 'FREE')
    .reduce((acc, t) => acc + t.seats, 0);
  const activeMerges = primaryTables.filter((t) => t.mergedUnitIds.length > 1).length;
  const lowTrays = state.sweetTrays.filter((t) => t.stockKg / t.capacityKg < 0.25 || t.refillPending);

  return (
    <div className="space-y-3.5">
      {/* Real-Time KPI Row */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Avg Delivery Time</span>
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-display font-bold text-slate-900 tabular-nums">
              {activeAvgMin.toFixed(1)} min
            </span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                isOpt ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-slate-600'
              }`}
            >
              {isOpt ? `${deltaPct}% faster` : 'Standard'}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {isOpt ? 'Zone runners + batching active' : 'Unbatched FIFO runner mode'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Today&apos;s Revenue</span>
            <IndianRupee className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-display font-bold text-slate-900 tabular-nums">
              ₹{state.totalRevenue.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
            {state.posOrdersCount} orders • {state.totalCustomersServed} guests served
          </div>
        </div>

        <div
          onClick={() => onNavigate('DINING_TABLES')}
          className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-xs cursor-pointer hover:border-amber-300 transition"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Dining Seats Used</span>
            <Users className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-display font-bold text-slate-900 tabular-nums">
              {occupiedSeats} / {totalSeats}
            </span>
            <span className="text-[10px] font-semibold text-indigo-700">
              {activeMerges} Merged
            </span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {state.tables.length} modular 2P tables • Tap to view
          </div>
        </div>

        <div
          onClick={() => onNavigate('SWEET_STALL')}
          className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-xs cursor-pointer hover:border-amber-300 transition"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Sweet Stall Stock</span>
            <Layers className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-display font-bold text-slate-900 tabular-nums">
              {lowTrays.length === 0 ? '5 / 5 OK' : `${lowTrays.length} Refill`}
            </span>
          </div>
          <div className="text-[10px] text-amber-700 font-medium mt-0.5">
            {lowTrays.length > 0 ? `${lowTrays[0].shortName} below 25%` : 'All trays above 25% threshold'}
          </div>
        </div>
      </div>

      {/* Live Delivery Optimization Comparison Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <TrendingDown className="w-4 h-4 text-emerald-600" />
              <span>Delivery Time: Standard vs. Data-Driven</span>
            </div>
            <div className="text-[11px] text-slate-500">
              Batched: {state.telemetry.batchedTripsCount} • Par Hits: {state.telemetry.parHitsCount} • Synced Bev:{' '}
              {state.telemetry.syncedBeveragesCount}
            </div>
          </div>

          <button
            onClick={() => actions.setMode(isOpt ? 'STANDARD' : 'OPTIMIZED')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
              isOpt
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-800 text-white hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{isOpt ? 'Optimized ON' : 'Standard Mode'}</span>
          </button>
        </div>

        <div className="h-32 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={120}>
            <AreaChart data={state.history.slice(-10)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
              <XAxis dataKey="timeLabel" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 10 }} width={26} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="standardDeliveryMin"
                name="Standard (min)"
                stroke="#94A3B8"
                fill="#E2E8F0"
                fillOpacity={0.35}
                strokeWidth={1.5}
              />
              <Area
                type="monotone"
                dataKey="optimizedDeliveryMin"
                name="Optimized (min)"
                stroke="#059669"
                fill="#A7F3D0"
                fillOpacity={0.4}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex justify-end">
          <button
            onClick={() => onNavigate('OPTIMIZER_LAB')}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900"
          >
            <span>Open Optimizer Lab</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Quick 1-Tap Express POS right in Command Center */}
      <ExpressPosPanel compact />

      {/* Live Telemetry Feed */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-3.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Activity className="w-3.5 h-3.5 text-amber-600" />
            <span>Live Operations Event Stream</span>
          </div>
          <span className="text-[10px] font-semibold text-slate-400">REAL-TIME</span>
        </div>
        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {state.events.slice(0, 7).map((evt) => (
            <div
              key={evt.id}
              className="flex items-start gap-2 text-[11px] py-1 border-b border-stone-100 last:border-0"
            >
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                  evt.type === 'OPTIMIZER'
                    ? 'bg-emerald-100 text-emerald-800'
                    : evt.type === 'SWEET'
                      ? 'bg-amber-100 text-amber-900'
                      : evt.type === 'TABLE'
                        ? 'bg-indigo-100 text-indigo-800'
                        : evt.type === 'POS'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-stone-100 text-slate-700'
                }`}
              >
                {evt.type}
              </span>
              <span className="text-slate-700 leading-snug">{evt.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
