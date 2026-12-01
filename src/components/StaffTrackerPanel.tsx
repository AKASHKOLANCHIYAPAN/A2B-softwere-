import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Crosshair,
  Footprints,
  UserCheck,
} from 'lucide-react';
import { getEmployeeUtilizationPct } from '../simulation/engine';
import { useSimulation } from '../store/useSimulationStore';
import { EmployeeStatus } from '../types/ops';

const STATUS_BADGE: Record<EmployeeStatus, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  DELIVERING: 'bg-sky-100 text-sky-800 border-sky-200',
  COOKING: 'bg-orange-100 text-orange-800 border-orange-200',
  RESTOCKING: 'bg-amber-100 text-amber-900 border-amber-300',
  CLEANING: 'bg-rose-100 text-rose-800 border-rose-200',
  IDLE: 'bg-stone-100 text-stone-600 border-stone-200',
};

export const StaffTrackerPanel: React.FC = () => {
  const { state, actions } = useSimulation();

  const chartData = state.employees.map((e) => ({
    name: e.name.split(' ')[0],
    utilization: getEmployeeUtilizationPct(e),
    distanceM: Math.round(e.distanceWalkedMeters),
  }));

  const overloaded = state.employees.filter((e) => getEmployeeUtilizationPct(e) > 90);

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Live Employee Work Status & Productivity Tracker (8 On-Shift)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any employee row to spotlight their moving avatar and live A* route on the 2D floor plan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {overloaded.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              {overloaded.length} Burnout Alert (&gt;90% Util)
            </span>
          ) : (
            <button
              onClick={actions.triggerBurnoutTest}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-slate-700 border border-stone-200 transition"
              title="Simulate >90% utilization spike on Runner 1 to test overload alerts"
            >
              Simulate Workload Spike (&gt;90%)
            </button>
          )}
        </div>
      </div>

      {/* Employee Roster Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-4">Employee</th>
                <th className="py-2.5 px-3">Live Status</th>
                <th className="py-2.5 px-3">Current Task</th>
                <th className="py-2.5 px-3 text-right">Tasks</th>
                <th className="py-2.5 px-3 text-right">Avg Time</th>
                <th className="py-2.5 px-3 text-right">Walked</th>
                <th className="py-2.5 px-3 text-right">Utilization</th>
                <th className="py-2.5 px-4 text-right">Adherence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {state.employees.map((emp) => {
                const util = getEmployeeUtilizationPct(emp);
                const avgTaskSec = Math.round(emp.totalTaskDurationSec / Math.max(1, emp.tasksCompleted));
                const isSelected = state.selectedEmployeeId === emp.id;

                return (
                  <tr
                    key={emp.id}
                    onClick={() => actions.selectEmployee(emp.id)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-amber-50/90 ring-1 ring-inset ring-amber-400'
                        : 'hover:bg-stone-50/80'
                    }`}
                  >
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-xs"
                          style={{ backgroundColor: emp.color }}
                        >
                          {emp.initials}
                        </span>
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{emp.name}</span>
                            {isSelected && <Crosshair className="w-3.5 h-3.5 text-amber-600" />}
                          </div>
                          <div className="text-[11px] text-slate-500">{emp.roleLabel}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          STATUS_BADGE[emp.status]
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-slate-700 font-medium max-w-[200px] truncate">
                      {emp.currentTask}
                    </td>

                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                      {emp.tasksCompleted}
                    </td>

                    <td className="py-2.5 px-3 text-right text-slate-600 tabular-nums">
                      {avgTaskSec}s
                    </td>

                    <td className="py-2.5 px-3 text-right text-slate-700 font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Footprints className="w-3 h-3 text-slate-400" />
                        {Math.round(emp.distanceWalkedMeters)} m
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-14 h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className={`h-full ${
                              util > 90
                                ? 'bg-rose-500'
                                : util > 75
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-500'
                            }`}
                            style={{ width: `${util}%` }}
                          />
                        </div>
                        <span
                          className={`font-bold tabular-nums ${
                            util > 90 ? 'text-rose-600' : 'text-slate-800'
                          }`}
                        >
                          {util}%
                        </span>
                      </div>
                    </td>

                    <td className="py-2.5 px-4 text-right font-semibold text-emerald-700 tabular-nums">
                      {emp.shiftAdherencePct.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Workforce Utilization & Distance Chart */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-amber-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Staff Utilization (%) vs. Distance Walked (m)
          </h4>
        </div>
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={180}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" domain={[0, 100]} tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar yAxisId="left" dataKey="utilization" name="Utilization %" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="distanceM" name="Walked (m)" fill="#D97706" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
