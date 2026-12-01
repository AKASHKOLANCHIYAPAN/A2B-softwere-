export type OccasionType =
  | 'NORMAL_WEEKDAY'
  | 'MORNING_TIFFIN_RUSH'
  | 'WEEKEND_FAMILY_PEAK'
  | 'DIWALI_FESTIVAL_SURGE';

export type OperationMode = 'STANDARD' | 'OPTIMIZED';

export type StationType = 'KITCHEN_GRIDDLE' | 'KITCHEN_MEALS' | 'KITCHEN_SWEET_BAY' | 'SWEET_STALL' | 'JUICE_STALL';

export type NavTab =
  | 'COMMAND_CENTER'
  | 'EXPRESS_POS'
  | 'SWEET_STALL'
  | 'DINING_TABLES'
  | 'KITCHEN_KDS'
  | 'OPTIMIZER_LAB'
  | 'STAFF_TRACKER'
  | 'HR_REPORT';

export interface MenuItem {
  id: string;
  name: string;
  shortName: string;
  category: 'COMBO' | 'TIFFIN' | 'MEALS' | 'SWEETS' | 'BEVERAGE';
  price: number;
  /** Sub-components routed to different stations when ordered */
  components: Array<{
    id: string;
    name: string;
    station: StationType;
    prepSeconds: number;
    batchable: boolean;
    parEligible?: boolean;
    sweetTrayId?: string;
    sweetKg?: number;
  }>;
  popular?: boolean;
  badge?: string;
}

export type TicketStatus = 'QUEUED' | 'COOKING' | 'SYNC_HOLD' | 'READY' | 'DELIVERED';

export interface KotTicket {
  id: string;
  orderId: string;
  itemName: string;
  station: StationType;
  tableId: string | null; // null = takeaway
  customerId: string;
  status: TicketStatus;
  createdAtSim: number;
  prepTotalSec: number;
  prepRemainingSec: number;
  batchGroupId: string | null;
  parCooked: boolean;
  syncHoldUntilSim: number | null;
  readyAtSim: number | null;
  deliveredAtSim: number | null;
  assignedRunnerId: string | null;
}

export interface OrderRecord {
  id: string;
  orderNumber: number;
  channel: 'DINE_IN' | 'TAKEAWAY' | 'EXPRESS_POS';
  tableId: string | null;
  customerId: string;
  itemsSummary: string;
  totalAmount: number;
  tapCount: number;
  createdAtSim: number;
  completedAtSim: number | null;
  ticketIds: string[];
  modeAtCreation: OperationMode;
  deliverySeconds: number | null;
}

export interface SweetTray {
  id: string;
  name: string;
  shortName: string;
  color: string;
  accentColor: string;
  stockKg: number;
  capacityKg: number;
  reservedKg: number;
  unitPricePerKg: number;
  shelfLifeHours: number;
  remainingShelfHours: number;
  soldTodayKg: number;
  wastageRiskKg: number;
  refillPending: boolean;
  refillCount: number;
  lastRefillAtSim: number | null;
}

export interface BulkPreOrder {
  id: string;
  clientName: string;
  occasionNote: string;
  sweetTrayId: string;
  sweetName: string;
  boxesCount: number;
  boxWeightKg: number;
  totalKg: number;
  pickupTimeLabel: string;
  status: 'RESERVED' | 'PACKING' | 'READY_FOR_DISPATCH';
  readinessPct: number;
}

export type TableState = 'FREE' | 'OCCUPIED_ORDERING' | 'WAITING_FOOD' | 'EATING' | 'NEEDS_CLEANING';

export type DiningZone = 'UPPER' | 'LOWER';

export interface DiningTableUnit {
  id: string;
  label: string;
  clusterId: string; // e.g., 'BANK_A', 'BANK_B', 'BANK_C', 'BANK_D'
  slotIndex: number; // 0, 1, 2 within bank
  zone: DiningZone;
  side: 'LEFT_WALL' | 'AISLE';
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  width: number;
  height: number;
  seats: number; // 2 base, up to 6 when merged primary
  state: TableState;
  /** If merged into another primary table, points to primary ID */
  mergedIntoId: string | null;
  /** If this is primary of a merged group, lists all constituent unit IDs (including self) */
  mergedUnitIds: string[];
  customerGroupId: string | null;
  partySize: number;
  orderId: string | null;
  waitStartedAtSim: number | null;
  slaTargetSec: number;
  eatRemainingSec: number;
  cleanProgressSec: number;
}

export type EmployeeRole = 'CHEF_GRIDDLE' | 'CHEF_MEALS' | 'WAITER' | 'SWEET_ATTENDANT' | 'JUICE_MASTER' | 'CASHIER';

export type EmployeeStatus = 'ACTIVE' | 'DELIVERING' | 'COOKING' | 'RESTOCKING' | 'CLEANING' | 'IDLE';

export interface EmployeeAgent {
  id: string;
  name: string;
  role: EmployeeRole;
  roleLabel: string;
  assignedZone: DiningZone | 'FLEX' | 'STATION';
  color: string;
  initials: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  waypoints: Array<{ x: number; y: number }>;
  speedPxPerSec: number;
  status: EmployeeStatus;
  currentTask: string;
  carryingItems: string[];
  carryingTableIds: string[];
  carryingRefillTrayId: string | null;
  tasksCompleted: number;
  totalTaskDurationSec: number;
  activeSeconds: number;
  idleSeconds: number;
  distanceWalkedMeters: number;
  shiftAdherencePct: number;
  targetTableId: string | null;
  actionTimerSec: number;
}

export type CustomerIntent = 'DINE_IN' | 'SWEET_TAKEAWAY' | 'JUICE_TAKEAWAY' | 'EXPRESS_POS_ONLY';

export type CustomerState =
  | 'ENTERING'
  | 'WALKING_TO_TABLE'
  | 'WAITING_QUEUE'
  | 'SEATED_ORDERING'
  | 'WAITING_FOOD'
  | 'EATING'
  | 'WALKING_TO_SWEET'
  | 'AT_SWEET_STALL'
  | 'WALKING_TO_JUICE'
  | 'AT_JUICE_STALL'
  | 'WALKING_TO_POS'
  | 'AT_POS'
  | 'EXITING';

export interface CustomerAgent {
  id: string;
  name: string;
  intent: CustomerIntent;
  partySize: number;
  state: CustomerState;
  x: number;
  y: number;
  waypoints: Array<{ x: number; y: number }>;
  speedPxPerSec: number;
  tableId: string | null;
  orderId: string | null;
  color: string;
  waitTimerSec: number;
  serviceTimerSec: number;
  spawnedAtSim: number;
}

export interface OptimizerTelemetry {
  standardAvgDeliveryMin: number;
  optimizedAvgDeliveryMin: number;
  standardWaiterMetersPerOrder: number;
  optimizedWaiterMetersPerOrder: number;
  standardTurnoverPerHour: number;
  optimizedTurnoverPerHour: number;
  batchedTripsCount: number;
  zoneSavesMeters: number;
  parHitsCount: number;
  syncedBeveragesCount: number;
  slaCompliancePct: number;
}

export interface HistoryPoint {
  timeLabel: string;
  simTimeSec: number;
  standardDeliveryMin: number;
  optimizedDeliveryMin: number;
  activeDeliveryMin: number;
  ordersPerHour: number;
  waiterStepsSaved: number;
  mode: OperationMode;
}

export interface OpsEventLog {
  id: string;
  simTimeSec: number;
  timeStr: string;
  type: 'POS' | 'KDS' | 'SWEET' | 'TABLE' | 'OPTIMIZER' | 'HR';
  message: string;
}

export interface ParBufferState {
  idliReady: number;
  vadaReady: number;
  coffeeReady: number;
  maxPerItem: number;
}

export interface SimulationState {
  running: boolean;
  speedMultiplier: 1 | 2 | 5;
  simTimeSec: number; // Starts at 08:30 AM (in relative shift seconds, e.g. 0 = 09:00 AM + offset)
  shiftElapsedSec: number;
  occasion: OccasionType;
  mode: OperationMode;
  showHeatmap: boolean;
  selectedEmployeeId: string | null;
  selectedTableId: string | null;
  nextOrderNumber: number;
  orders: OrderRecord[];
  tickets: KotTicket[];
  sweetTrays: SweetTray[];
  bulkPreOrders: BulkPreOrder[];
  tables: DiningTableUnit[];
  employees: EmployeeAgent[];
  customers: CustomerAgent[];
  parBuffer: ParBufferState;
  telemetry: OptimizerTelemetry;
  history: HistoryPoint[];
  events: OpsEventLog[];
  /** 32 cols x 44 rows heatmap intensity grid (each cell = 20x20 logical px) */
  heatmapGrid: number[][];
  posTapTotal: number;
  posOrdersCount: number;
  totalRevenue: number;
  totalCustomersServed: number;
  stockoutEvents: number;
  lastHrMailSentAt: string | null;
  /** Internal accumulators */
  _spawnAccumulatorSec: number;
  _historyAccumulatorSec: number;
  _deliveredSecSumStd: number;
  _deliveredCountStd: number;
  _deliveredSecSumOpt: number;
  _deliveredCountOpt: number;
  _slaMetCount: number;
  _slaTotalCount: number;
}
