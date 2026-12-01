import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  addBulkPreOrder,
  advanceSimulation,
  checkSweetTrayReplenishment,
  createInitialSimulationState,
  placeExpressPosOrder,
  spawnRushBurst,
  spawnWalkInCustomer,
  splitAndFreeTable,
  triggerManualSweetRefill,
} from '../simulation/engine';
import {
  MenuItem,
  OccasionType,
  OperationMode,
  OrderRecord,
  SimulationState,
} from '../types/ops';

interface SimulationContextValue {
  /** Throttled reactive state snapshot for UI components (updates ~6Hz + immediately on actions) */
  state: SimulationState;
  /** Direct zero-copy accessor for 60fps Canvas rendering */
  getLiveState: () => SimulationState;
  actions: {
    toggleRun: () => void;
    setSpeed: (speed: 1 | 2 | 5) => void;
    setOccasion: (occasion: OccasionType) => void;
    setMode: (mode: OperationMode) => void;
    toggleHeatmap: () => void;
    selectEmployee: (id: string | null) => void;
    selectTable: (id: string | null) => void;
    spawnRush: () => void;
    spawnFamilyGroup: (size: 4 | 6) => void;
    placeExpressOrder: (
      item: MenuItem,
      channel: 'TAKEAWAY' | 'DINE_IN',
      tapCount: number
    ) => { order: OrderRecord; assignedTableLabel: string | null };
    triggerSweetRefill: (trayId: string) => void;
    simulateSweetSale: (trayId: string, kg: number) => void;
    addBulkOrder: (
      clientName: string,
      occasionNote: string,
      sweetTrayId: string,
      boxesCount: number,
      boxWeightKg: number,
      pickupTimeLabel: string
    ) => void;
    forceCleanTable: (tableId: string) => void;
    markHrMailSent: (timestampStr: string) => void;
    triggerBurnoutTest: () => void;
    resetSimulation: () => void;
  };
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const liveRef = useRef<SimulationState>(createInitialSimulationState());
  const [, setTickVersion] = useState(0);

  const forceUiSync = useCallback(() => {
    setTickVersion((v) => (v + 1) % 1_000_000);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastFrameMs = performance.now();
    let uiAccumSec = 0;

    const loop = (nowMs: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      advanceSimulation(liveRef.current, dt);

      uiAccumSec += dt;
      if (uiAccumSec >= 0.18) {
        uiAccumSec = 0;
        forceUiSync();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [forceUiSync]);

  const getLiveState = useCallback(() => liveRef.current, []);

  const toggleRun = useCallback(() => {
    liveRef.current.running = !liveRef.current.running;
    forceUiSync();
  }, [forceUiSync]);

  const setSpeed = useCallback(
    (speed: 1 | 2 | 5) => {
      liveRef.current.speedMultiplier = speed;
      forceUiSync();
    },
    [forceUiSync]
  );

  const setOccasion = useCallback(
    (occasion: OccasionType) => {
      const st = liveRef.current;
      st.occasion = occasion;
      st.events.unshift({
        id: `evt-${Date.now()}`,
        simTimeSec: st.simTimeSec,
        timeStr: `${Math.floor(9 + st.simTimeSec / 3600)}:${String(Math.floor((st.simTimeSec % 3600) / 60)).padStart(2, '0')}`,
        type: 'KDS',
        message: `Occasion switched → ${occasion.replace(/_/g, ' ')}`,
      });
      if (st.events.length > 40) st.events.length = 40;
      forceUiSync();
    },
    [forceUiSync]
  );

  const setMode = useCallback(
    (mode: OperationMode) => {
      const st = liveRef.current;
      if (st.mode === mode) return;
      st.mode = mode;
      st.events.unshift({
        id: `evt-${Date.now()}`,
        simTimeSec: st.simTimeSec,
        timeStr: `${Math.floor(9 + st.simTimeSec / 3600)}:${String(Math.floor((st.simTimeSec % 3600) / 60)).padStart(2, '0')}`,
        type: 'OPTIMIZER',
        message:
          mode === 'OPTIMIZED'
            ? 'Switched to Data-Driven Optimized Mode (Zone Runners + Cluster Batch + Par-Cook + Sync Dispatch)'
            : 'Switched to Standard Operations Mode (FIFO Dispatch + Unbatched Delivery)',
      });
      if (st.events.length > 40) st.events.length = 40;
      forceUiSync();
    },
    [forceUiSync]
  );

  const toggleHeatmap = useCallback(() => {
    liveRef.current.showHeatmap = !liveRef.current.showHeatmap;
    forceUiSync();
  }, [forceUiSync]);

  const selectEmployee = useCallback(
    (id: string | null) => {
      liveRef.current.selectedEmployeeId =
        liveRef.current.selectedEmployeeId === id ? null : id;
      forceUiSync();
    },
    [forceUiSync]
  );

  const selectTable = useCallback(
    (id: string | null) => {
      liveRef.current.selectedTableId =
        liveRef.current.selectedTableId === id ? null : id;
      forceUiSync();
    },
    [forceUiSync]
  );

  const spawnRush = useCallback(() => {
    spawnRushBurst(liveRef.current);
    forceUiSync();
  }, [forceUiSync]);

  const spawnFamilyGroup = useCallback(
    (size: 4 | 6) => {
      spawnWalkInCustomer(liveRef.current, 'DINE_IN', size);
      forceUiSync();
    },
    [forceUiSync]
  );

  const placeExpressOrder = useCallback(
    (item: MenuItem, channel: 'TAKEAWAY' | 'DINE_IN', tapCount: number) => {
      const result = placeExpressPosOrder(liveRef.current, item, channel, tapCount);
      forceUiSync();
      return result;
    },
    [forceUiSync]
  );

  const triggerSweetRefill = useCallback(
    (trayId: string) => {
      triggerManualSweetRefill(liveRef.current, trayId);
      forceUiSync();
    },
    [forceUiSync]
  );

  const simulateSweetSale = useCallback(
    (trayId: string, kg: number) => {
      const st = liveRef.current;
      const tray = st.sweetTrays.find((t) => t.id === trayId);
      if (tray) {
        tray.stockKg = Math.max(0, Number((tray.stockKg - kg).toFixed(2)));
        tray.soldTodayKg = Number((tray.soldTodayKg + kg).toFixed(2));
        st.totalRevenue += Math.round(kg * tray.unitPricePerKg);
        checkSweetTrayReplenishment(st, tray);
        forceUiSync();
      }
    },
    [forceUiSync]
  );

  const addBulkOrder = useCallback(
    (
      clientName: string,
      occasionNote: string,
      sweetTrayId: string,
      boxesCount: number,
      boxWeightKg: number,
      pickupTimeLabel: string
    ) => {
      addBulkPreOrder(
        liveRef.current,
        clientName,
        occasionNote,
        sweetTrayId,
        boxesCount,
        boxWeightKg,
        pickupTimeLabel
      );
      forceUiSync();
    },
    [forceUiSync]
  );

  const forceCleanTable = useCallback(
    (tableId: string) => {
      splitAndFreeTable(liveRef.current, tableId);
      forceUiSync();
    },
    [forceUiSync]
  );

  const markHrMailSent = useCallback(
    (timestampStr: string) => {
      liveRef.current.lastHrMailSentAt = timestampStr;
      liveRef.current.events.unshift({
        id: `evt-${Date.now()}`,
        simTimeSec: liveRef.current.simTimeSec,
        timeStr: timestampStr,
        type: 'HR',
        message: `Daily Operations & HR Mail Report dispatched to hr@a2b-operations.example.com`,
      });
      if (liveRef.current.events.length > 40) liveRef.current.events.length = 40;
      forceUiSync();
    },
    [forceUiSync]
  );

  const triggerBurnoutTest = useCallback(() => {
    const runner = liveRef.current.employees.find((e) => e.id === 'emp-waiter-1');
    if (runner) {
      runner.activeSeconds = runner.idleSeconds * 11; // Push utilization > 91% to preview Burnout Alert
      liveRef.current.events.unshift({
        id: `evt-${Date.now()}`,
        simTimeSec: liveRef.current.simTimeSec,
        timeStr: 'ALERT',
        type: 'HR',
        message: `Workload surge on ${runner.name} (>91% utilization) — Burnout alert triggered in HR Report`,
      });
      forceUiSync();
    }
  }, [forceUiSync]);

  const resetSimulation = useCallback(() => {
    liveRef.current = createInitialSimulationState();
    forceUiSync();
  }, [forceUiSync]);

  return (
    <SimulationContext.Provider
      value={{
        state: liveRef.current,
        getLiveState,
        actions: {
          toggleRun,
          setSpeed,
          setOccasion,
          setMode,
          toggleHeatmap,
          selectEmployee,
          selectTable,
          spawnRush,
          spawnFamilyGroup,
          placeExpressOrder,
          triggerSweetRefill,
          simulateSweetSale,
          addBulkOrder,
          forceCleanTable,
          markHrMailSent,
          triggerBurnoutTest,
          resetSimulation,
        },
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
