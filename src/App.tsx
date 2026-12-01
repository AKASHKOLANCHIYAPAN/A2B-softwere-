import React, { useState } from 'react';
import {
  ChefHat,
  Columns,
  Flame,
  Gauge,
  LayoutDashboard,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  RotateCcw,
  Sparkles,
  Store,
  UserCheck,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { CommandCenterRightPanel } from './components/CommandCenterRightPanel';
import { DiningTablesPanel } from './components/DiningTablesPanel';
import { ExpressPosPanel } from './components/ExpressPosPanel';
import { FloorPlanCanvas } from './components/FloorPlanCanvas';
import { HrMailReportPanel } from './components/HrMailReportPanel';
import { KitchenKdsPanel } from './components/KitchenKdsPanel';
import { OptimizerLabPanel } from './components/OptimizerLabPanel';
import { StaffTrackerPanel } from './components/StaffTrackerPanel';
import { SweetStallPanel } from './components/SweetStallPanel';
import { OCCASION_PROFILES } from './data/a2bCatalog';
import { formatSimClock } from './simulation/engine';
import { SimulationProvider, useSimulation } from './store/useSimulationStore';
import { NavTab, OccasionType } from './types/ops';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'COMMAND_CENTER', label: 'Command Center', icon: LayoutDashboard },
  { id: 'EXPRESS_POS', label: 'Express POS', icon: Zap },
  { id: 'SWEET_STALL', label: 'Sweet Stall', icon: Store },
  { id: 'DINING_TABLES', label: 'Dining & Tables', icon: UtensilsCrossed },
  { id: 'KITCHEN_KDS', label: 'Kitchen Screen (KDS)', icon: ChefHat },
  { id: 'OPTIMIZER_LAB', label: 'Delivery Optimizer', icon: Gauge },
  { id: 'STAFF_TRACKER', label: 'Staff & Workload', icon: UserCheck },
  { id: 'HR_REPORT', label: 'Daily HR Email', icon: Mail },
];

const DashboardShell: React.FC = () => {
  const { state, actions } = useSimulation();
  const [activeTab, setActiveTab] = useState<NavTab>('COMMAND_CENTER');
  const [splitMapOpen, setSplitMapOpen] = useState<boolean>(true);
  const [sidebarCompact, setSidebarCompact] = useState<boolean>(false);

  const isOpt = state.mode === 'OPTIMIZED';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F3EC] text-slate-900">
      {/* Persistent Top Operations Command Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarCompact((v) => !v)}
            className="hidden lg:inline-flex p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-slate-600"
            title="Toggle navigation rail"
          >
            {sidebarCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#9A3412] via-[#D97706] to-[#F59E0B] flex items-center justify-center text-white font-display font-extrabold text-sm shadow-sm">
              A2B
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
                  Adyar Ananda Bhavan SmartOps
                </span>
                <span className="hidden md:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                  T. Nagar Flagship Twin
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                Shift Clock: {formatSimClock(state.simTimeSec)} • Live {state.speedMultiplier}x
              </div>
            </div>
          </div>
        </div>

        {/* Global Controls: Occasion Selector + Mode Toggle + Split Map */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Occasion Selector */}
          <div className="flex items-center gap-1.5 bg-stone-100 border border-stone-200 rounded-xl px-2.5 py-1">
            <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="hidden sm:inline text-[11px] font-semibold text-slate-500">Occasion:</span>
            <select
              value={state.occasion}
              onChange={(e) => actions.setOccasion(e.target.value as OccasionType)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {(Object.keys(OCCASION_PROFILES) as OccasionType[]).map((key) => (
                <option key={key} value={key}>
                  {OCCASION_PROFILES[key].label}
                </option>
              ))}
            </select>
          </div>

          {/* Prominent Mode Toggle */}
          <div className="inline-flex rounded-xl border border-stone-300 bg-stone-100 p-0.5">
            <button
              onClick={() => actions.setMode('STANDARD')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                !isOpt ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Standard Ops
            </button>
            <button
              onClick={() => actions.setMode('OPTIMIZED')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                isOpt ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Data-Driven Optimized</span>
            </button>
          </div>

          {activeTab !== 'COMMAND_CENTER' && activeTab !== 'HR_REPORT' && (
            <button
              onClick={() => setSplitMapOpen((v) => !v)}
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                splitMapOpen
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-stone-200 text-slate-600 hover:bg-stone-50'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>{splitMapOpen ? 'Split Live Map: ON' : 'Split Live Map: OFF'}</span>
            </button>
          )}

          <a
            href="/presentation.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold transition"
            title="Open Architecture & Tech Stack Presentation Preview"
          >
            <Presentation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Slides / PPT</span>
          </a>

          <button
            onClick={actions.resetSimulation}
            className="p-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-slate-600 transition"
            title="Reset simulation shift"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Body Layout: Left Navigation Rail + Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Navigation Rail (Horizontal scroll on mobile, sidebar on desktop) */}
        <aside
          className={`bg-white border-b lg:border-b-0 lg:border-r border-stone-200 shrink-0 transition-all ${
            sidebarCompact ? 'lg:w-16' : 'lg:w-52'
          }`}
        >
          <nav className="p-2 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-950 border border-amber-300/80 shadow-2xs'
                      : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900 border border-transparent'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-700' : 'text-slate-500'}`} />
                  {!sidebarCompact && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Compact Quick Status Card in Sidebar */}
          {!sidebarCompact && (
            <div className="hidden lg:block m-3 mt-4 p-3 rounded-xl bg-stone-50 border border-stone-200 text-[11px] space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center justify-between">
                <span>Live Telemetry</span>
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Customers:</span>
                <span className="font-bold text-slate-900 tabular-nums">{state.customers.length} active</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Open KOTs:</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {state.tickets.filter((t) => t.status !== 'DELIVERED').length}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Avg Delivery:</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {(isOpt
                    ? state.telemetry.optimizedAvgDeliveryMin
                    : state.telemetry.standardAvgDeliveryMin
                  ).toFixed(1)}
                  m
                </span>
              </div>
            </div>
          )}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-3 sm:p-4 lg:p-5 overflow-x-hidden">
          {activeTab === 'COMMAND_CENTER' ? (
            /* Command Center Default View: 60% Live 2D Floor Plan Left + 40% Real-Time KPIs & Controls Right */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 min-w-0">
                <FloorPlanCanvas onZoneClick={(zoneTab) => setActiveTab(zoneTab as NavTab)} />
              </div>
              <div className="lg:col-span-5 min-w-0">
                <CommandCenterRightPanel onNavigate={setActiveTab} />
              </div>
            </div>
          ) : activeTab === 'HR_REPORT' ? (
            <div className="max-w-5xl mx-auto">
              <HrMailReportPanel />
            </div>
          ) : (
            /* Split-Screen Live View for Functional Modules */
            <div
              className={`grid grid-cols-1 gap-4 items-start ${
                splitMapOpen ? 'xl:grid-cols-12' : ''
              }`}
            >
              <div className={splitMapOpen ? 'xl:col-span-8 min-w-0' : 'min-w-0'}>
                {activeTab === 'EXPRESS_POS' && <ExpressPosPanel />}
                {activeTab === 'SWEET_STALL' && <SweetStallPanel />}
                {activeTab === 'DINING_TABLES' && <DiningTablesPanel />}
                {activeTab === 'KITCHEN_KDS' && <KitchenKdsPanel />}
                {activeTab === 'OPTIMIZER_LAB' && <OptimizerLabPanel />}
                {activeTab === 'STAFF_TRACKER' && <StaffTrackerPanel />}
              </div>

              {splitMapOpen && (
                <div className="hidden xl:block xl:col-span-4 min-w-0 sticky top-20">
                  <FloorPlanCanvas compact onZoneClick={(zoneTab) => setActiveTab(zoneTab as NavTab)} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <SimulationProvider>
      <DashboardShell />
    </SimulationProvider>
  );
}

export default App;
