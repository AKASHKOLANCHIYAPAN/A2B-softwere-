import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Mail,
  Send,
} from 'lucide-react';
import { OCCASION_PROFILES } from '../data/a2bCatalog';
import { formatSimClock, getEmployeeUtilizationPct } from '../simulation/engine';
import { useSimulation } from '../store/useSimulationStore';

export const HrMailReportPanel: React.FC = () => {
  const { state, actions } = useSimulation();
  const [sending, setSending] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const occasionLabel = OCCASION_PROFILES[state.occasion].label;
  const avgPosSteps = (state.posTapTotal / Math.max(1, state.posOrdersCount)).toFixed(1);
  const activeDeliveryMin =
    state.mode === 'OPTIMIZED'
      ? state.telemetry.optimizedAvgDeliveryMin
      : state.telemetry.standardAvgDeliveryMin;

  const sortedByPerf = [...state.employees].sort(
    (a, b) => b.tasksCompleted + getEmployeeUtilizationPct(b) * 0.2 - (a.tasksCompleted + getEmployeeUtilizationPct(a) * 0.2)
  );
  const topPerformer = sortedByPerf[0];
  const overloadedStaff = state.employees.filter((e) => getEmployeeUtilizationPct(e) > 90);
  const avgAdherence = (
    state.employees.reduce((acc, e) => acc + e.shiftAdherencePct, 0) / state.employees.length
  ).toFixed(1);

  const totalSweetSoldKg = state.sweetTrays.reduce((acc, t) => acc + t.soldTodayKg, 0);
  const totalWastageKg = state.sweetTrays.reduce((acc, t) => acc + t.wastageRiskKg, 0);
  const totalRefills = state.sweetTrays.reduce((acc, t) => acc + t.refillCount, 0);
  const nearExpiryTrays = state.sweetTrays.filter(
    (t) => t.remainingShelfHours / t.shelfLifeHours < 0.4
  );

  const reportDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleSimulateSend = () => {
    setSending(true);
    setTimeout(() => {
      const nowStr = new Date().toLocaleTimeString('en-IN', { hour12: false });
      actions.markHrMailSent(nowStr);
      setSending(false);
      setToastMsg(
        `Delivered at ${nowStr} to hr@a2b-operations.example.com & branch.manager@a2b-operations.example.com`
      );
      setTimeout(() => setToastMsg(null), 5000);
    }, 650);
  };

  const buildHtmlEmail = (): string => {
    const empRows = state.employees
      .map((e) => {
        const util = getEmployeeUtilizationPct(e);
        return `<tr>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;"><strong>${e.name}</strong><br/><span style="color:#64748b;font-size:12px;">${e.roleLabel}</span></td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;">${e.status}</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${e.tasksCompleted}</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${Math.round(e.distanceWalkedMeters)} m</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;color:${util > 90 ? '#dc2626' : '#059669'};font-weight:bold;">${util}%</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${e.shiftAdherencePct.toFixed(1)}%</td>
        </tr>`;
      })
      .join('');

    return `<!doctype html>
<html>
<head><meta charset="utf-8"><title>A2B Daily Operations & HR Report</title></head>
<body style="font-family:Inter,Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
  <div style="max-width:760px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <div style="background:#9a3412;color:#ffffff;padding:20px 24px;">
      <h1 style="margin:0;font-size:20px;">Adyar Ananda Bhavan (A2B) — Daily Operations & HR Digest</h1>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.9;">Branch: T. Nagar Flagship • Date: ${reportDate} • Occasion: ${occasionLabel}</p>
    </div>
    <div style="padding:24px;">
      <p style="font-size:14px;"><strong>Revenue:</strong> ₹${state.totalRevenue.toLocaleString('en-IN')} | <strong>Orders:</strong> ${state.posOrdersCount} | <strong>Avg POS Steps:</strong> ${avgPosSteps} | <strong>Avg Delivery SLA:</strong> ${activeDeliveryMin.toFixed(1)} min (${state.telemetry.slaCompliancePct.toFixed(1)}% compliant)</p>
      <p style="font-size:14px;"><strong>Top Performer:</strong> ${topPerformer.name} (${topPerformer.tasksCompleted} tasks, ${getEmployeeUtilizationPct(topPerformer)}% util)</p>
      <p style="font-size:14px;"><strong>Burnout/Overload Alert:</strong> ${
        overloadedStaff.length > 0
          ? overloadedStaff.map((s) => `${s.name} (${getEmployeeUtilizationPct(s)}%)`).join(', ')
          : 'None — all 8 staff operating under 90% healthy utilization.'
      }</p>
      <p style="font-size:14px;"><strong>Sweet Stall Summary:</strong> ${totalSweetSoldKg.toFixed(1)} kg sold • ${totalRefills} bay refills • ${state.stockoutEvents} stockouts • ${totalWastageKg.toFixed(1)} kg wastage risk.</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;">
        <thead>
          <tr style="background:#f1f5f9;text-align:left;">
            <th style="padding:8px;">Staff</th><th style="padding:8px;">Status</th><th style="padding:8px;text-align:right;">Tasks</th><th style="padding:8px;text-align:right;">Walked</th><th style="padding:8px;text-align:right;">Util %</th><th style="padding:8px;text-align:right;">Adherence</th>
          </tr>
        </thead>
        <tbody>${empRows}</tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
  };

  const handleDownloadHtml = () => {
    const html = buildHtmlEmail();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `A2B-Daily-HR-Report-${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const header = 'Employee,Role,Status,TasksCompleted,AvgTaskTimeSec,DistanceWalkedMeters,UtilizationPct,ShiftAdherencePct';
    const rows = state.employees.map((e) => {
      const avgSec = Math.round(e.totalTaskDurationSec / Math.max(1, e.tasksCompleted));
      return `"${e.name}","${e.roleLabel}",${e.status},${e.tasksCompleted},${avgSec},${Math.round(
        e.distanceWalkedMeters
      )},${getEmployeeUtilizationPct(e)},${e.shiftAdherencePct.toFixed(1)}`;
    });
    const summary = [
      '',
      'Metric,Value',
      `Occasion,${occasionLabel}`,
      `OperationMode,${state.mode}`,
      `TotalRevenueINR,${state.totalRevenue}`,
      `TotalOrders,${state.posOrdersCount}`,
      `AvgPosTaps,${avgPosSteps}`,
      `AvgDeliveryMin,${activeDeliveryMin.toFixed(1)}`,
      `SlaCompliancePct,${state.telemetry.slaCompliancePct.toFixed(1)}`,
      `SweetSoldKg,${totalSweetSoldKg.toFixed(1)}`,
      `SweetStockouts,${state.stockoutEvents}`,
    ];
    const csv = [header, ...rows, ...summary].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `A2B-Operations-Metrics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Action Toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-amber-600" />
            <span>Automated Daily HR & Operations Mail Report</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Live executive digest compiled automatically from current shift telemetry ({formatSimClock(state.simTimeSec)})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {overloadedStaff.length === 0 && (
            <button
              onClick={actions.triggerBurnoutTest}
              className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-slate-700 border border-stone-200 transition"
            >
              Test Overload Alert
            </button>
          )}
          <button
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download HTML</span>
          </button>
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
          <button
            onClick={handleSimulateSend}
            disabled={sending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Dispatching...' : 'Simulate Send to HR'}</span>
          </button>
        </div>
      </div>

      {/* Confirmation Toast */}
      {toastMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-600 text-white shadow-md flex items-center justify-between gap-2 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-700 text-[10px] font-bold">SMTP 250 OK</span>
        </div>
      )}

      {/* Executive Email Client Preview */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-md overflow-hidden">
        {/* Email Headers */}
        <div className="px-5 py-3.5 bg-stone-50 border-b border-stone-200 space-y-1 text-xs">
          <div className="flex flex-wrap gap-2">
            <span className="font-semibold text-slate-500 w-14">From:</span>
            <span className="font-mono text-slate-800">A2B SmartOps Telemetry &lt;ops-bot@a2b-smartops.local&gt;</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="font-semibold text-slate-500 w-14">To:</span>
            <span className="font-mono text-indigo-700">
              hr@a2b-operations.example.com, branch.manager@a2b-operations.example.com
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="font-semibold text-slate-500 w-14">Subject:</span>
            <span className="font-bold text-slate-900">
              [A2B T. Nagar Flagship] Daily Operations & Workforce Productivity Report — {reportDate} ({occasionLabel})
            </span>
          </div>
          {state.lastHrMailSentAt && (
            <div className="text-[11px] text-emerald-700 font-semibold pt-1">
              ✓ Last dispatched today at {state.lastHrMailSentAt}
            </div>
          )}
        </div>

        {/* Email Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Branded Email Banner */}
          <div className="rounded-xl bg-gradient-to-r from-[#8C2D19] via-[#B45309] to-[#D97706] p-5 text-white">
            <div className="text-[11px] font-bold uppercase tracking-widest text-amber-200">
              Adyar Ananda Bhavan • Automated Ops Intelligence
            </div>
            <h4 className="font-display text-lg font-extrabold mt-1">
              Shift Operations & Workforce Executive Digest
            </h4>
            <p className="text-xs text-amber-100 mt-1">
              Live Snapshot Time: {formatSimClock(state.simTimeSec)} • Operations Mode:{' '}
              <strong>{state.mode === 'OPTIMIZED' ? 'Data-Driven Optimized' : 'Standard Operations'}</strong>
            </p>
          </div>

          {/* Revenue, Orders & Delivery SLA Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="text-[11px] text-slate-500">Total Revenue</div>
              <div className="text-lg font-display font-bold text-slate-900 tabular-nums">
                ₹{state.totalRevenue.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-emerald-700 font-semibold">{state.posOrdersCount} Orders</div>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="text-[11px] text-slate-500">Avg Delivery SLA</div>
              <div className="text-lg font-display font-bold text-emerald-700 tabular-nums">
                {activeDeliveryMin.toFixed(1)} min
              </div>
              <div className="text-[10px] text-slate-500">
                {state.telemetry.slaCompliancePct.toFixed(1)}% within 6m
              </div>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="text-[11px] text-slate-500">Express POS Speed</div>
              <div className="text-lg font-display font-bold text-indigo-700 tabular-nums">
                {avgPosSteps} taps
              </div>
              <div className="text-[10px] text-slate-500">vs 7.0 legacy baseline</div>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <div className="text-[11px] text-slate-500">Shift Adherence</div>
              <div className="text-lg font-display font-bold text-slate-900 tabular-nums">
                {avgAdherence}%
              </div>
              <div className="text-[10px] text-emerald-700 font-semibold">8 / 8 Staff Present</div>
            </div>
          </div>

          {/* Top Performer + Burnout Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-amber-950">Top Performer Highlight</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{topPerformer.name}</div>
                <p className="text-xs text-amber-900 mt-0.5">
                  {topPerformer.roleLabel} • {topPerformer.tasksCompleted} tasks completed at{' '}
                  {getEmployeeUtilizationPct(topPerformer)}% utilization &amp;{' '}
                  {topPerformer.shiftAdherencePct.toFixed(1)}% shift adherence.
                </p>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                overloadedStaff.length > 0
                  ? 'bg-rose-50 border-rose-300'
                  : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              {overloadedStaff.length > 0 ? (
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div
                  className={`text-xs font-bold ${
                    overloadedStaff.length > 0 ? 'text-rose-900' : 'text-emerald-900'
                  }`}
                >
                  Burnout / Overload Alert (&gt;90% Utilization Threshold)
                </div>
                {overloadedStaff.length > 0 ? (
                  <p className="text-xs text-rose-800 mt-1">
                    <strong>ACTION REQUIRED:</strong>{' '}
                    {overloadedStaff
                      .map((s) => `${s.name} (${getEmployeeUtilizationPct(s)}%)`)
                      .join(', ')}{' '}
                    exceeded 90% load. Recommend shifting flex runner support or enabling Optimized Zone Batching.
                  </p>
                ) : (
                  <p className="text-xs text-emerald-800 mt-1">
                    Healthy load balance across all 8 staff members. Zero employees above 90% burnout threshold.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sweet Wastage & Stockout Summary */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs">
            <div className="font-bold text-slate-900 mb-1">
              Sweet Stall Inventory, Refill & Wastage Summary
            </div>
            <div className="flex flex-wrap gap-4 text-slate-700">
              <span>
                Total Sold: <strong className="tabular-nums">{totalSweetSoldKg.toFixed(1)} kg</strong>
              </span>
              <span>
                Kitchen Bay Refills: <strong className="tabular-nums">{totalRefills}</strong>
              </span>
              <span>
                Stockout Events: <strong className="tabular-nums">{state.stockoutEvents}</strong>
              </span>
              <span>
                Projected Wastage Risk: <strong className="tabular-nums">{totalWastageKg.toFixed(1)} kg</strong>
              </span>
              <span>
                Sell-Priority Trays:{' '}
                <strong>
                  {nearExpiryTrays.length > 0 ? nearExpiryTrays.map((t) => t.shortName).join(', ') : 'None'}
                </strong>
              </span>
            </div>
          </div>

          {/* Staff Attendance & Productivity Table inside Email */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Attendance & Workforce Productivity Summary
            </h5>
            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-100 text-slate-600 font-bold">
                    <th className="py-2 px-3">Staff Member</th>
                    <th className="py-2 px-3">Role</th>
                    <th className="py-2 px-3 text-right">Tasks</th>
                    <th className="py-2 px-3 text-right">Walked</th>
                    <th className="py-2 px-3 text-right">Utilization</th>
                    <th className="py-2 px-3 text-right">Adherence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {state.employees.map((e) => {
                    const util = getEmployeeUtilizationPct(e);
                    return (
                      <tr key={e.id}>
                        <td className="py-2 px-3 font-semibold text-slate-900">{e.name}</td>
                        <td className="py-2 px-3 text-slate-600">{e.roleLabel}</td>
                        <td className="py-2 px-3 text-right tabular-nums">{e.tasksCompleted}</td>
                        <td className="py-2 px-3 text-right tabular-nums">
                          {Math.round(e.distanceWalkedMeters)} m
                        </td>
                        <td
                          className={`py-2 px-3 text-right font-bold tabular-nums ${
                            util > 90 ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          {util}%
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums">
                          {e.shiftAdherencePct.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
