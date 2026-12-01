import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  CreditCard,
  Flame,
  Gift,
  Sparkles,
  Utensils,
  Zap,
} from 'lucide-react';
import { A2B_MENU_ITEMS } from '../data/a2bCatalog';
import { useSimulation } from '../store/useSimulationStore';
import { MenuItem, StationType } from '../types/ops';

interface LastRoutedKOT {
  orderNumber: number;
  itemName: string;
  tapCount: number;
  channel: 'TAKEAWAY' | 'DINE_IN';
  assignedTable: string | null;
  routes: Array<{ item: string; station: StationType; parCooked: boolean }>;
}

const STATION_META: Record<StationType, { label: string; color: string }> = {
  KITCHEN_GRIDDLE: { label: 'Kitchen Griddle', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  KITCHEN_MEALS: { label: 'Meals Line', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  KITCHEN_SWEET_BAY: { label: 'Sweet Bay', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  SWEET_STALL: { label: 'Sweet Stall Queue', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  JUICE_STALL: { label: 'Juice & Coffee Stall', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
};

export const ExpressPosPanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { state, actions } = useSimulation();
  const [category, setCategory] = useState<'ALL' | MenuItem['category']>('ALL');
  const [channel, setChannel] = useState<'TAKEAWAY' | 'DINE_IN'>('TAKEAWAY');
  const [instantMode, setInstantMode] = useState<boolean>(true);
  const [stagedItem, setStagedItem] = useState<MenuItem | null>(null);
  const [lastKot, setLastKot] = useState<LastRoutedKOT | null>(null);

  const avgSteps = state.posTapTotal / Math.max(1, state.posOrdersCount);
  const fasterPct = Math.round(((7.0 - avgSteps) / 7.0) * 100);

  const visibleItems = A2B_MENU_ITEMS.filter((item) => {
    if (category === 'ALL') return compact ? item.popular : true;
    return item.category === category;
  });

  const dispatchOrder = (item: MenuItem, taps: number) => {
    const res = actions.placeExpressOrder(item, channel, taps);
    const routes = item.components.map((c) => ({
      item: c.name,
      station: c.station,
      parCooked: Boolean(state.mode === 'OPTIMIZED' && c.parEligible),
    }));
    setLastKot({
      orderNumber: res.order.orderNumber,
      itemName: item.shortName,
      tapCount: taps,
      channel,
      assignedTable: res.assignedTableLabel,
      routes,
    });
    setStagedItem(null);
  };

  const handleTileTap = (item: MenuItem) => {
    if (instantMode) {
      dispatchOrder(item, 1);
    } else {
      setStagedItem(item);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header with Live Step-Counter Metric */}
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 via-white to-amber-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-600" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Minimal-Step Express POS
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 tabular-nums">
              Avg Steps/Order: {avgSteps.toFixed(1)} ({fasterPct}% faster than 7-step POS)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            ≤2 taps per order • Instant Auto-Routing KOT split across Kitchen, Sweet & Juice stalls
          </p>
        </div>

        {/* Channel & Workflow Toggle */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-stone-200 bg-stone-100 p-0.5 text-xs">
            <button
              onClick={() => setChannel('TAKEAWAY')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                channel === 'TAKEAWAY' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Takeaway
            </button>
            <button
              onClick={() => setChannel('DINE_IN')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                channel === 'DINE_IN' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Dine-In Auto-Seat
            </button>
          </div>

          <button
            onClick={() => {
              setInstantMode((v) => !v);
              setStagedItem(null);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
              instantMode
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-indigo-700 border-indigo-200'
            }`}
            title="Switch between 1-Tap Instant Dispatch and 2-Tap Select + Pay"
          >
            {instantMode ? '1-Tap Instant' : '2-Tap Confirm'}
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      {!compact && (
        <div className="px-4 py-2 bg-stone-50/70 border-b border-stone-200 flex flex-wrap gap-1.5">
          {(['ALL', 'COMBO', 'TIFFIN', 'MEALS', 'SWEETS', 'BEVERAGE'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                category === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              {cat === 'ALL' ? 'All Quick-Grid' : cat}
            </button>
          ))}
        </div>
      )}

      {/* Smart Quick-Grid */}
      <div className="p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {visibleItems.map((item) => {
          const isStaged = stagedItem?.id === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTileTap(item)}
              className={`group text-left p-2.5 rounded-xl border transition-all active:scale-[0.98] ${
                isStaged
                  ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200'
                  : 'bg-white border-stone-200 hover:border-amber-400 hover:bg-amber-50/40 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="text-xs font-bold text-slate-900 leading-tight group-hover:text-amber-900">
                  {item.shortName}
                </span>
                <span className="text-xs font-bold text-amber-700 tabular-nums shrink-0">
                  ₹{item.price}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  {item.category === 'SWEETS' ? (
                    <Gift className="w-3 h-3 text-amber-600" />
                  ) : item.category === 'BEVERAGE' ? (
                    <Coffee className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Utensils className="w-3 h-3 text-orange-600" />
                  )}
                  {item.components.length > 1 ? `${item.components.length}x Split KOT` : item.category}
                </span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                    {instantMode ? '1-TAP' : 'SELECT'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* 2nd Tap Payment Bar (shown in 2-Tap Confirm mode when an item is selected) */}
      {!instantMode && stagedItem && (
        <div className="mx-3.5 mb-3 p-3 rounded-xl bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-indigo-200">Tap 2 of 2 • Confirm & Split KOT</div>
            <div className="text-sm font-bold">
              {stagedItem.name} — ₹{stagedItem.price} ({channel === 'DINE_IN' ? 'Auto-Seat Dine-In' : 'Takeaway'})
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatchOrder(stagedItem, 2)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>UPI / Cash Pay & Route</span>
            </button>
          </div>
        </div>
      )}

      {/* Live Auto-Routing KOT Visualizer */}
      {lastKot && (
        <div className="mx-3.5 mb-3.5 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                KOT #{lastKot.orderNumber} Auto-Routed ({lastKot.tapCount}-Tap •{' '}
                {lastKot.assignedTable ? `Table ${lastKot.assignedTable}` : 'Express Takeaway'})
              </span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700">{lastKot.itemName}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {lastKot.routes.map((r, i) => (
              <div
                key={`${r.item}-${i}`}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold ${
                  STATION_META[r.station].color
                }`}
              >
                <span>{r.item}</span>
                <ArrowRight className="w-3 h-3" />
                <span>{STATION_META[r.station].label}</span>
                {r.parCooked && (
                  <span className="ml-1 inline-flex items-center gap-0.5 px-1 rounded bg-emerald-600 text-white text-[9px]">
                    <Sparkles className="w-2.5 h-2.5" /> PAR
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent POS Orders Feed (Full Mode) */}
      {!compact && (
        <div className="px-4 py-3 bg-stone-50 border-t border-stone-200">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Recent Auto-Routed Orders ({state.posOrdersCount} total)
            </h4>
            <span className="text-xs font-semibold text-slate-600 tabular-nums">
              Revenue: ₹{state.totalRevenue.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {state.orders.slice(0, 8).map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-800">#{ord.orderNumber}</span>
                  <span className="font-semibold text-slate-800">{ord.itemsSummary}</span>
                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold text-[10px]">
                    {ord.tapCount}-tap
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    {ord.tableId ? `Table ${ord.tableId}` : ord.channel}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 tabular-nums">₹{ord.totalAmount}</span>
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
