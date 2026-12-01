import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Clock,
  PackageCheck,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useSimulation } from '../store/useSimulationStore';

export const SweetStallPanel: React.FC = () => {
  const { state, actions } = useSimulation();
  const [showNewBulk, setShowNewBulk] = useState(false);
  const [clientName, setClientName] = useState('TCS Festive Gifting');
  const [occasionNote, setOccasionNote] = useState('Corporate Hamper');
  const [selectedTrayId, setSelectedTrayId] = useState(state.sweetTrays[0].id);
  const [boxesCount, setBoxesCount] = useState(20);
  const [boxWeightKg, setBoxWeightKg] = useState(1.0);
  const [pickupTimeLabel, setPickupTimeLabel] = useState('19:00 Today');

  const handleAddBulk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;
    actions.addBulkOrder(
      clientName.trim(),
      occasionNote.trim(),
      selectedTrayId,
      Math.max(1, boxesCount),
      boxWeightKg,
      pickupTimeLabel
    );
    setShowNewBulk(false);
  };

  const pendingRefills = state.sweetTrays.filter((t) => t.refillPending);
  const totalSoldKg = state.sweetTrays.reduce((acc, t) => acc + t.soldTodayKg, 0);
  const totalReservedKg = state.bulkPreOrders.reduce((acc, b) => acc + b.totalKg, 0);

  return (
    <div className="space-y-4">
      {/* Replenishment Status Banner */}
      <div
        className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
          pendingRefills.length > 0
            ? 'bg-amber-50 border-amber-300'
            : 'bg-white border-stone-200 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              pendingRefills.length > 0 ? 'bg-amber-500 text-white animate-pulse' : 'bg-amber-100 text-amber-800'
            }`}
          >
            <RefreshCw className={`w-5 h-5 ${pendingRefills.length > 0 ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Sweet Stall Auto-Replenishment Engine
            </h3>
            <p className="text-xs text-slate-600">
              {pendingRefills.length > 0
                ? `ACTIVE REFILL: Selvi M. walking to Kitchen Sweet Bay for ${pendingRefills.map((t) => t.shortName).join(', ')}`
                : 'Any tray dropping below 25% automatically triggers a Kitchen Sweet Bay refill walk.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="text-right">
            <div className="text-slate-500">Sold Today</div>
            <div className="font-bold text-slate-900 tabular-nums">{totalSoldKg.toFixed(1)} kg</div>
          </div>
          <div className="text-right">
            <div className="text-slate-500">Festive Reserved</div>
            <div className="font-bold text-amber-700 tabular-nums">{totalReservedKg.toFixed(1)} kg</div>
          </div>
        </div>
      </div>

      {/* Visual Tray & Stack Tracker */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Display Glass Counter — Physical Tray Stacks & Shelf-Life
            </h3>
            <p className="text-xs text-slate-500">
              Simulate box sales to see the &lt;25% Auto-Replenishment trigger and Kitchen Bay walk on the live map
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {state.sweetTrays.map((tray) => {
            const pct = Math.round((tray.stockKg / tray.capacityKg) * 100);
            const isLow = pct < 25;
            const estPieces = Math.round(tray.stockKg * 36);
            const shelfPct = Math.round((tray.remainingShelfHours / tray.shelfLifeHours) * 100);
            const shelfStatus =
              shelfPct < 35 ? 'Sell Priority' : shelfPct < 65 ? 'Good' : 'Peak Fresh';

            return (
              <div
                key={tray.id}
                className={`rounded-xl border p-3.5 transition ${
                  tray.refillPending
                    ? 'border-rose-400 bg-rose-50/50 ring-2 ring-rose-200'
                    : isLow
                      ? 'border-amber-400 bg-amber-50/40'
                      : 'border-stone-200 bg-stone-50/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{tray.name}</div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      ₹{tray.unitPricePerKg}/kg • Sold: {tray.soldTodayKg.toFixed(1)} kg
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      tray.refillPending
                        ? 'bg-rose-600 text-white'
                        : isLow
                          ? 'bg-amber-500 text-white'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {tray.refillPending ? 'REFILLING...' : `${pct}% FULL`}
                  </span>
                </div>

                {/* Physical Stacked Tray Visual */}
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-semibold mb-1 tabular-nums">
                    <span className="text-slate-700">
                      {tray.stockKg.toFixed(2)} / {tray.capacityKg.toFixed(0)} kg (~{estPieces} pcs)
                    </span>
                    <span className="text-amber-800">Rsv: {tray.reservedKg.toFixed(1)}kg</span>
                  </div>
                  <div className="relative h-4 w-full bg-stone-200 rounded-md overflow-hidden border border-stone-300">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        backgroundColor: isLow ? '#EF4444' : tray.color,
                      }}
                    />
                    {/* 25% Threshold Marker */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900/60"
                      style={{ left: '25%' }}
                      title="25% Auto-Refill Threshold"
                    />
                  </div>
                </div>

                {/* Shelf-Life Indicator */}
                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <Clock className="w-3 h-3" />
                    Shelf: {tray.remainingShelfHours.toFixed(1)}h / {tray.shelfLifeHours}h
                  </span>
                  <span
                    className={`font-semibold ${
                      shelfStatus === 'Sell Priority'
                        ? 'text-rose-600'
                        : shelfStatus === 'Good'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {shelfStatus}
                  </span>
                </div>

                {/* Quick Actions */}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => actions.simulateSweetSale(tray.id, 1.0)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-stone-300 text-slate-700 hover:bg-stone-100 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
                    <span>Sell 1kg Box</span>
                  </button>
                  <button
                    onClick={() => actions.triggerSweetRefill(tray.id)}
                    disabled={tray.refillPending}
                    className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      tray.refillPending
                        ? 'bg-stone-200 text-slate-400 cursor-not-allowed'
                        : 'bg-amber-600 hover:bg-amber-700 text-white'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refill Tray</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bulk & Festive Pre-Orders */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Bulk & Festive Pre-Orders (Stock Reserved Ahead of Walk-Ins)
            </h3>
            <p className="text-xs text-slate-500">
              Corporate hampers & Muhurtham gift boxes automatically lock tray reserve allocations
            </p>
          </div>
          <button
            onClick={() => setShowNewBulk((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Bulk Pre-Order</span>
          </button>
        </div>

        {showNewBulk && (
          <form
            onSubmit={handleAddBulk}
            className="mb-4 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 grid grid-cols-1 sm:grid-cols-5 gap-2.5"
          >
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client / Company"
              className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium"
            />
            <select
              value={selectedTrayId}
              onChange={(e) => setSelectedTrayId(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium"
            >
              {state.sweetTrays.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortName}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={5}
              max={200}
              value={boxesCount}
              onChange={(e) => setBoxesCount(Number(e.target.value))}
              placeholder="Boxes"
              className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium"
            />
            <select
              value={boxWeightKg}
              onChange={(e) => setBoxWeightKg(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium"
            >
              <option value={0.5}>500g Box</option>
              <option value={1.0}>1 kg Box</option>
            </select>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={pickupTimeLabel}
                onChange={(e) => setPickupTimeLabel(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0"
              >
                Reserve
              </button>
            </div>
            <input
              type="text"
              value={occasionNote}
              onChange={(e) => setOccasionNote(e.target.value)}
              placeholder="Occasion Note"
              className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium"
            />
          </form>
        )}

        <div className="space-y-2.5">
          {state.bulkPreOrders.map((ord) => (
            <div
              key={ord.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-stone-200 bg-stone-50/50"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900">{ord.clientName}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900">
                    {ord.occasionNote}
                  </span>
                </div>
                <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-3">
                  <span className="font-semibold">{ord.sweetName}</span>
                  <span>• Total: {ord.totalKg} kg reserved</span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <CalendarClock className="w-3.5 h-3.5" /> {ord.pickupTimeLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-28">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-600 mb-1">
                    <span>Prep</span>
                    <span>{ord.readinessPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ord.readinessPct >= 100 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${ord.readinessPct}%` }}
                    />
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    ord.status === 'READY_FOR_DISPATCH'
                      ? 'bg-emerald-100 text-emerald-800'
                      : ord.status === 'PACKING'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {ord.status === 'READY_FOR_DISPATCH' ? (
                    <PackageCheck className="w-3.5 h-3.5" />
                  ) : ord.status === 'PACKING' ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  {ord.status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
