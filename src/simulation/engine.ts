import {
  A2B_MENU_ITEMS,
  INITIAL_BULK_PREORDERS,
  INITIAL_SWEET_TRAYS,
  OCCASION_PROFILES,
} from '../data/a2bCatalog';
import {
  BulkPreOrder,
  CustomerAgent,
  CustomerIntent,
  DiningTableUnit,
  DiningZone,
  EmployeeAgent,
  KotTicket,
  MenuItem,
  OpsEventLog,
  OrderRecord,
  SimulationState,
  StationType,
} from '../types/ops';
import {
  createEmptyHeatmap,
  createInitialTables,
  findPathAStar,
  HEATMAP_CELL_SIZE,
  HEATMAP_COLS,
  HEATMAP_ROWS,
  TABLE_UNIT_HEIGHT,
  WAYPOINT_NODES,
} from './floorPlanLayout';

const PIXELS_PER_METER = 18; // ~18 logical px = 1 meter architectural scale

const CUSTOMER_COLORS = ['#0284C7', '#0D9488', '#7C3AED', '#DB2777', '#2563EB', '#059669'];
const CUSTOMER_NAMES = [
  'Anand',
  'Meera',
  'Suresh',
  'Divya',
  'Raghav',
  'Nandini',
  'Prakash',
  'Lakshmi',
  'Harish',
  'Swathi',
  'Deepak',
  'Revathi',
  'Gautam',
  'Pavithra',
];

let uidSeq = 1;
function nextUid(prefix: string): string {
  uidSeq += 1;
  return `${prefix}-${uidSeq}`;
}

export function formatSimClock(simTimeSec: number): string {
  // Base shift starts at 09:00 AM
  const totalSec = Math.floor(9 * 3600 + simTimeSec);
  const hours24 = Math.floor(totalSec / 3600) % 24;
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} ${ampm}`;
}

export function formatShortTime(simTimeSec: number): string {
  const totalSec = Math.floor(9 * 3600 + simTimeSec);
  const hours24 = Math.floor(totalSec / 3600) % 24;
  const mins = Math.floor((totalSec % 3600) / 60);
  return `${String(hours24).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function createInitialEmployees(): EmployeeAgent[] {
  return [
    {
      id: 'emp-chef-1',
      name: 'Chef Murugan',
      role: 'CHEF_GRIDDLE',
      roleLabel: 'Chef • Dosa/Tiffin Griddle',
      assignedZone: 'STATION',
      color: '#EA580C',
      initials: 'CM',
      x: WAYPOINT_NODES.K_GRIDDLE.x,
      y: WAYPOINT_NODES.K_GRIDDLE.y,
      targetX: WAYPOINT_NODES.K_GRIDDLE.x,
      targetY: WAYPOINT_NODES.K_GRIDDLE.y,
      waypoints: [],
      speedPxPerSec: 65,
      status: 'COOKING',
      currentTask: 'Tawa Batch: Ghee Roast',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 26,
      totalTaskDurationSec: 520,
      activeSeconds: 2040,
      idleSeconds: 360,
      distanceWalkedMeters: 185,
      shiftAdherencePct: 98.5,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-chef-2',
      name: 'Chef Karthik',
      role: 'CHEF_MEALS',
      roleLabel: 'Chef • Meals & Sweet Bay',
      assignedZone: 'STATION',
      color: '#D97706',
      initials: 'CK',
      x: WAYPOINT_NODES.K_MEALS.x,
      y: WAYPOINT_NODES.K_MEALS.y,
      targetX: WAYPOINT_NODES.K_MEALS.x,
      targetY: WAYPOINT_NODES.K_MEALS.y,
      waypoints: [],
      speedPxPerSec: 65,
      status: 'COOKING',
      currentTask: 'Sambar & Thali Expedite',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 21,
      totalTaskDurationSec: 490,
      activeSeconds: 1920,
      idleSeconds: 480,
      distanceWalkedMeters: 210,
      shiftAdherencePct: 97.2,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-waiter-1',
      name: 'Arjun R.',
      role: 'WAITER',
      roleLabel: 'Runner 1 • Upper Dining',
      assignedZone: 'UPPER',
      color: '#059669',
      initials: 'AR',
      x: WAYPOINT_NODES.AISLE_UP_2.x,
      y: WAYPOINT_NODES.AISLE_UP_2.y,
      targetX: WAYPOINT_NODES.AISLE_UP_2.x,
      targetY: WAYPOINT_NODES.AISLE_UP_2.y,
      waypoints: [],
      speedPxPerSec: 92,
      status: 'IDLE',
      currentTask: 'Ready at Upper Zone',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 24,
      totalTaskDurationSec: 420,
      activeSeconds: 1860,
      idleSeconds: 540,
      distanceWalkedMeters: 640,
      shiftAdherencePct: 96.4,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-waiter-2',
      name: 'Priya S.',
      role: 'WAITER',
      roleLabel: 'Runner 2 • Lower Dining',
      assignedZone: 'LOWER',
      color: '#0D9488',
      initials: 'PS',
      x: WAYPOINT_NODES.AISLE_LOW_2.x,
      y: WAYPOINT_NODES.AISLE_LOW_2.y,
      targetX: WAYPOINT_NODES.AISLE_LOW_2.x,
      targetY: WAYPOINT_NODES.AISLE_LOW_2.y,
      waypoints: [],
      speedPxPerSec: 92,
      status: 'IDLE',
      currentTask: 'Ready at Lower Zone',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 22,
      totalTaskDurationSec: 410,
      activeSeconds: 1790,
      idleSeconds: 610,
      distanceWalkedMeters: 590,
      shiftAdherencePct: 97.8,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-waiter-3',
      name: 'Vikram K.',
      role: 'WAITER',
      roleLabel: 'Runner 3 • Flex & Clean',
      assignedZone: 'FLEX',
      color: '#0284C7',
      initials: 'VK',
      x: WAYPOINT_NODES.AISLE_MID.x,
      y: WAYPOINT_NODES.AISLE_MID.y,
      targetX: WAYPOINT_NODES.AISLE_MID.x,
      targetY: WAYPOINT_NODES.AISLE_MID.y,
      waypoints: [],
      speedPxPerSec: 94,
      status: 'IDLE',
      currentTask: 'Monitoring Beverage & Clean',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 19,
      totalTaskDurationSec: 365,
      activeSeconds: 1680,
      idleSeconds: 720,
      distanceWalkedMeters: 520,
      shiftAdherencePct: 95.1,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-sweet-1',
      name: 'Selvi M.',
      role: 'SWEET_ATTENDANT',
      roleLabel: 'Sweet Stall Attendant',
      assignedZone: 'STATION',
      color: '#B45309',
      initials: 'SM',
      x: WAYPOINT_NODES.SWEET_COUNTER_HOME.x,
      y: WAYPOINT_NODES.SWEET_COUNTER_HOME.y,
      targetX: WAYPOINT_NODES.SWEET_COUNTER_HOME.x,
      targetY: WAYPOINT_NODES.SWEET_COUNTER_HOME.y,
      waypoints: [],
      speedPxPerSec: 82,
      status: 'ACTIVE',
      currentTask: 'Serving Counter & Packing',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 29,
      totalTaskDurationSec: 380,
      activeSeconds: 1940,
      idleSeconds: 460,
      distanceWalkedMeters: 295,
      shiftAdherencePct: 99.1,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-juice-1',
      name: 'Bala V.',
      role: 'JUICE_MASTER',
      roleLabel: 'Juice & Filter Coffee Master',
      assignedZone: 'STATION',
      color: '#16A34A',
      initials: 'BV',
      x: 476,
      y: 536,
      targetX: 476,
      targetY: 536,
      waypoints: [],
      speedPxPerSec: 70,
      status: 'ACTIVE',
      currentTask: 'Brewing Filter Coffee',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 31,
      totalTaskDurationSec: 340,
      activeSeconds: 1980,
      idleSeconds: 420,
      distanceWalkedMeters: 140,
      shiftAdherencePct: 98.0,
      targetTableId: null,
      actionTimerSec: 0,
    },
    {
      id: 'emp-cashier-1',
      name: 'Kavitha N.',
      role: 'CASHIER',
      roleLabel: 'Express POS Operator',
      assignedZone: 'STATION',
      color: '#4F46E5',
      initials: 'KN',
      x: 476,
      y: 748,
      targetX: 476,
      targetY: 748,
      waypoints: [],
      speedPxPerSec: 65,
      status: 'ACTIVE',
      currentTask: '≤2-Tap Express Checkout',
      carryingItems: [],
      carryingTableIds: [],
      carryingRefillTrayId: null,
      tasksCompleted: 42,
      totalTaskDurationSec: 260,
      activeSeconds: 2010,
      idleSeconds: 390,
      distanceWalkedMeters: 95,
      shiftAdherencePct: 99.4,
      targetTableId: null,
      actionTimerSec: 0,
    },
  ];
}

function addEvent(state: SimulationState, type: OpsEventLog['type'], message: string): void {
  const entry: OpsEventLog = {
    id: nextUid('evt'),
    simTimeSec: state.simTimeSec,
    timeStr: formatSimClock(state.simTimeSec),
    type,
    message,
  };
  state.events.unshift(entry);
  if (state.events.length > 40) {
    state.events.length = 40;
  }
}

export function createInitialSimulationState(): SimulationState {
  const tables = createInitialTables();
  const employees = createInitialEmployees();
  const sweetTrays = INITIAL_SWEET_TRAYS.map((t) => ({ ...t }));
  const bulkPreOrders: BulkPreOrder[] = INITIAL_BULK_PREORDERS.map((b) => ({ ...b }));

  const baseSimSec = 2400; // 09:40 AM into shift
  const state: SimulationState = {
    running: true,
    speedMultiplier: 1,
    simTimeSec: baseSimSec,
    shiftElapsedSec: 2400,
    occasion: 'MORNING_TIFFIN_RUSH',
    mode: 'OPTIMIZED',
    showHeatmap: false,
    selectedEmployeeId: null,
    selectedTableId: null,
    nextOrderNumber: 1042,
    orders: [],
    tickets: [],
    sweetTrays,
    bulkPreOrders,
    tables,
    employees,
    customers: [],
    parBuffer: {
      idliReady: 5,
      vadaReady: 4,
      coffeeReady: 6,
      maxPerItem: 6,
    },
    telemetry: {
      standardAvgDeliveryMin: 8.4,
      optimizedAvgDeliveryMin: 4.1,
      standardWaiterMetersPerOrder: 38.5,
      optimizedWaiterMetersPerOrder: 17.2,
      standardTurnoverPerHour: 11.4,
      optimizedTurnoverPerHour: 18.6,
      batchedTripsCount: 14,
      zoneSavesMeters: 312,
      parHitsCount: 22,
      syncedBeveragesCount: 9,
      slaCompliancePct: 94.2,
    },
    history: [
      { timeLabel: '09:15', simTimeSec: 900, standardDeliveryMin: 8.2, optimizedDeliveryMin: 4.5, activeDeliveryMin: 8.2, ordersPerHour: 28, waiterStepsSaved: 18, mode: 'STANDARD' },
      { timeLabel: '09:20', simTimeSec: 1200, standardDeliveryMin: 8.5, optimizedDeliveryMin: 4.3, activeDeliveryMin: 8.5, ordersPerHour: 31, waiterStepsSaved: 24, mode: 'STANDARD' },
      { timeLabel: '09:25', simTimeSec: 1500, standardDeliveryMin: 8.7, optimizedDeliveryMin: 4.2, activeDeliveryMin: 8.7, ordersPerHour: 33, waiterStepsSaved: 30, mode: 'STANDARD' },
      { timeLabel: '09:30', simTimeSec: 1800, standardDeliveryMin: 8.4, optimizedDeliveryMin: 4.1, activeDeliveryMin: 4.1, ordersPerHour: 44, waiterStepsSaved: 48, mode: 'OPTIMIZED' },
      { timeLabel: '09:35', simTimeSec: 2100, standardDeliveryMin: 8.3, optimizedDeliveryMin: 4.0, activeDeliveryMin: 4.0, ordersPerHour: 48, waiterStepsSaved: 62, mode: 'OPTIMIZED' },
      { timeLabel: '09:40', simTimeSec: 2400, standardDeliveryMin: 8.4, optimizedDeliveryMin: 4.1, activeDeliveryMin: 4.1, ordersPerHour: 51, waiterStepsSaved: 74, mode: 'OPTIMIZED' },
    ],
    events: [],
    heatmapGrid: createEmptyHeatmap(),
    posTapTotal: 78,
    posOrdersCount: 42,
    totalRevenue: 24680,
    totalCustomersServed: 68,
    stockoutEvents: 0,
    lastHrMailSentAt: null,
    _spawnAccumulatorSec: 2.0,
    _historyAccumulatorSec: 0,
    _deliveredSecSumStd: 8.4 * 60 * 18,
    _deliveredCountStd: 18,
    _deliveredSecSumOpt: 4.1 * 60 * 24,
    _deliveredCountOpt: 24,
    _slaMetCount: 49,
    _slaTotalCount: 52,
  };

  // Seed active floor entities so the 18-table floor plan is alive immediately on load!
  seatSyntheticParty(state, 4, A2B_MENU_ITEMS[1]); // Merged 4-seater at Bank A (T1+T2)
  seatSyntheticParty(state, 2, A2B_MENU_ITEMS[0]); // 2-seater at Bank D (T14) near entrance
  seatSyntheticParty(state, 2, A2B_MENU_ITEMS[5]); // 2-seater at Bank D (T15) eating
  seatSyntheticParty(state, 4, A2B_MENU_ITEMS[6]); // Merged 4-seater at Bank C (T10+T11)
  seatSyntheticParty(state, 2, A2B_MENU_ITEMS[2]); // 2-seater at Bank D (T16) waiting food
  seatSyntheticParty(state, 2, A2B_MENU_ITEMS[3]); // 2-seater at Bank B (T5)

  // Set T15 to eating and T18 to NEEDS_CLEANING so cleaner immediately gets work!
  const t15 = state.tables.find((t) => t.id === 'T15');
  if (t15) {
    t15.state = 'EATING';
    t15.eatRemainingSec = 14;
    const c = state.customers.find((cust) => cust.tableId === 'T15');
    if (c) c.state = 'EATING';
  }
  const t18 = state.tables.find((t) => t.id === 'T18');
  if (t18) {
    t18.state = 'NEEDS_CLEANING';
  }

  // Spawn 3 right-column promenade customers
  spawnWalkInCustomer(state, 'SWEET_TAKEAWAY', 1);
  spawnWalkInCustomer(state, 'JUICE_TAKEAWAY', 1);
  spawnWalkInCustomer(state, 'EXPRESS_POS_ONLY', 1);

  addEvent(state, 'OPTIMIZER', 'Data-Driven Optimized Mode active: Zone runners + Cluster batching + Par-cook');
  addEvent(state, 'TABLE', 'Auto-merged T1+T2 & T10+T11 into 4-Seaters for arriving families');
  addEvent(state, 'KDS', 'Batch #B-DOSA grouped on Griddle 1 (2x Masala/Ghee Roast)');

  return state;
}

function seatSyntheticParty(state: SimulationState, partySize: number, item: MenuItem): void {
  const customerId = nextUid('cust');
  const assignedPrimary = assignAndMergeTable(state, partySize, customerId);
  if (!assignedPrimary) return;

  const dock = WAYPOINT_NODES[assignedPrimary.id] ?? WAYPOINT_NODES.AISLE_MID;
  const custX = assignedPrimary.x + assignedPrimary.width * 0.5;
  const custY = assignedPrimary.y + assignedPrimary.height * 0.5;

  const cust: CustomerAgent = {
    id: customerId,
    name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
    intent: 'DINE_IN',
    partySize,
    state: 'WAITING_FOOD',
    x: custX,
    y: custY,
    waypoints: [],
    speedPxPerSec: 64,
    tableId: assignedPrimary.id,
    orderId: null,
    color: CUSTOMER_COLORS[Math.floor(Math.random() * CUSTOMER_COLORS.length)],
    waitTimerSec: 0,
    serviceTimerSec: 0,
    spawnedAtSim: state.simTimeSec - 30,
  };
  if (!dock) return;
  state.customers.push(cust);

  const order = createOrderAndKots(state, item, 'DINE_IN', 2, assignedPrimary.id, customerId, true);
  cust.orderId = order.id;
  assignedPrimary.orderId = order.id;
  assignedPrimary.state = 'WAITING_FOOD';
  assignedPrimary.waitStartedAtSim = state.simTimeSec - 28;
}

/**
 * Smart Seat Assignment + Modular Auto-Merge (2 -> 4 -> 6)
 */
export function assignAndMergeTable(
  state: SimulationState,
  partySize: number,
  customerId: string
): DiningTableUnit | null {
  const unitsNeeded = partySize <= 2 ? 1 : partySize <= 4 ? 2 : 3;

  // Smart priority: small 1-2p groups go to Lower (near entrance) for quick turnover;
  // larger 3-6p families go Upper first to protect entrance seats!
  const bankPriority =
    unitsNeeded === 1
      ? ['BANK_D', 'BANK_B', 'BANK_C', 'BANK_A']
      : ['BANK_A', 'BANK_C', 'BANK_B', 'BANK_D'];

  for (const clusterId of bankPriority) {
    const bankUnits = state.tables
      .filter((t) => t.clusterId === clusterId)
      .sort((a, b) => a.slotIndex - b.slotIndex);

    for (let i = 0; i <= bankUnits.length - unitsNeeded; i++) {
      const slice = bankUnits.slice(i, i + unitsNeeded);
      const allFree = slice.every((u) => u.state === 'FREE' && u.mergedIntoId === null);
      if (!allFree) continue;

      const primary = slice[0];
      primary.seats = unitsNeeded * 2;
      primary.partySize = partySize;
      primary.customerGroupId = customerId;
      primary.state = 'OCCUPIED_ORDERING';
      primary.mergedIntoId = null;
      primary.mergedUnitIds = slice.map((u) => u.id);

      if (unitsNeeded > 1) {
        const last = slice[slice.length - 1];
        primary.height = last.baseY + last.height - primary.baseY;
        for (let k = 1; k < slice.length; k++) {
          slice[k].mergedIntoId = primary.id;
          slice[k].mergedUnitIds = [];
          slice[k].state = 'OCCUPIED_ORDERING';
          slice[k].customerGroupId = customerId;
        }
        const mergedNames = slice.map((u) => u.label).join('+');
        addEvent(
          state,
          'TABLE',
          `Auto-merged ${mergedNames} → ${primary.seats}-Seater (${primary.zone} Zone) for ${partySize}p family`
        );
      }
      return primary;
    }
  }

  return null;
}

export function splitAndFreeTable(state: SimulationState, primaryId: string): void {
  const primary = state.tables.find((t) => t.id === primaryId);
  if (!primary) return;

  const ids = primary.mergedUnitIds.length > 0 ? [...primary.mergedUnitIds] : [primary.id];
  const wasMerged = ids.length > 1;
  const mergedNames = ids.join('+');

  for (const uid of ids) {
    const unit = state.tables.find((t) => t.id === uid);
    if (!unit) continue;
    unit.state = 'FREE';
    unit.seats = 2;
    unit.y = unit.baseY;
    unit.height = TABLE_UNIT_HEIGHT;
    unit.mergedIntoId = null;
    unit.mergedUnitIds = [unit.id];
    unit.customerGroupId = null;
    unit.partySize = 0;
    unit.orderId = null;
    unit.waitStartedAtSim = null;
    unit.eatRemainingSec = 0;
    unit.cleanProgressSec = 0;
  }

  if (wasMerged) {
    addEvent(state, 'TABLE', `Auto-split ${mergedNames} back into ${ids.length}× 2-Seaters`);
  }
}

export function createOrderAndKots(
  state: SimulationState,
  item: MenuItem,
  channel: OrderRecord['channel'],
  tapCount: number,
  tableId: string | null,
  customerId: string,
  silent = false
): OrderRecord {
  const orderNumber = state.nextOrderNumber;
  state.nextOrderNumber += 1;
  const orderId = nextUid('ord');

  const ticketIds: string[] = [];
  const routedLabels: string[] = [];

  for (const comp of item.components) {
    const ticketId = nextUid('kot');
    ticketIds.push(ticketId);

    let prepSec = comp.prepSeconds;
    let parCooked = false;

    // Predictive Par-Cooking in Optimized Mode
    if (state.mode === 'OPTIMIZED' && comp.parEligible) {
      if (comp.name.toLowerCase().includes('idli') && state.parBuffer.idliReady > 0) {
        state.parBuffer.idliReady -= 1;
        parCooked = true;
      } else if (comp.name.toLowerCase().includes('vada') && state.parBuffer.vadaReady > 0) {
        state.parBuffer.vadaReady -= 1;
        parCooked = true;
      } else if (comp.name.toLowerCase().includes('coffee') && state.parBuffer.coffeeReady > 0) {
        state.parBuffer.coffeeReady -= 1;
        parCooked = true;
      }
      if (parCooked) {
        prepSec = Math.max(3, Math.round(comp.prepSeconds * 0.28));
        state.telemetry.parHitsCount += 1;
      }
    }

    // Sweet Stall tray depletion
    if (comp.sweetTrayId && comp.sweetKg) {
      const tray = state.sweetTrays.find((t) => t.id === comp.sweetTrayId);
      if (tray) {
        tray.stockKg = Math.max(0, Number((tray.stockKg - comp.sweetKg).toFixed(2)));
        tray.soldTodayKg = Number((tray.soldTodayKg + comp.sweetKg).toFixed(2));
        if (tray.stockKg <= 0.05) {
          state.stockoutEvents += 1;
        }
        checkSweetTrayReplenishment(state, tray);
      }
    }

    const ticket: KotTicket = {
      id: ticketId,
      orderId,
      itemName: comp.name,
      station: comp.station,
      tableId,
      customerId,
      status: 'QUEUED',
      createdAtSim: state.simTimeSec,
      prepTotalSec: prepSec,
      prepRemainingSec: prepSec,
      batchGroupId: null,
      parCooked,
      syncHoldUntilSim: null,
      readyAtSim: null,
      deliveredAtSim: null,
      assignedRunnerId: null,
    };

    state.tickets.push(ticket);

    const shortStation =
      comp.station === 'KITCHEN_GRIDDLE'
        ? 'Griddle'
        : comp.station === 'KITCHEN_MEALS'
          ? 'Meals'
          : comp.station === 'JUICE_STALL'
            ? 'Juice Stall'
            : 'Sweet Stall';
    routedLabels.push(`${comp.name} → ${shortStation}`);
  }

  // Group batchable tickets in Kitchen
  assignBatchGroups(state);

  const order: OrderRecord = {
    id: orderId,
    orderNumber,
    channel,
    tableId,
    customerId,
    itemsSummary: item.shortName,
    totalAmount: item.price,
    tapCount,
    createdAtSim: state.simTimeSec,
    completedAtSim: null,
    ticketIds,
    modeAtCreation: state.mode,
    deliverySeconds: null,
  };

  state.orders.unshift(order);
  if (state.orders.length > 80) state.orders.length = 80;

  state.totalRevenue += item.price;
  state.posOrdersCount += 1;
  state.posTapTotal += tapCount;

  if (!silent) {
    addEvent(
      state,
      'POS',
      `KOT #${orderNumber} (${tapCount}-tap ${channel}): ${routedLabels.join(' + ')}`
    );
  }

  return order;
}

function assignBatchGroups(state: SimulationState): void {
  const activeKitchen = state.tickets.filter(
    (t) =>
      (t.station === 'KITCHEN_GRIDDLE' || t.station === 'KITCHEN_MEALS') &&
      (t.status === 'QUEUED' || t.status === 'COOKING')
  );

  const byItem = new Map<string, KotTicket[]>();
  for (const t of activeKitchen) {
    const key = `${t.station}:${t.itemName}`;
    const list = byItem.get(key) ?? [];
    list.push(t);
    byItem.set(key, list);
  }

  let batchIdx = 1;
  for (const [, group] of byItem.entries()) {
    if (group.length >= 2) {
      const batchId = `B-${batchIdx++}`;
      for (const t of group) {
        t.batchGroupId = batchId;
      }
    } else {
      group[0].batchGroupId = null;
    }
  }
}

export function checkSweetTrayReplenishment(state: SimulationState, tray: SimulationState['sweetTrays'][number]): void {
  const pct = tray.stockKg / tray.capacityKg;
  if (pct < 0.25 && !tray.refillPending) {
    tray.refillPending = true;
    addEvent(
      state,
      'SWEET',
      `Auto-Replenishment (<25%): ${tray.shortName} (${tray.stockKg.toFixed(1)}kg) → Refill Ticket to Kitchen Sweet Bay`
    );
  }
}

export function triggerManualSweetRefill(state: SimulationState, trayId: string): void {
  const tray = state.sweetTrays.find((t) => t.id === trayId);
  if (!tray) return;
  if (!tray.refillPending) {
    tray.refillPending = true;
    addEvent(state, 'SWEET', `Manual Priority Refill triggered for ${tray.shortName}`);
  }
}

export function spawnWalkInCustomer(
  state: SimulationState,
  forcedIntent?: CustomerIntent,
  forcedPartySize?: number
): void {
  if (state.customers.length >= 36) return;

  const profile = OCCASION_PROFILES[state.occasion];
  let intent: CustomerIntent = forcedIntent ?? 'DINE_IN';
  if (!forcedIntent) {
    const r = Math.random();
    if (r < profile.dineInRatio) intent = 'DINE_IN';
    else if (r < profile.dineInRatio + profile.sweetRatio) intent = 'SWEET_TAKEAWAY';
    else if (r < profile.dineInRatio + profile.sweetRatio + profile.juiceRatio * 0.65) intent = 'JUICE_TAKEAWAY';
    else intent = 'EXPRESS_POS_ONLY';
  }

  let partySize = forcedPartySize ?? 1;
  if (!forcedPartySize && intent === 'DINE_IN') {
    if (Math.random() < profile.familyGroupProbability) {
      partySize = Math.random() < 0.35 ? 5 : 4;
    } else {
      partySize = Math.random() < 0.5 ? 2 : 1;
    }
  }

  const custId = nextUid('cust');
  const start = WAYPOINT_NODES.ENTRANCE;

  const customer: CustomerAgent = {
    id: custId,
    name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
    intent,
    partySize,
    state: 'ENTERING',
    x: start.x + (Math.random() - 0.5) * 14,
    y: start.y,
    waypoints: [],
    speedPxPerSec: 68 + Math.random() * 10,
    tableId: null,
    orderId: null,
    color: CUSTOMER_COLORS[Math.floor(Math.random() * CUSTOMER_COLORS.length)],
    waitTimerSec: 0,
    serviceTimerSec: 0,
    spawnedAtSim: state.simTimeSec,
  };

  if (intent === 'DINE_IN') {
    const primary = assignAndMergeTable(state, partySize, custId);
    if (primary) {
      customer.tableId = primary.id;
      customer.state = 'WALKING_TO_TABLE';
      customer.waypoints = findPathAStar(customer.x, customer.y, primary.id);
      state.customers.push(customer);
    } else {
      // Fallback to Express Takeaway if dining hall is 100% packed
      customer.intent = 'EXPRESS_POS_ONLY';
      customer.partySize = 1;
      customer.state = 'WALKING_TO_POS';
      customer.waypoints = findPathAStar(customer.x, customer.y, 'PROM_POS_Q2');
      state.customers.push(customer);
    }
  } else if (intent === 'SWEET_TAKEAWAY') {
    customer.state = 'WALKING_TO_SWEET';
    const slots = ['PROM_SWEET_Q1', 'PROM_SWEET_Q2', 'PROM_SWEET_Q3'];
    customer.waypoints = findPathAStar(customer.x, customer.y, slots[Math.floor(Math.random() * slots.length)]);
    state.customers.push(customer);
  } else if (intent === 'JUICE_TAKEAWAY') {
    customer.state = 'WALKING_TO_JUICE';
    const slots = ['PROM_JUICE_Q1', 'PROM_JUICE_Q2', 'PROM_JUICE_Q3'];
    customer.waypoints = findPathAStar(customer.x, customer.y, slots[Math.floor(Math.random() * slots.length)]);
    state.customers.push(customer);
  } else {
    customer.state = 'WALKING_TO_POS';
    const slots = ['PROM_POS_Q1', 'PROM_POS_Q2'];
    customer.waypoints = findPathAStar(customer.x, customer.y, slots[Math.floor(Math.random() * slots.length)]);
    state.customers.push(customer);
  }
}

export function spawnRushBurst(state: SimulationState): void {
  const occasion = state.occasion;
  const count = 6;
  for (let i = 0; i < count; i++) {
    if (occasion === 'DIWALI_FESTIVAL_SURGE') {
      spawnWalkInCustomer(state, i % 2 === 0 ? 'SWEET_TAKEAWAY' : 'EXPRESS_POS_ONLY', 1);
    } else if (occasion === 'WEEKEND_FAMILY_PEAK') {
      spawnWalkInCustomer(state, 'DINE_IN', i % 2 === 0 ? 4 : 5);
    } else {
      spawnWalkInCustomer(state, i < 4 ? 'DINE_IN' : 'JUICE_TAKEAWAY', i === 0 ? 4 : 2);
    }
  }
  addEvent(state, 'OPTIMIZER', `Rush Burst injected (+${count} customer groups under ${OCCASION_PROFILES[occasion].shortLabel})`);
}

function pickMenuForIntent(state: SimulationState, intent: CustomerIntent): MenuItem {
  if (intent === 'SWEET_TAKEAWAY') {
    const sweets = A2B_MENU_ITEMS.filter((m) => m.category === 'SWEETS' || m.id === 'rose-milk-mixture');
    // Prioritize sweets that have higher stock or match occasion
    return sweets[Math.floor(Math.random() * sweets.length)];
  }
  if (intent === 'JUICE_TAKEAWAY') {
    const drinks = A2B_MENU_ITEMS.filter((m) => m.category === 'BEVERAGE' || m.id === 'rose-milk-mixture');
    return drinks[Math.floor(Math.random() * drinks.length)];
  }
  if (intent === 'EXPRESS_POS_ONLY') {
    const quick = A2B_MENU_ITEMS.filter((m) => m.popular);
    return quick[Math.floor(Math.random() * quick.length)];
  }

  // DINE_IN based on occasion
  if (state.occasion === 'MORNING_TIFFIN_RUSH') {
    const tiffin = A2B_MENU_ITEMS.filter((m) => m.category === 'COMBO' || m.category === 'TIFFIN');
    return tiffin[Math.floor(Math.random() * tiffin.length)];
  }
  if (state.occasion === 'WEEKEND_FAMILY_PEAK') {
    const family = A2B_MENU_ITEMS.filter(
      (m) => m.category === 'MEALS' || m.category === 'COMBO' || m.id === 'masala-dosa'
    );
    return family[Math.floor(Math.random() * family.length)];
  }
  const dine = A2B_MENU_ITEMS.filter((m) => m.category !== 'SWEETS');
  return dine[Math.floor(Math.random() * dine.length)];
}

function moveAlongWaypoints(
  entity: { x: number; y: number; waypoints: Array<{ x: number; y: number }>; speedPxPerSec: number },
  dt: number
): { movedPx: number; arrived: boolean } {
  if (entity.waypoints.length === 0) return { movedPx: 0, arrived: true };

  let remaining = entity.speedPxPerSec * dt;
  let movedPx = 0;

  while (remaining > 0 && entity.waypoints.length > 0) {
    const nextPt = entity.waypoints[0];
    const dx = nextPt.x - entity.x;
    const dy = nextPt.y - entity.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= remaining) {
      entity.x = nextPt.x;
      entity.y = nextPt.y;
      movedPx += dist;
      remaining -= dist;
      entity.waypoints.shift();
    } else {
      const ratio = remaining / dist;
      entity.x += dx * ratio;
      entity.y += dy * ratio;
      movedPx += remaining;
      remaining = 0;
    }
  }

  return { movedPx, arrived: entity.waypoints.length === 0 };
}

function depositHeat(grid: number[][], x: number, y: number, dt: number): void {
  const col = Math.max(0, Math.min(HEATMAP_COLS - 1, Math.floor(x / HEATMAP_CELL_SIZE)));
  const row = Math.max(0, Math.min(HEATMAP_ROWS - 1, Math.floor(y / HEATMAP_CELL_SIZE)));
  grid[row][col] = Math.min(12, grid[row][col] + dt * 1.45);
  // Subtle Gaussian bleed to adjacent cells
  const bleed = dt * 0.45;
  if (row > 0) grid[row - 1][col] = Math.min(12, grid[row - 1][col] + bleed);
  if (row < HEATMAP_ROWS - 1) grid[row + 1][col] = Math.min(12, grid[row + 1][col] + bleed);
  if (col > 0) grid[row][col - 1] = Math.min(12, grid[row][col - 1] + bleed);
  if (col < HEATMAP_COLS - 1) grid[row][col + 1] = Math.min(12, grid[row][col + 1] + bleed);
}

/**
 * Main simulation tick (dt in simulated seconds).
 */
export function advanceSimulation(state: SimulationState, rawDtSec: number): void {
  if (!state.running) return;
  const dt = Math.min(0.25, rawDtSec) * state.speedMultiplier;
  if (dt <= 0) return;

  state.simTimeSec += dt;
  state.shiftElapsedSec += dt;

  // 1. Decay heatmap & slowly age sweet shelf life
  const decay = Math.pow(0.82, dt);
  for (let r = 0; r < HEATMAP_ROWS; r++) {
    for (let c = 0; c < HEATMAP_COLS; c++) {
      state.heatmapGrid[r][c] *= decay;
    }
  }
  for (const tray of state.sweetTrays) {
    tray.remainingShelfHours = Math.max(0.5, tray.remainingShelfHours - dt / 3600);
  }

  // 2. Customer Spawner based on Occasion
  const profile = OCCASION_PROFILES[state.occasion];
  state._spawnAccumulatorSec += dt;
  if (state._spawnAccumulatorSec >= profile.arrivalIntervalSec) {
    state._spawnAccumulatorSec = 0;
    spawnWalkInCustomer(state);
  }

  // 3. Replenish Predictive Par Buffer in Optimized Mode
  if (state.mode === 'OPTIMIZED') {
    const refillRate = dt * 0.22;
    if (Math.random() < refillRate) {
      if (state.parBuffer.idliReady < state.parBuffer.maxPerItem) state.parBuffer.idliReady += 1;
      else if (state.parBuffer.vadaReady < state.parBuffer.maxPerItem) state.parBuffer.vadaReady += 1;
      else if (state.parBuffer.coffeeReady < state.parBuffer.maxPerItem) state.parBuffer.coffeeReady += 1;
    }
  }

  // 4. Advance Kitchen, Juice, and Sweet Stall KOT Tickets
  updateStationsAndTickets(state, dt);

  // 5. Advance Tables (eating timers & SLA monitoring)
  updateTables(state, dt);

  // 6. Advance Employees (Chefs, Sweet Attendant, Juice Master, Cashier, Waiters/Runners)
  updateEmployees(state, dt);

  // 7. Advance Customers along A* paths and state machines
  updateCustomers(state, dt);

  // 8. Prune old delivered tickets cleanly
  if (state.tickets.length > 90) {
    state.tickets = state.tickets.filter((t) => t.status !== 'DELIVERED').concat(
      state.tickets.filter((t) => t.status === 'DELIVERED').slice(-35)
    );
  }

  // 9. Update Rolling History Snapshot every 15 simulated seconds
  state._historyAccumulatorSec += dt;
  if (state._historyAccumulatorSec >= 15) {
    state._historyAccumulatorSec = 0;
    const activeMin =
      state.mode === 'OPTIMIZED'
        ? state.telemetry.optimizedAvgDeliveryMin
        : state.telemetry.standardAvgDeliveryMin;

    state.history.push({
      timeLabel: formatShortTime(state.simTimeSec),
      simTimeSec: state.simTimeSec,
      standardDeliveryMin: Number(state.telemetry.standardAvgDeliveryMin.toFixed(2)),
      optimizedDeliveryMin: Number(state.telemetry.optimizedAvgDeliveryMin.toFixed(2)),
      activeDeliveryMin: Number(activeMin.toFixed(2)),
      ordersPerHour: Math.round(
        (state.posOrdersCount / Math.max(1, state.shiftElapsedSec)) * 3600
      ),
      waiterStepsSaved: Math.round(state.telemetry.zoneSavesMeters * 1.25),
      mode: state.mode,
    });
    if (state.history.length > 18) state.history.shift();
  }
}

function updateStationsAndTickets(state: SimulationState, dt: number): void {
  const stations: StationType[] = ['KITCHEN_GRIDDLE', 'KITCHEN_MEALS', 'SWEET_STALL', 'JUICE_STALL'];

  for (const station of stations) {
    const queuedOrCooking = state.tickets.filter(
      (t) => t.station === station && (t.status === 'QUEUED' || t.status === 'COOKING')
    );

    // Concurrent capacity per station
    const concurrency = station === 'KITCHEN_GRIDDLE' ? 4 : station === 'KITCHEN_MEALS' ? 3 : 2;
    let cookingCount = queuedOrCooking.filter((t) => t.status === 'COOKING').length;

    for (const ticket of queuedOrCooking) {
      if (ticket.status === 'QUEUED' && cookingCount < concurrency) {
        ticket.status = 'COOKING';
        cookingCount += 1;
      }
      if (ticket.status === 'COOKING') {
        const batchSpeedBoost = ticket.batchGroupId ? 1.35 : 1.0;
        const optPrepBoost = state.mode === 'OPTIMIZED' ? 1.12 : 1.0;
        ticket.prepRemainingSec -= dt * batchSpeedBoost * optPrepBoost;

        if (ticket.prepRemainingSec <= 0) {
          ticket.prepRemainingSec = 0;

          // Check Synchronized Beverage + Food Dispatch (Optimized Mode)
          if (
            state.mode === 'OPTIMIZED' &&
            station === 'JUICE_STALL' &&
            ticket.tableId !== null
          ) {
            const pendingKitchenSibling = state.tickets.find(
              (other) =>
                other.tableId === ticket.tableId &&
                (other.station === 'KITCHEN_GRIDDLE' || other.station === 'KITCHEN_MEALS') &&
                (other.status === 'QUEUED' || other.status === 'COOKING') &&
                other.prepRemainingSec <= 35
            );
            if (pendingKitchenSibling) {
              ticket.status = 'SYNC_HOLD';
              ticket.syncHoldUntilSim = state.simTimeSec + Math.min(30, pendingKitchenSibling.prepRemainingSec);
              continue;
            }
          }

          ticket.status = 'READY';
          ticket.readyAtSim = state.simTimeSec;

          // Takeaway tickets auto-complete once customer picks up or finish immediately at counter
          if (ticket.tableId === null) {
            ticket.status = 'DELIVERED';
            ticket.deliveredAtSim = state.simTimeSec;
          }
        }
      }
    }
  }

  // Release any SYNC_HOLD beverage tickets once sibling kitchen food is ready or timeout elapsed
  for (const ticket of state.tickets) {
    if (ticket.status === 'SYNC_HOLD') {
      const siblingStillCooking = state.tickets.some(
        (other) =>
          other.tableId === ticket.tableId &&
          (other.station === 'KITCHEN_GRIDDLE' || other.station === 'KITCHEN_MEALS') &&
          (other.status === 'QUEUED' || other.status === 'COOKING')
      );
      if (!siblingStillCooking || (ticket.syncHoldUntilSim && state.simTimeSec >= ticket.syncHoldUntilSim)) {
        ticket.status = 'READY';
        ticket.readyAtSim = state.simTimeSec;
        state.telemetry.syncedBeveragesCount += 1;
        addEvent(
          state,
          'OPTIMIZER',
          `Synced Dispatch: ${ticket.itemName} released with Kitchen food for ${ticket.tableId}`
        );
      }
    }
  }
}

function updateTables(state: SimulationState, dt: number): void {
  for (const table of state.tables) {
    if (table.mergedIntoId !== null) continue; // Only process primary table units

    if (table.state === 'EATING') {
      table.eatRemainingSec -= dt;
      if (table.eatRemainingSec <= 0) {
        table.state = 'NEEDS_CLEANING';
        table.eatRemainingSec = 0;

        // Tell seated customer to head to Express POS and exit
        const cust = state.customers.find((c) => c.id === table.customerGroupId);
        if (cust) {
          cust.state = 'WALKING_TO_POS';
          cust.waypoints = findPathAStar(cust.x, cust.y, 'PROM_POS_Q2');
        }
      }
    }
  }
}

function updateEmployees(state: SimulationState, dt: number): void {
  const kitchenActive = state.tickets.some(
    (t) => t.station === 'KITCHEN_GRIDDLE' && (t.status === 'QUEUED' || t.status === 'COOKING')
  );
  const mealsActive = state.tickets.some(
    (t) => t.station === 'KITCHEN_MEALS' && (t.status === 'QUEUED' || t.status === 'COOKING')
  );
  const juiceActive = state.tickets.some(
    (t) => t.station === 'JUICE_STALL' && (t.status === 'QUEUED' || t.status === 'COOKING' || t.status === 'SYNC_HOLD')
  );
  const posActive = state.customers.some((c) => c.state === 'AT_POS' || c.state === 'WALKING_TO_POS');

  for (const emp of state.employees) {
    if (emp.role === 'CHEF_GRIDDLE') {
      if (kitchenActive) {
        emp.status = 'COOKING';
        emp.activeSeconds += dt;
        const activeBatch = state.tickets.find((t) => t.station === 'KITCHEN_GRIDDLE' && t.batchGroupId);
        emp.currentTask = activeBatch
          ? `Batch ${activeBatch.batchGroupId}: ${activeBatch.itemName}`
          : 'Griddle Tiffin Prep';
        // Subtle station movement
        emp.x = WAYPOINT_NODES.K_GRIDDLE.x + Math.sin(state.simTimeSec * 1.4) * 26;
        emp.y = WAYPOINT_NODES.K_GRIDDLE.y;
      } else {
        emp.status = 'IDLE';
        emp.idleSeconds += dt;
        emp.currentTask = 'Preheating Dosa Tawa';
      }
      continue;
    }

    if (emp.role === 'CHEF_MEALS') {
      const pendingRefill = state.sweetTrays.find((t) => t.refillPending);
      if (pendingRefill) {
        emp.status = 'COOKING';
        emp.activeSeconds += dt;
        emp.currentTask = `Sweet Bay: Fresh ${pendingRefill.shortName}`;
        emp.x = WAYPOINT_NODES.K_SWEET_BAY.x + Math.cos(state.simTimeSec * 1.2) * 18;
        emp.y = WAYPOINT_NODES.K_SWEET_BAY.y;
      } else if (mealsActive) {
        emp.status = 'COOKING';
        emp.activeSeconds += dt;
        emp.currentTask = 'Meals Line & Expedite Pass';
        emp.x = WAYPOINT_NODES.K_MEALS.x + Math.sin(state.simTimeSec * 1.1) * 22;
        emp.y = WAYPOINT_NODES.K_MEALS.y;
      } else {
        emp.status = 'IDLE';
        emp.idleSeconds += dt;
        emp.currentTask = 'Ready at Curry Line';
      }
      continue;
    }

    if (emp.role === 'JUICE_MASTER') {
      const syncHold = state.tickets.find((t) => t.station === 'JUICE_STALL' && t.status === 'SYNC_HOLD');
      if (syncHold) {
        emp.status = 'ACTIVE';
        emp.activeSeconds += dt;
        emp.currentTask = `Sync Hold: ${syncHold.itemName} (${syncHold.tableId})`;
      } else if (juiceActive) {
        emp.status = 'ACTIVE';
        emp.activeSeconds += dt;
        emp.currentTask = 'Fresh Juice & Filter Coffee';
      } else {
        emp.status = 'IDLE';
        emp.idleSeconds += dt;
        emp.currentTask = 'Prepping Brass Filter';
      }
      continue;
    }

    if (emp.role === 'CASHIER') {
      if (posActive) {
        emp.status = 'ACTIVE';
        emp.activeSeconds += dt;
        emp.currentTask = '2-Tap Billing & Handoff';
      } else {
        emp.status = 'IDLE';
        emp.idleSeconds += dt;
        emp.currentTask = 'Ready at Express POS';
      }
      continue;
    }

    if (emp.role === 'SWEET_ATTENDANT') {
      updateSweetAttendant(state, emp, dt);
      continue;
    }

    if (emp.role === 'WAITER') {
      updateWaiterRunner(state, emp, dt);
    }
  }
}

function updateSweetAttendant(state: SimulationState, emp: EmployeeAgent, dt: number): void {
  // Check if already walking to/from Kitchen Sweet Bay
  if (emp.carryingRefillTrayId) {
    emp.activeSeconds += dt;
    if (emp.actionTimerSec > 0) {
      emp.actionTimerSec -= dt;
      if (emp.actionTimerSec <= 0) {
        // Picked up fresh sweet batch from Kitchen Sweet Bay -> walk back to Sweet Stall
        emp.waypoints = findPathAStar(
          emp.x,
          emp.y,
          'SWEET_COUNTER_HOME',
          ['K_SWEET_BAY', 'K_DOOR', 'SWEET_BACK', 'SWEET_COUNTER_HOME']
        );
        emp.currentTask = 'Returning with Fresh Sweet Tray';
      }
      return;
    }

    const res = moveAlongWaypoints(emp, dt);
    emp.distanceWalkedMeters += res.movedPx / PIXELS_PER_METER;
    if (res.movedPx > 0) depositHeat(state.heatmapGrid, emp.x, emp.y, dt);

    if (res.arrived) {
      const atKitchen = Math.hypot(emp.x - WAYPOINT_NODES.K_SWEET_BAY.x, emp.y - WAYPOINT_NODES.K_SWEET_BAY.y) < 16;
      if (atKitchen) {
        emp.actionTimerSec = 2.4;
        emp.currentTask = 'Loading Fresh Tray at Sweet Bay';
      } else {
        // Arrived back at Sweet Stall counter — refill the tray!
        const tray = state.sweetTrays.find((t) => t.id === emp.carryingRefillTrayId);
        if (tray) {
          tray.stockKg = Number(Math.min(tray.capacityKg, tray.stockKg + tray.capacityKg * 0.72).toFixed(2));
          tray.remainingShelfHours = tray.shelfLifeHours;
          tray.refillPending = false;
          tray.refillCount += 1;
          tray.lastRefillAtSim = state.simTimeSec;
          addEvent(
            state,
            'SWEET',
            `${emp.name} restocked ${tray.shortName} tray to ${Math.round((tray.stockKg / tray.capacityKg) * 100)}%`
          );
        }
        emp.carryingRefillTrayId = null;
        emp.tasksCompleted += 1;
        emp.totalTaskDurationSec += 14;
        emp.status = 'ACTIVE';
        emp.currentTask = 'Serving Display Counter';
      }
    }
    return;
  }

  // Trigger walk if a tray needs refill
  const needRefill = state.sweetTrays.find((t) => t.refillPending);
  if (needRefill) {
    emp.carryingRefillTrayId = needRefill.id;
    emp.status = 'RESTOCKING';
    emp.currentTask = `Restocking ${needRefill.shortName}`;
    emp.waypoints = findPathAStar(
      emp.x,
      emp.y,
      'K_SWEET_BAY',
      ['SWEET_COUNTER_HOME', 'SWEET_BACK', 'K_DOOR', 'K_SWEET_BAY']
    );
    emp.activeSeconds += dt;
    return;
  }

  const sweetCustomers = state.customers.some(
    (c) => c.state === 'AT_SWEET_STALL' || c.state === 'WALKING_TO_SWEET'
  );
  if (sweetCustomers) {
    emp.status = 'ACTIVE';
    emp.activeSeconds += dt;
    emp.currentTask = 'Packing Sweet Boxes';
  } else {
    emp.status = 'IDLE';
    emp.idleSeconds += dt;
    emp.currentTask = 'Checking Tray Freshness';
  }
}

function updateWaiterRunner(state: SimulationState, emp: EmployeeAgent, dt: number): void {
  // Currently busy delivering or cleaning
  if (emp.status === 'CLEANING') {
    emp.activeSeconds += dt;
    if (emp.waypoints.length > 0) {
      const res = moveAlongWaypoints(emp, dt);
      emp.distanceWalkedMeters += res.movedPx / PIXELS_PER_METER;
      if (res.movedPx > 0) depositHeat(state.heatmapGrid, emp.x, emp.y, dt);
      if (res.arrived) {
        emp.actionTimerSec = 3.2;
      }
      return;
    }
    emp.actionTimerSec -= dt;
    if (emp.actionTimerSec <= 0 && emp.targetTableId) {
      splitAndFreeTable(state, emp.targetTableId);
      emp.targetTableId = null;
      emp.tasksCompleted += 1;
      emp.totalTaskDurationSec += 12;
      emp.status = 'IDLE';
      emp.currentTask = `Ready (${emp.assignedZone})`;
    }
    return;
  }

  if (emp.status === 'DELIVERING') {
    emp.activeSeconds += dt;
    const res = moveAlongWaypoints(emp, dt);
    emp.distanceWalkedMeters += res.movedPx / PIXELS_PER_METER;
    if (res.movedPx > 0) depositHeat(state.heatmapGrid, emp.x, emp.y, dt);

    if (res.arrived) {
      // Case A: Waiter arrived at pickup station (Expedite or Juice) to load tray
      if (emp.carryingTableIds.length === 0 && emp.targetTableId) {
        const atJuicePickup =
          Math.hypot(
            emp.x - WAYPOINT_NODES.JUICE_RUNNER_PICKUP.x,
            emp.y - WAYPOINT_NODES.JUICE_RUNNER_PICKUP.y
          ) < 24;
        const matchesPickupStation = (station: StationType) =>
          atJuicePickup
            ? station === 'JUICE_STALL'
            : station === 'KITCHEN_GRIDDLE' || station === 'KITCHEN_MEALS';

        const targetTable = state.tables.find((t) => t.id === emp.targetTableId);
        const readyTicketsForTarget = state.tickets.filter(
          (t) =>
            t.status === 'READY' &&
            matchesPickupStation(t.station) &&
            t.tableId === emp.targetTableId &&
            (!t.assignedRunnerId || t.assignedRunnerId === emp.id)
        );

        const pickedTickets: KotTicket[] = [...readyTicketsForTarget];

        // Order Batching (Cluster Delivery) in Optimized Mode!
        if (state.mode === 'OPTIMIZED' && targetTable) {
          const sameZoneReady = state.tickets.filter((t) => {
            if (
              t.status !== 'READY' ||
              !matchesPickupStation(t.station) ||
              !t.tableId ||
              t.tableId === emp.targetTableId
            ) {
              return false;
            }
            if (t.assignedRunnerId && t.assignedRunnerId !== emp.id) return false;
            const tbl = state.tables.find((x) => x.id === t.tableId);
            return tbl && tbl.zone === targetTable.zone;
          });
          for (const extra of sameZoneReady) {
            if (pickedTickets.length >= 3) break;
            pickedTickets.push(extra);
          }
        }

        if (pickedTickets.length === 0) {
          // Ticket may have been cancelled/already handled
          emp.status = 'IDLE';
          emp.targetTableId = null;
          emp.currentTask = `Ready (${emp.assignedZone})`;
          return;
        }

        const uniqueTables = Array.from(new Set(pickedTickets.map((t) => t.tableId!)));
        for (const t of pickedTickets) {
          t.assignedRunnerId = emp.id;
        }
        emp.carryingItems = pickedTickets.map((t) => t.itemName);
        emp.carryingTableIds = uniqueTables;

        if (uniqueTables.length > 1) {
          state.telemetry.batchedTripsCount += 1;
          addEvent(
            state,
            'OPTIMIZER',
            `Cluster Batch Carry: ${emp.name} carrying ${pickedTickets.length} dishes for [${uniqueTables.join(' + ')}]`
          );
        }

        const firstTableId = emp.carryingTableIds[0];
        emp.targetTableId = firstTableId;
        emp.waypoints = findPathAStar(emp.x, emp.y, firstTableId);
        emp.currentTask =
          uniqueTables.length > 1
            ? `Batch Delivery [${uniqueTables.join('+')}]`
            : `Delivering to ${firstTableId}`;
        return;
      }

      // Case B: Waiter arrived at a Dining Table to drop food
      if (emp.carryingTableIds.length > 0 && emp.targetTableId) {
        const dropTableId = emp.targetTableId;
        const deliveredNow = state.tickets.filter(
          (t) => t.assignedRunnerId === emp.id && t.tableId === dropTableId && t.status === 'READY'
        );

        for (const t of deliveredNow) {
          t.status = 'DELIVERED';
          t.deliveredAtSim = state.simTimeSec;

          const deliverySec = Math.max(25, state.simTimeSec - t.createdAtSim);
          // Scale simulation seconds to realistic restaurant minutes (~4.1m Opt vs ~8.4m Std)
          const realisticSec =
            state.mode === 'OPTIMIZED'
              ? Math.min(340, Math.max(150, deliverySec * 3.8))
              : Math.min(620, Math.max(360, deliverySec * 6.9));

          if (state.mode === 'OPTIMIZED') {
            state._deliveredSecSumOpt += realisticSec;
            state._deliveredCountOpt += 1;
            state.telemetry.optimizedAvgDeliveryMin = Number(
              (state._deliveredSecSumOpt / state._deliveredCountOpt / 60).toFixed(1)
            );
          } else {
            state._deliveredSecSumStd += realisticSec;
            state._deliveredCountStd += 1;
            state.telemetry.standardAvgDeliveryMin = Number(
              (state._deliveredSecSumStd / state._deliveredCountStd / 60).toFixed(1)
            );
          }

          state._slaTotalCount += 1;
          if (realisticSec <= 360) state._slaMetCount += 1;
          state.telemetry.slaCompliancePct = Number(
            ((state._slaMetCount / Math.max(1, state._slaTotalCount)) * 100).toFixed(1)
          );
        }

        // Transition table to EATING if all its tickets are delivered
        const tbl = state.tables.find((t) => t.id === dropTableId);
        const stillWaiting = state.tickets.some(
          (t) => t.tableId === dropTableId && t.status !== 'DELIVERED'
        );
        if (tbl && !stillWaiting) {
          if (tbl.orderId) {
            const ord = state.orders.find((o) => o.id === tbl.orderId);
            if (ord && ord.completedAtSim === null) {
              ord.completedAtSim = state.simTimeSec;
              ord.deliverySeconds = Math.round(state.simTimeSec - ord.createdAtSim);
            }
          }
          if (tbl.state === 'WAITING_FOOD') {
            tbl.state = 'EATING';
            tbl.eatRemainingSec = 18 + Math.random() * 10;
            const cust = state.customers.find((c) => c.id === tbl.customerGroupId);
            if (cust && cust.state !== 'WALKING_TO_TABLE') {
              cust.state = 'EATING';
            }
          }
        }

        emp.tasksCompleted += 1;
        emp.totalTaskDurationSec += 14;
        emp.carryingTableIds = emp.carryingTableIds.filter((id) => id !== dropTableId);

        if (emp.carryingTableIds.length > 0) {
          const nextTbl = emp.carryingTableIds[0];
          emp.targetTableId = nextTbl;
          emp.waypoints = findPathAStar(emp.x, emp.y, nextTbl);
          emp.currentTask = `Next Batch Stop → ${nextTbl}`;
        } else {
          emp.carryingItems = [];
          emp.targetTableId = null;
          emp.status = 'IDLE';
          emp.currentTask = `Ready (${emp.assignedZone})`;
          if (state.mode === 'OPTIMIZED') {
            state.telemetry.zoneSavesMeters += 4;
          }
        }
      }
    }
    return;
  }

  // IDLE Waiter: Find next task!
  emp.idleSeconds += dt;

  // Priority 1: Deliver READY food/beverage tickets for dine-in tables
  const readyTickets = state.tickets.filter(
    (t) => t.status === 'READY' && t.tableId !== null && t.assignedRunnerId === null
  );

  if (readyTickets.length > 0) {
    let chosen: KotTicket | undefined;

    if (state.mode === 'OPTIMIZED') {
      // Zone-based assignment: Upper runner prefers UPPER tables, Lower prefers LOWER
      if (emp.assignedZone === 'UPPER' || emp.assignedZone === 'LOWER') {
        chosen = readyTickets.find((t) => {
          const tbl = state.tables.find((x) => x.id === t.tableId);
          return tbl?.zone === emp.assignedZone;
        });
      }
      // Flex runner or fallback after brief wait
      if (!chosen) {
        chosen = readyTickets[0];
      }
    } else {
      // Standard FIFO: any idle runner takes oldest ticket
      chosen = readyTickets[0];
    }

    if (chosen && chosen.tableId) {
      chosen.assignedRunnerId = emp.id;
      emp.status = 'DELIVERING';
      emp.targetTableId = chosen.tableId;
      emp.carryingItems = [];
      emp.carryingTableIds = [];
      const pickupNode =
        chosen.station === 'JUICE_STALL' ? 'JUICE_RUNNER_PICKUP' : 'EXPEDITE_PICKUP';
      emp.waypoints = findPathAStar(emp.x, emp.y, pickupNode);
      emp.currentTask =
        chosen.station === 'JUICE_STALL'
          ? `Pickup Beverage (${chosen.tableId})`
          : `Pickup at Expedite (${chosen.tableId})`;
      return;
    }
  }

  // Priority 2: Clean tables needing clearing
  const dirtyTable = state.tables.find((t) => {
    if (t.mergedIntoId !== null || t.state !== 'NEEDS_CLEANING') return false;
    const alreadyClaimed = state.employees.some(
      (other) => other.status === 'CLEANING' && other.targetTableId === t.id
    );
    return !alreadyClaimed;
  });

  if (dirtyTable) {
    emp.status = 'CLEANING';
    emp.targetTableId = dirtyTable.id;
    emp.waypoints = findPathAStar(emp.x, emp.y, dirtyTable.id);
    emp.currentTask = `Clearing ${dirtyTable.label}`;
    return;
  }

  // Return neatly to home zone standby spot if far away
  const homeNode: DiningZone | 'FLEX' = emp.assignedZone === 'STATION' ? 'FLEX' : emp.assignedZone;
  const standbyId =
    homeNode === 'UPPER' ? 'AISLE_UP_2' : homeNode === 'LOWER' ? 'AISLE_LOW_2' : 'AISLE_MID';
  const standby = WAYPOINT_NODES[standbyId];
  if (Math.hypot(emp.x - standby.x, emp.y - standby.y) > 22 && emp.waypoints.length === 0) {
    emp.waypoints = findPathAStar(emp.x, emp.y, standbyId);
  }
  if (emp.waypoints.length > 0) {
    const res = moveAlongWaypoints(emp, dt);
    emp.distanceWalkedMeters += res.movedPx / PIXELS_PER_METER;
  }
}

function updateCustomers(state: SimulationState, dt: number): void {
  const toRemove = new Set<string>();

  for (const cust of state.customers) {
    if (cust.waypoints.length > 0) {
      const res = moveAlongWaypoints(cust, dt);
      if (res.movedPx > 0) depositHeat(state.heatmapGrid, cust.x, cust.y, dt);

      if (res.arrived) {
        if (cust.state === 'WALKING_TO_TABLE' && cust.tableId) {
          const tbl = state.tables.find((t) => t.id === cust.tableId);
          if (tbl) {
            // Sit inside table geometry
            cust.x = tbl.x + tbl.width * 0.5;
            cust.y = tbl.y + tbl.height * 0.5;
            if (cust.orderId) {
              // Pre-ordered at Express POS: skip duplicate ordering
              cust.state = tbl.state === 'EATING' ? 'EATING' : 'WAITING_FOOD';
            } else {
              cust.state = 'SEATED_ORDERING';
              cust.serviceTimerSec = 2.0; // Quick digital/waiter ordering
              tbl.state = 'OCCUPIED_ORDERING';
            }
          }
        } else if (cust.state === 'WALKING_TO_SWEET') {
          cust.state = 'AT_SWEET_STALL';
          cust.serviceTimerSec = 3.2;
        } else if (cust.state === 'WALKING_TO_JUICE') {
          cust.state = 'AT_JUICE_STALL';
          cust.serviceTimerSec = 3.0;
        } else if (cust.state === 'WALKING_TO_POS') {
          cust.state = 'AT_POS';
          cust.serviceTimerSec = 2.0; // ≤ 2-tap Express POS!
        } else if (cust.state === 'EXITING') {
          toRemove.add(cust.id);
          state.totalCustomersServed += cust.partySize;
        }
      }
      continue;
    }

    // Stationary customer states
    if (cust.state === 'SEATED_ORDERING') {
      cust.serviceTimerSec -= dt;
      if (cust.serviceTimerSec <= 0 && cust.tableId) {
        const menu = pickMenuForIntent(state, 'DINE_IN');
        const order = createOrderAndKots(state, menu, 'DINE_IN', 2, cust.tableId, cust.id);
        cust.orderId = order.id;
        cust.state = 'WAITING_FOOD';
        const tbl = state.tables.find((t) => t.id === cust.tableId);
        if (tbl) {
          tbl.orderId = order.id;
          tbl.state = 'WAITING_FOOD';
          tbl.waitStartedAtSim = state.simTimeSec;
        }
      }
    } else if (cust.state === 'AT_SWEET_STALL') {
      cust.serviceTimerSec -= dt;
      if (cust.serviceTimerSec <= 0) {
        const menu = pickMenuForIntent(state, 'SWEET_TAKEAWAY');
        const order = createOrderAndKots(state, menu, 'TAKEAWAY', 2, null, cust.id);
        cust.orderId = order.id;
        cust.state = 'WALKING_TO_POS';
        cust.waypoints = findPathAStar(cust.x, cust.y, 'PROM_POS_Q1');
      }
    } else if (cust.state === 'AT_JUICE_STALL') {
      cust.serviceTimerSec -= dt;
      if (cust.serviceTimerSec <= 0) {
        const menu = pickMenuForIntent(state, 'JUICE_TAKEAWAY');
        const order = createOrderAndKots(state, menu, 'TAKEAWAY', 1, null, cust.id);
        cust.orderId = order.id;
        cust.state = 'WALKING_TO_POS';
        cust.waypoints = findPathAStar(cust.x, cust.y, 'PROM_POS_Q1');
      }
    } else if (cust.state === 'AT_POS') {
      cust.serviceTimerSec -= dt;
      if (cust.serviceTimerSec <= 0) {
        if (!cust.orderId) {
          const menu = pickMenuForIntent(state, 'EXPRESS_POS_ONLY');
          const order = createOrderAndKots(state, menu, 'EXPRESS_POS', 1, null, cust.id);
          cust.orderId = order.id;
        }
        cust.state = 'EXITING';
        cust.waypoints = findPathAStar(cust.x, cust.y, 'ENTRANCE');
      }
    } else if (cust.state === 'WAITING_FOOD') {
      cust.waitTimerSec += dt;
    }
  }

  if (toRemove.size > 0) {
    state.customers = state.customers.filter((c) => !toRemove.has(c.id));
  }
}

export function getEmployeeUtilizationPct(emp: EmployeeAgent): number {
  const total = emp.activeSeconds + emp.idleSeconds;
  if (total <= 0) return 0;
  return Math.min(99, Math.round((emp.activeSeconds / total) * 100));
}

export function placeExpressPosOrder(
  state: SimulationState,
  item: MenuItem,
  channel: 'TAKEAWAY' | 'DINE_IN',
  tapCount: number
): { order: OrderRecord; assignedTableLabel: string | null } {
  let tableId: string | null = null;
  let assignedTableLabel: string | null = null;

  if (channel === 'DINE_IN') {
    const custId = nextUid('cust');
    const primary = assignAndMergeTable(state, 2, custId);
    if (primary) {
      tableId = primary.id;
      assignedTableLabel = primary.label;
      const start = WAYPOINT_NODES.ENTRANCE;
      const cust: CustomerAgent = {
        id: custId,
        name: 'POS Guest',
        intent: 'DINE_IN',
        partySize: 2,
        state: 'WALKING_TO_TABLE',
        x: start.x,
        y: start.y,
        waypoints: findPathAStar(start.x, start.y, primary.id),
        speedPxPerSec: 74,
        tableId: primary.id,
        orderId: null,
        color: '#D97706',
        waitTimerSec: 0,
        serviceTimerSec: 0,
        spawnedAtSim: state.simTimeSec,
      };
      const order = createOrderAndKots(state, item, 'EXPRESS_POS', tapCount, primary.id, custId);
      cust.orderId = order.id;
      primary.orderId = order.id;
      primary.state = 'WAITING_FOOD';
      primary.waitStartedAtSim = state.simTimeSec;
      cust.state = 'WALKING_TO_TABLE';
      state.customers.push(cust);
      return { order, assignedTableLabel };
    }
  }

  // Takeaway / Express POS pickup
  const custId = nextUid('cust');
  const order = createOrderAndKots(state, item, 'EXPRESS_POS', tapCount, null, custId);
  const start = WAYPOINT_NODES.PROM_POS_Q2;
  const cust: CustomerAgent = {
    id: custId,
    name: 'Express Guest',
    intent: 'EXPRESS_POS_ONLY',
    partySize: 1,
    state: 'EXITING',
    x: start.x,
    y: start.y,
    waypoints: findPathAStar(start.x, start.y, 'ENTRANCE'),
    speedPxPerSec: 76,
    tableId: null,
    orderId: order.id,
    color: '#D97706',
    waitTimerSec: 0,
    serviceTimerSec: 0,
    spawnedAtSim: state.simTimeSec,
  };
  state.customers.push(cust);
  return { order, assignedTableLabel: tableId };
}

export function addBulkPreOrder(
  state: SimulationState,
  clientName: string,
  occasionNote: string,
  sweetTrayId: string,
  boxesCount: number,
  boxWeightKg: number,
  pickupTimeLabel: string
): void {
  const tray = state.sweetTrays.find((t) => t.id === sweetTrayId);
  if (!tray) return;
  const totalKg = Number((boxesCount * boxWeightKg).toFixed(1));
  const preOrder: BulkPreOrder = {
    id: nextUid('bulk'),
    clientName,
    occasionNote,
    sweetTrayId,
    sweetName: `${boxesCount}x ${boxWeightKg}kg ${tray.shortName}`,
    boxesCount,
    boxWeightKg,
    totalKg,
    pickupTimeLabel,
    status: 'RESERVED',
    readinessPct: 25,
  };
  state.bulkPreOrders.unshift(preOrder);
  tray.reservedKg = Number((tray.reservedKg + Math.min(4, totalKg * 0.15)).toFixed(1));
  addEvent(state, 'SWEET', `Bulk Pre-Order Reserved: ${clientName} (${preOrder.sweetName})`);
}
