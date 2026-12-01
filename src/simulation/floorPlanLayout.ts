import { DiningTableUnit } from '../types/ops';

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 880;

export const TABLE_UNIT_WIDTH = 62;
export const TABLE_UNIT_HEIGHT = 38;

export const HEATMAP_CELL_SIZE = 20;
export const HEATMAP_COLS = Math.ceil(LOGICAL_WIDTH / HEATMAP_CELL_SIZE); // 32
export const HEATMAP_ROWS = Math.ceil(LOGICAL_HEIGHT / HEATMAP_CELL_SIZE); // 44

export interface RectZone {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ZONES: Record<string, RectZone> = {
  KITCHEN: { id: 'KITCHEN', label: 'KITCHEN', sublabel: 'Hot Line & Refill Bay', x: 16, y: 16, w: 608, h: 194 },
  GRIDDLE: { id: 'GRIDDLE', label: 'Dosa / Tiffin Griddle', x: 32, y: 44, w: 166, h: 86 },
  MEALS_LINE: { id: 'MEALS_LINE', label: 'Meals / Curry Line', x: 214, y: 44, w: 186, h: 86 },
  SWEET_BAY: { id: 'SWEET_BAY', label: 'Sweet Making & Refill Bay', x: 416, y: 44, w: 190, h: 86 },
  EXPEDITE_WINDOW: { id: 'EXPEDITE_WINDOW', label: 'Expedite / Pass-Through Window', x: 204, y: 186, w: 174, h: 28 },

  DINING_AREA: { id: 'DINING_AREA', label: 'DINING AREA', sublabel: '18 Modular Tables (36 Seats)', x: 16, y: 218, w: 304, h: 646 },
  ENTRANCE: { id: 'ENTRANCE', label: 'MAIN ENTRANCE', x: 52, y: 856, w: 104, h: 14 },

  SWEET_STALL: { id: 'SWEET_STALL', label: 'SWEET STALL', sublabel: 'Glass Display & Trays', x: 388, y: 218, w: 236, h: 204 },
  JUICE_STALL: { id: 'JUICE_STALL', label: 'JUICE STALL', sublabel: 'Fresh Juice & Filter Coffee', x: 388, y: 432, w: 236, h: 204 },
  EXPRESS_POS: { id: 'EXPRESS_POS', label: 'EXPRESS POS', sublabel: '≤2-Tap Billing & Takeaway', x: 388, y: 646, w: 236, h: 218 },
};

export interface WaypointNode {
  id: string;
  x: number;
  y: number;
  neighbors: string[];
}

export const WAYPOINT_NODES: Record<string, WaypointNode> = {
  // Entrance & Dining Foyer
  ENTRANCE: { id: 'ENTRANCE', x: 104, y: 848, neighbors: ['FOYER_WEST'] },
  FOYER_WEST: { id: 'FOYER_WEST', x: 158, y: 790, neighbors: ['ENTRANCE', 'AISLE_LOW_5', 'FOYER_MID'] },
  FOYER_MID: { id: 'FOYER_MID', x: 255, y: 790, neighbors: ['FOYER_WEST', 'PROM_POS_EXIT'] },

  // Dining Center Aisle (vertical spine x=158)
  AISLE_LOW_5: { id: 'AISLE_LOW_5', x: 158, y: 699, neighbors: ['FOYER_WEST', 'AISLE_LOW_4', 'T9', 'T18'] },
  AISLE_LOW_4: { id: 'AISLE_LOW_4', x: 158, y: 653, neighbors: ['AISLE_LOW_5', 'AISLE_LOW_3', 'T8', 'T17'] },
  AISLE_LOW_3: { id: 'AISLE_LOW_3', x: 158, y: 607, neighbors: ['AISLE_LOW_4', 'AISLE_LOW_2', 'T7', 'T16'] },
  AISLE_LOW_2: { id: 'AISLE_LOW_2', x: 158, y: 561, neighbors: ['AISLE_LOW_3', 'AISLE_LOW_1', 'T6', 'T15'] },
  AISLE_LOW_1: { id: 'AISLE_LOW_1', x: 158, y: 515, neighbors: ['AISLE_LOW_2', 'AISLE_MID', 'T5', 'T14'] },

  AISLE_MID: { id: 'AISLE_MID', x: 158, y: 462, neighbors: ['AISLE_LOW_1', 'AISLE_UP_4', 'MID_ARCH_IN'] },

  AISLE_UP_4: { id: 'AISLE_UP_4', x: 158, y: 409, neighbors: ['AISLE_MID', 'AISLE_UP_3', 'T4', 'T13'] },
  AISLE_UP_3: { id: 'AISLE_UP_3', x: 158, y: 363, neighbors: ['AISLE_UP_4', 'AISLE_UP_2', 'T3', 'T12'] },
  AISLE_UP_2: { id: 'AISLE_UP_2', x: 158, y: 317, neighbors: ['AISLE_UP_3', 'AISLE_UP_1', 'T2', 'T11'] },
  AISLE_UP_1: { id: 'AISLE_UP_1', x: 158, y: 271, neighbors: ['AISLE_UP_2', 'EXPEDITE_PICKUP', 'T1', 'T10'] },

  // Left Wall Table Docks (T1-T4 Upper, T5-T9 Lower)
  T1: { id: 'T1', x: 112, y: 271, neighbors: ['AISLE_UP_1'] },
  T2: { id: 'T2', x: 112, y: 317, neighbors: ['AISLE_UP_2'] },
  T3: { id: 'T3', x: 112, y: 363, neighbors: ['AISLE_UP_3'] },
  T4: { id: 'T4', x: 112, y: 409, neighbors: ['AISLE_UP_4'] },
  T5: { id: 'T5', x: 112, y: 515, neighbors: ['AISLE_LOW_1'] },
  T6: { id: 'T6', x: 112, y: 561, neighbors: ['AISLE_LOW_2'] },
  T7: { id: 'T7', x: 112, y: 607, neighbors: ['AISLE_LOW_3'] },
  T8: { id: 'T8', x: 112, y: 653, neighbors: ['AISLE_LOW_4'] },
  T9: { id: 'T9', x: 112, y: 699, neighbors: ['AISLE_LOW_5'] },

  // Center Aisle Table Docks (T10-T13 Upper, T14-T18 Lower)
  T10: { id: 'T10', x: 204, y: 271, neighbors: ['AISLE_UP_1'] },
  T11: { id: 'T11', x: 204, y: 317, neighbors: ['AISLE_UP_2'] },
  T12: { id: 'T12', x: 204, y: 363, neighbors: ['AISLE_UP_3'] },
  T13: { id: 'T13', x: 204, y: 409, neighbors: ['AISLE_UP_4'] },
  T14: { id: 'T14', x: 204, y: 515, neighbors: ['AISLE_LOW_1'] },
  T15: { id: 'T15', x: 204, y: 561, neighbors: ['AISLE_LOW_2'] },
  T16: { id: 'T16', x: 204, y: 607, neighbors: ['AISLE_LOW_3'] },
  T17: { id: 'T17', x: 204, y: 653, neighbors: ['AISLE_LOW_4'] },
  T18: { id: 'T18', x: 204, y: 699, neighbors: ['AISLE_LOW_5'] },

  // Expedite & Pass-Throughs
  EXPEDITE_PICKUP: { id: 'EXPEDITE_PICKUP', x: 288, y: 236, neighbors: ['AISLE_UP_1', 'UP_ARCH'] },
  UP_ARCH: { id: 'UP_ARCH', x: 325, y: 256, neighbors: ['EXPEDITE_PICKUP', 'PROM_SWEET_Q1'] },
  MID_ARCH_IN: { id: 'MID_ARCH_IN', x: 295, y: 515, neighbors: ['AISLE_MID', 'JUICE_RUNNER_PICKUP'] },
  JUICE_RUNNER_PICKUP: { id: 'JUICE_RUNNER_PICKUP', x: 356, y: 472, neighbors: ['MID_ARCH_IN', 'PROM_SWEET_Q3', 'PROM_JUICE_Q1'] },

  // Right Customer Promenade (x = 356)
  PROM_SWEET_Q1: { id: 'PROM_SWEET_Q1', x: 356, y: 285, neighbors: ['UP_ARCH', 'PROM_SWEET_Q2'] },
  PROM_SWEET_Q2: { id: 'PROM_SWEET_Q2', x: 356, y: 328, neighbors: ['PROM_SWEET_Q1', 'PROM_SWEET_Q3'] },
  PROM_SWEET_Q3: { id: 'PROM_SWEET_Q3', x: 356, y: 375, neighbors: ['PROM_SWEET_Q2', 'JUICE_RUNNER_PICKUP'] },

  PROM_JUICE_Q1: { id: 'PROM_JUICE_Q1', x: 356, y: 512, neighbors: ['JUICE_RUNNER_PICKUP', 'PROM_JUICE_Q2'] },
  PROM_JUICE_Q2: { id: 'PROM_JUICE_Q2', x: 356, y: 556, neighbors: ['PROM_JUICE_Q1', 'PROM_JUICE_Q3'] },
  PROM_JUICE_Q3: { id: 'PROM_JUICE_Q3', x: 356, y: 615, neighbors: ['PROM_JUICE_Q2', 'PROM_POS_Q1'] },

  PROM_POS_Q1: { id: 'PROM_POS_Q1', x: 356, y: 705, neighbors: ['PROM_JUICE_Q3', 'PROM_POS_Q2'] },
  PROM_POS_Q2: { id: 'PROM_POS_Q2', x: 356, y: 748, neighbors: ['PROM_POS_Q1', 'PROM_POS_EXIT'] },
  PROM_POS_EXIT: { id: 'PROM_POS_EXIT', x: 356, y: 790, neighbors: ['PROM_POS_Q2', 'FOYER_MID'] },

  // Kitchen & Sweet Service Corridor (internal staff graph)
  K_GRIDDLE: { id: 'K_GRIDDLE', x: 115, y: 152, neighbors: ['K_EXPEDITE'] },
  K_EXPEDITE: { id: 'K_EXPEDITE', x: 288, y: 162, neighbors: ['K_GRIDDLE', 'K_MEALS'] },
  K_MEALS: { id: 'K_MEALS', x: 318, y: 152, neighbors: ['K_EXPEDITE', 'K_SWEET_BAY'] },
  K_SWEET_BAY: { id: 'K_SWEET_BAY', x: 508, y: 155, neighbors: ['K_MEALS', 'K_DOOR'] },
  K_DOOR: { id: 'K_DOOR', x: 552, y: 205, neighbors: ['K_SWEET_BAY', 'SWEET_BACK'] },
  SWEET_BACK: { id: 'SWEET_BACK', x: 542, y: 262, neighbors: ['K_DOOR', 'SWEET_COUNTER_HOME'] },
  SWEET_COUNTER_HOME: { id: 'SWEET_COUNTER_HOME', x: 472, y: 315, neighbors: ['SWEET_BACK'] },
};

/**
 * Finds the nearest navigation graph node to arbitrary (x, y) coordinates.
 */
export function findNearestNodeId(x: number, y: number, allowedIds?: string[]): string {
  const candidates = allowedIds
    ? allowedIds.map((id) => WAYPOINT_NODES[id]).filter(Boolean)
    : Object.values(WAYPOINT_NODES);
  let bestId = 'FOYER_WEST';
  let bestDist = Infinity;
  for (const node of candidates) {
    const dx = node.x - x;
    const dy = node.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestDist) {
      bestDist = d;
      bestId = node.id;
    }
  }
  return bestId;
}

/**
 * A* shortest path over the architectural waypoint graph.
 */
export function findPathAStar(
  fromX: number,
  fromY: number,
  toNodeId: string,
  allowedStartPool?: string[]
): Array<{ x: number; y: number }> {
  const startId = findNearestNodeId(fromX, fromY, allowedStartPool);
  const goal = WAYPOINT_NODES[toNodeId];
  if (!goal) return [];
  if (startId === toNodeId) return [{ x: goal.x, y: goal.y }];

  const openSet = new Set<string>([startId]);
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>([[startId, 0]]);
  const fScore = new Map<string, number>([
    [startId, Math.hypot(goal.x - WAYPOINT_NODES[startId].x, goal.y - WAYPOINT_NODES[startId].y)],
  ]);

  while (openSet.size > 0) {
    let current = '';
    let lowestF = Infinity;
    for (const id of openSet) {
      const f = fScore.get(id) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        current = id;
      }
    }

    if (current === toNodeId) {
      const pathIds: string[] = [current];
      while (cameFrom.has(current)) {
        current = cameFrom.get(current)!;
        pathIds.unshift(current);
      }
      return pathIds.map((id) => ({ x: WAYPOINT_NODES[id].x, y: WAYPOINT_NODES[id].y }));
    }

    openSet.delete(current);
    const currNode = WAYPOINT_NODES[current];
    if (!currNode) continue;

    for (const neighborId of currNode.neighbors) {
      const neighbor = WAYPOINT_NODES[neighborId];
      if (!neighbor) continue;
      const tentativeG =
        (gScore.get(current) ?? Infinity) + Math.hypot(neighbor.x - currNode.x, neighbor.y - currNode.y);
      if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
        cameFrom.set(neighborId, current);
        gScore.set(neighborId, tentativeG);
        fScore.set(neighborId, tentativeG + Math.hypot(goal.x - neighbor.x, goal.y - neighbor.y));
        openSet.add(neighborId);
      }
    }
  }

  return [{ x: goal.x, y: goal.y }];
}

export function createInitialTables(): DiningTableUnit[] {
  const defs: Array<{
    id: string;
    label: string;
    clusterId: string;
    slotIndex: number;
    zone: 'UPPER' | 'LOWER';
    side: 'LEFT_WALL' | 'AISLE';
    x: number;
    y: number;
  }> = [
    // Bank A: Upper Left Wall (4 modular 2-seaters)
    { id: 'T1', label: 'T1', clusterId: 'BANK_A', slotIndex: 0, zone: 'UPPER', side: 'LEFT_WALL', x: 35, y: 252 },
    { id: 'T2', label: 'T2', clusterId: 'BANK_A', slotIndex: 1, zone: 'UPPER', side: 'LEFT_WALL', x: 35, y: 298 },
    { id: 'T3', label: 'T3', clusterId: 'BANK_A', slotIndex: 2, zone: 'UPPER', side: 'LEFT_WALL', x: 35, y: 344 },
    { id: 'T4', label: 'T4', clusterId: 'BANK_A', slotIndex: 3, zone: 'UPPER', side: 'LEFT_WALL', x: 35, y: 390 },

    // Bank B: Lower Left Wall (5 modular 2-seaters)
    { id: 'T5', label: 'T5', clusterId: 'BANK_B', slotIndex: 0, zone: 'LOWER', side: 'LEFT_WALL', x: 35, y: 496 },
    { id: 'T6', label: 'T6', clusterId: 'BANK_B', slotIndex: 1, zone: 'LOWER', side: 'LEFT_WALL', x: 35, y: 542 },
    { id: 'T7', label: 'T7', clusterId: 'BANK_B', slotIndex: 2, zone: 'LOWER', side: 'LEFT_WALL', x: 35, y: 588 },
    { id: 'T8', label: 'T8', clusterId: 'BANK_B', slotIndex: 3, zone: 'LOWER', side: 'LEFT_WALL', x: 35, y: 634 },
    { id: 'T9', label: 'T9', clusterId: 'BANK_B', slotIndex: 4, zone: 'LOWER', side: 'LEFT_WALL', x: 35, y: 680 },

    // Bank C: Upper Aisle (4 modular 2-seaters)
    { id: 'T10', label: 'T10', clusterId: 'BANK_C', slotIndex: 0, zone: 'UPPER', side: 'AISLE', x: 222, y: 252 },
    { id: 'T11', label: 'T11', clusterId: 'BANK_C', slotIndex: 1, zone: 'UPPER', side: 'AISLE', x: 222, y: 298 },
    { id: 'T12', label: 'T12', clusterId: 'BANK_C', slotIndex: 2, zone: 'UPPER', side: 'AISLE', x: 222, y: 344 },
    { id: 'T13', label: 'T13', clusterId: 'BANK_C', slotIndex: 3, zone: 'UPPER', side: 'AISLE', x: 222, y: 390 },

    // Bank D: Lower Aisle (5 modular 2-seaters closest to Entrance — quick solo/duo priority)
    { id: 'T14', label: 'T14', clusterId: 'BANK_D', slotIndex: 0, zone: 'LOWER', side: 'AISLE', x: 222, y: 496 },
    { id: 'T15', label: 'T15', clusterId: 'BANK_D', slotIndex: 1, zone: 'LOWER', side: 'AISLE', x: 222, y: 542 },
    { id: 'T16', label: 'T16', clusterId: 'BANK_D', slotIndex: 2, zone: 'LOWER', side: 'AISLE', x: 222, y: 588 },
    { id: 'T17', label: 'T17', clusterId: 'BANK_D', slotIndex: 3, zone: 'LOWER', side: 'AISLE', x: 222, y: 634 },
    { id: 'T18', label: 'T18', clusterId: 'BANK_D', slotIndex: 4, zone: 'LOWER', side: 'AISLE', x: 222, y: 680 },
  ];

  return defs.map((d) => ({
    id: d.id,
    label: d.label,
    clusterId: d.clusterId,
    slotIndex: d.slotIndex,
    zone: d.zone,
    side: d.side,
    baseX: d.x,
    baseY: d.y,
    x: d.x,
    y: d.y,
    width: TABLE_UNIT_WIDTH,
    height: TABLE_UNIT_HEIGHT,
    seats: 2,
    state: 'FREE',
    mergedIntoId: null,
    mergedUnitIds: [d.id],
    customerGroupId: null,
    partySize: 0,
    orderId: null,
    waitStartedAtSim: null,
    slaTargetSec: 360, // 6.0 min SLA target
    eatRemainingSec: 0,
    cleanProgressSec: 0,
  }));
}

export function createEmptyHeatmap(): number[][] {
  return Array.from({ length: HEATMAP_ROWS }, () => Array.from({ length: HEATMAP_COLS }, () => 0));
}
