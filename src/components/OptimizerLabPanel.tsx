import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Compass,
  Gauge,
  Layers,
  Sparkles,
  Timer,
  TrendingDown,
} from 'lucide-react';
import { useSimulation } from '../store/useSimulationStore';

export const OptimizerLabPanel: React.FC = () => {
  const { state, actions } = useSimulation();
  const isOpt = state.mode === 'OPTIMIZED';

  const deliveryDeltaPct = Math.round(
    ((state.telemetry.standardAvgDeliveryMin - state.telemetry.optimizedAvgDeliveryMin) /
      Math.max(0.1, state.telemetry.standardAvgDeliveryMin)) *
      100
  );

  const activeAvgDelivery = isOpt
    ? state.telemetry.optimizedAvgDeliveryMin
    : state.telemetry.standardAvgDeliveryMin;

  const activeMeters = isOpt
    ? state.telemetry.optimizedWaiterMetersPerOrder
    : state.telemetry.standardWaiterMetersPerOrder;

  const activeTurnover = isOpt
    ? state.telemetry.optimizedTurnoverPerHour
    : state.telemetry.standardTurnoverPerHour;

  const comparisonBars = [
    {
      metric: 'Delivery (min)',
      Standard: state.telemetry.standardAvgDeliveryMin,
      Optimized: state.telemetry.optimizedAvgDeliveryMin,
    },
    {
      metric: 'Walk (m/order)',
      Standard: state.telemetry.standardWaiterMetersPerOrder,
      Optimized: state.telemetry.optimizedWaiterMetersPerOrder,
    },
    {
      metric: 'Turnover (/hr)',
      Standard: state.telemetry.standardTurnoverPerHour,
      Optimized: state.telemetry.optimizedTurnoverPerHour,
    },
  ];

  const techniques = [
    {
      title: '1. Zone-Based Runner Assignment',
      desc: 'Assigns Runner 1 to Upper Dining and Runner 2 to Lower Dining, eliminating long cross-floor walks.',
      stat: `${state.telemetry.zoneSavesMeters}m saved`,
      icon: Compass,
    },
    {
      title: '2. Order Batching (Cluster Delivery)',
      desc: 'Combines ready dishes for adjacent tables in the same zone into a single multi-dish tray trip.',
      stat: `${state.telemetry.batchedTripsCount} batched trips`,
      icon: Layers,
    },
    {
      title: '3. Predictive Par-Cooking',
      desc: 'Uses entrance telemetry to maintain ready buffers of Idli, Medu Vada & Filter Coffee before KOT prints.',
      stat: `${state.telemetry.parHitsCount} par hits`,
      icon: Sparkles,
    },
    {
      title: '4. Synchronized Beverage + Food Dispatch',
      desc: 'Holds Juice Stall items up to 30s if Kitchen Dosa is nearly ready so hot food + coffee arrive together.',
      stat: `${state.telemetry.syncedBeveragesCount} synced drops`,
      icon: Timer,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Prominent Mode Switcher Header */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Data-Driven Kitchen-to-Table Delivery Time Optimizer
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Toggle modes to watch live runner paths, order batching, par-cooking, and beverage synchronization change on the 2D floor plan.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-stone-300 bg-stone-100 p-1">
          <button
            onClick={() => actions.setMode('STANDARD')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              !isOpt
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Standard Operations
          </button>
          <button
            onClick={() => actions.setMode('OPTIMIZED')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              isOpt
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Data-Driven Optimized</span>
          </button>
        </div>
      </div>

      {/* Before-vs-After Live Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Avg Delivery Time</span>
            <TrendingDown className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-slate-900 tabular-nums">
              {activeAvgDelivery.toFixed(1)} min
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              -{deliveryDeltaPct}% vs Std ({state.telemetry.standardAvgDeliveryMin.toFixed(1)}m)
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500 font-medium">Waiter Walk / Order</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-slate-900 tabular-nums">
              {activeMeters.toFixed(1)} m
            </span>
            <span className="text-xs font-semibold text-slate-500">
              vs {state.telemetry.standardWaiterMetersPerOrder.toFixed(1)}m Std
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500 font-medium">Table Turnover Rate</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-amber-700 tabular-nums">
              {activeTurnover.toFixed(1)} /hr
            </span>
            <span className="text-xs font-semibold text-emerald-700">
              +63% capacity
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500 font-medium">6-Min SLA Compliance</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-emerald-700 tabular-nums">
              {state.telemetry.slaCompliancePct.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-500">Target ≥ 90%</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 min-w-0">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Live Delivery SLA Trend: Standard vs. Data-Driven Optimized (min)
          </h4>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <AreaChart data={state.history}>
                <defs>
                  <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="stdGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="timeLabel" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 11]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area
                  type="monotone"
                  dataKey="standardDeliveryMin"
                  name="Standard Mode (min)"
                  stroke="#64748B"
                  fill="url(#stdGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="optimizedDeliveryMin"
                  name="Data-Driven Optimized (min)"
                  stroke="#059669"
                  fill="url(#optGrad)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 min-w-0">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Before-vs-After Efficiency Benchmark
          </h4>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <BarChart data={comparisonBars}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Standard" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Optimized" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4 Active Optimization Techniques */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {techniques.map((tech) => {
          const Icon = tech.icon;
          return (
            <div
              key={tech.title}
              className={`rounded-2xl border p-4 transition ${
                isOpt
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-stone-50/60 border-stone-200 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isOpt ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="font-bold text-xs text-slate-900">{tech.title}</div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isOpt ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-slate-600'
                  }`}
                >
                  {isOpt && <CheckCircle2 className="w-3 h-3" />}
                  {isOpt ? tech.stat : 'Paused (Std)'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2">{tech.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
