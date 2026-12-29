import {
  BlockId,
  DIRECTION_OPTIONS,
  DuplicationPlan,
  DuplicatorConfig,
  HARD_MAX_BLOCKS,
  PlannedPlacement,
  VoxelCoord,
  isInsideWorld,
  voxelKey,
} from '../types/duplicator';

type Vec3 = [number, number, number];

const CARDINAL_DIRS: Vec3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 0, 1],
  [0, 0, -1],
  [0, 1, 0],
  [0, -1, 0],
];

function resolvePrimaryDirection(
  config: DuplicatorConfig,
  faceNormal: Vec3,
  cameraDir?: Vec3,
): Vec3 {
  if (config.direction !== 'auto') {
    const found = DIRECTION_OPTIONS.find((d) => d.id === config.direction);
    if (found?.vector) return found.vector;
  }

  // On top face, prefer player horizontal look direction for intuitive line/wall/platform extension
  if (faceNormal[1] !== 0 && cameraDir) {
    if (Math.abs(cameraDir[0]) >= Math.abs(cameraDir[2])) {
      return [cameraDir[0] >= 0 ? 1 : -1, 0, 0];
    }
    return [0, 0, cameraDir[2] >= 0 ? 1 : -1];
  }

  return faceNormal;
}

function getSideAxis(dir: Vec3): Vec3 {
  // Perpendicular horizontal axis for wall/line spreading
  if (dir[1] !== 0) return [1, 0, 0];
  return [-dir[2], 0, dir[0]];
}

function orderedNeighbors(primary: Vec3): Vec3[] {
  const scored = CARDINAL_DIRS.map((d) => ({
    d,
    score: d[0] * primary[0] + d[1] * primary[1] + d[2] * primary[2],
    // Slightly prefer horizontal expansion over digging down when tied
    tie: d[1] > 0 ? 0.15 : d[1] < 0 ? -0.35 : 0.25,
  }));
  scored.sort((a, b) => b.score + b.tie - (a.score + a.tie));
  return scored.map((s) => s.d);
}

export interface PlanOptions {
  /** Block world coordinate clicked/hit */
  anchor: VoxelCoord;
  /** Surface normal of clicked face */
  faceNormal: Vec3;
  /** Occupied voxel map */
  occupied: Map<string, BlockId>;
  /** Effective block type to duplicate */
  blockId: BlockId;
  /** Current duplicator configuration */
  config: DuplicatorConfig;
  /** Optional unit horizontal camera forward vector */
  cameraDir?: Vec3;
  /** Whether the anchor itself must be placed first (Place mode) */
  includeAnchor?: boolean;
}

/**
 * Pure, deterministic voxel placement planner.
 * Strictly enforces:
 * - Hard cap of 1,000 blocks per operation (never exceeded)
 * - Zero overlap with occupied/solid voxels or world boundaries
 * - Automatic multi-direction overflow when a primary direction is blocked
 */
export function planDuplication(opts: PlanOptions): DuplicationPlan {
  const { anchor, faceNormal, occupied, blockId, config, cameraDir, includeAnchor } = opts;

  const effectiveMax = Math.max(1, Math.min(HARD_MAX_BLOCKS, Math.floor(config.maxLimit)));
  const requested = Math.max(1, Math.floor(config.count));
  const cappedCount = Math.min(requested, effectiveMax, HARD_MAX_BLOCKS);
  const hitLimit = requested > HARD_MAX_BLOCKS || requested > effectiveMax;

  const primaryDir = resolvePrimaryDirection(config, faceNormal, cameraDir);
  const sideAxis = getSideAxis(primaryDir);
  const neighborOrder = orderedNeighbors(primaryDir);

  const placements: PlannedPlacement[] = [];
  const planned = new Set<string>();
  let reroutedCount = 0;

  const canPlace = (x: number, y: number, z: number): boolean => {
    if (!isInsideWorld(x, y, z)) return false;
    const key = voxelKey(x, y, z);
    return !occupied.has(key) && !planned.has(key);
  };

  const pushIfValid = (x: number, y: number, z: number, rerouted: boolean): boolean => {
    if (placements.length >= cappedCount) return false;
    if (!canPlace(x, y, z)) return false;
    planned.add(voxelKey(x, y, z));
    placements.push({ x, y, z, rerouted });
    if (rerouted) reroutedCount++;
    return true;
  };

  // Start point: in Place mode start at the new block spot; in Hit/Duplicate mode start adjacent along normal/primary
  let origin: VoxelCoord = includeAnchor
    ? { ...anchor }
    : {
        x: anchor.x + (config.direction === 'auto' ? faceNormal[0] : primaryDir[0]),
        y: anchor.y + (config.direction === 'auto' ? faceNormal[1] : primaryDir[1]),
        z: anchor.z + (config.direction === 'auto' ? faceNormal[2] : primaryDir[2]),
      };

  // If the immediate starting spot is blocked, find the nearest open adjacent face around the anchor
  let startWasRerouted = false;
  if (!canPlace(origin.x, origin.y, origin.z)) {
    const fallbackDirs = config.autoOverflow ? neighborOrder : [];
    let found = false;
    for (const d of fallbackDirs) {
      const nx = anchor.x + d[0];
      const ny = anchor.y + d[1];
      const nz = anchor.z + d[2];
      if (canPlace(nx, ny, nz)) {
        origin = { x: nx, y: ny, z: nz };
        startWasRerouted = true;
        found = true;
        break;
      }
    }
    if (!found && !includeAnchor) {
      return {
        blockId,
        requested,
        cappedCount,
        placements: [],
        reroutedCount: 0,
        blockedOut: true,
        hitLimit,
      };
    }
  }

  // Pattern generators
  switch (config.pattern) {
    case 'line': {
      // Try straight along primaryDir until blocked or target reached
      for (let i = 0; i < cappedCount; i++) {
        const x = origin.x + primaryDir[0] * i;
        const y = origin.y + primaryDir[1] * i;
        const z = origin.z + primaryDir[2] * i;
        if (!pushIfValid(x, y, z, startWasRerouted)) {
          break;
        }
      }
      break;
    }

    case 'wall': {
      // Upright wall spanning sideAxis and +Y
      const width = Math.max(3, Math.ceil(Math.sqrt(cappedCount * 1.6)));
      const height = Math.ceil(cappedCount / width) + 2;
      const half = Math.floor(width / 2);
      for (let h = 0; h < height && placements.length < cappedCount; h++) {
        for (let w = 0; w < width && placements.length < cappedCount; w++) {
          const offset = w === 0 ? 0 : w % 2 === 1 ? Math.ceil(w / 2) : -Math.ceil(w / 2);
          if (Math.abs(offset) > half + 1) continue;
          const x = origin.x + sideAxis[0] * offset;
          const y = origin.y + h;
          const z = origin.z + sideAxis[2] * offset;
          pushIfValid(x, y, z, startWasRerouted);
        }
      }
      break;
    }

    case 'platform': {
      // Flat horizontal slab expanding via 2D BFS on origin.y
      const queue: VoxelCoord[] = [];
      const visited = new Set<string>();
      const dirs2D: Vec3[] = [
        [primaryDir[0] || 1, 0, primaryDir[2] || 0],
        [-primaryDir[0] || -1, 0, -primaryDir[2] || 0],
        [sideAxis[0], 0, sideAxis[2]],
        [-sideAxis[0], 0, -sideAxis[2]],
      ];
      // Ensure unique clean 4-way cardinal XZ dirs
      const horizDirs: Vec3[] = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 0, 1],
        [0, 0, -1],
      ];
      const useDirs = dirs2D.every((v) => Math.abs(v[0]) + Math.abs(v[2]) === 1) ? dirs2D : horizDirs;
      const startKey = voxelKey(origin.x, origin.y, origin.z);
      visited.add(startKey);
      if (pushIfValid(origin.x, origin.y, origin.z, startWasRerouted)) {
        queue.push(origin);
      }
      let head = 0;
      while (head < queue.length && placements.length < cappedCount) {
        const cur = queue[head++];
        for (const d of useDirs) {
          if (placements.length >= cappedCount) break;
          const nx = cur.x + d[0];
          const ny = cur.y;
          const nz = cur.z + d[2];
          const k = voxelKey(nx, ny, nz);
          if (visited.has(k)) continue;
          visited.add(k);
          if (pushIfValid(nx, ny, nz, startWasRerouted)) {
            queue.push({ x: nx, y: ny, z: nz });
          }
        }
      }
      break;
    }

    case 'cube': {
      // Packed 3D cube centered slightly outward from origin
      const side = Math.ceil(Math.cbrt(cappedCount));
      for (let y = 0; y < side + 1 && placements.length < cappedCount; y++) {
        for (let a = 0; a < side && placements.length < cappedCount; a++) {
          for (let b = 0; b < side && placements.length < cappedCount; b++) {
            const x = origin.x + (primaryDir[0] >= 0 ? a : -a) + (primaryDir[0] === 0 ? Math.floor(b - side / 2) : 0);
            const z = origin.z + (primaryDir[2] >= 0 ? b : -b) + (primaryDir[2] === 0 ? Math.floor(a - side / 2) : 0);
            const yy = origin.y + y;
            pushIfValid(x, yy, z, startWasRerouted);
          }
        }
      }
      break;
    }

    case 'spiral': {
      // Square outward spiral on the horizontal plane
      let x = origin.x;
      let y = origin.y;
      let z = origin.z;
      const stepDirs: Vec3[] = [
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
        [0, 0, -1],
      ];
      let dirIdx = 0;
      let segLen = 1;
      let maxSteps = Math.max(200, cappedCount * 6);
      pushIfValid(x, y, z, startWasRerouted);
      while (placements.length < cappedCount && maxSteps > 0) {
        for (let rep = 0; rep < 2 && placements.length < cappedCount && maxSteps > 0; rep++) {
          const d = stepDirs[dirIdx % 4];
          for (let s = 0; s < segLen && placements.length < cappedCount && maxSteps > 0; s++) {
            x += d[0];
            z += d[2];
            maxSteps--;
            pushIfValid(x, y, z, startWasRerouted);
          }
          dirIdx++;
        }
        segLen++;
        if (segLen > 40) break;
      }
      break;
    }

    case 'ring': {
      // Hollow square ring(s), stepping up in layers if count exceeds a single perimeter
      const perimTarget = Math.min(cappedCount, Math.max(16, Math.min(64, cappedCount)));
      const radius = Math.max(2, Math.round(perimTarget / 8));
      let layer = 0;
      while (placements.length < cappedCount && layer < 16) {
        const y = origin.y + layer;
        for (let dx = -radius; dx <= radius && placements.length < cappedCount; dx++) {
          pushIfValid(origin.x + dx, y, origin.z - radius, startWasRerouted);
        }
        for (let dz = -radius + 1; dz <= radius && placements.length < cappedCount; dz++) {
          pushIfValid(origin.x + radius, y, origin.z + dz, startWasRerouted);
        }
        for (let dx = radius - 1; dx >= -radius && placements.length < cappedCount; dx--) {
          pushIfValid(origin.x + dx, y, origin.z + radius, startWasRerouted);
        }
        for (let dz = radius - 1; dz >= -radius + 1 && placements.length < cappedCount; dz--) {
          pushIfValid(origin.x - radius, y, origin.z + dz, startWasRerouted);
        }
        layer++;
      }
      break;
    }

    case 'dome': {
      // Rounded dome shell + interior sorted outward by radius
      const approxR = Math.max(1, Math.ceil(Math.cbrt((cappedCount * 3) / (2 * Math.PI))));
      const candidates: Array<{ x: number; y: number; z: number; dist: number }> = [];
      for (let dy = 0; dy <= approxR + 1; dy++) {
        for (let dx = -approxR - 1; dx <= approxR + 1; dx++) {
          for (let dz = -approxR - 1; dz <= approxR + 1; dz++) {
            const dist = Math.sqrt(dx * dx + dy * dy * 1.15 + dz * dz);
            if (dist <= approxR + 1.2) {
              candidates.push({ x: origin.x + dx, y: origin.y + dy, z: origin.z + dz, dist });
            }
          }
        }
      }
      candidates.sort((a, b) => a.dist - b.dist || a.y - b.y);
      for (const c of candidates) {
        if (placements.length >= cappedCount) break;
        pushIfValid(c.x, c.y, c.z, startWasRerouted);
      }
      break;
    }

    case 'flood':
    default: {
      // Smart 3D BFS outward biased toward primaryDir, naturally wrapping around obstacles
      const queue: VoxelCoord[] = [];
      const visited = new Set<string>();
      visited.add(voxelKey(origin.x, origin.y, origin.z));
      if (pushIfValid(origin.x, origin.y, origin.z, startWasRerouted)) {
        queue.push(origin);
      }
      let head = 0;
      while (head < queue.length && placements.length < cappedCount) {
        const cur = queue[head++];
        for (const d of neighborOrder) {
          if (placements.length >= cappedCount) break;
          const nx = cur.x + d[0];
          const ny = cur.y + d[1];
          const nz = cur.z + d[2];
          const k = voxelKey(nx, ny, nz);
          if (visited.has(k)) continue;
          visited.add(k);
          if (pushIfValid(nx, ny, nz, startWasRerouted)) {
            queue.push({ x: nx, y: ny, z: nz });
          }
        }
      }
      break;
    }
  }

  // Automatic multi-direction overflow: if primary pattern got blocked short of cappedCount,
  // spill smoothly from the placed frontier (and origin) into other available open directions!
  if (config.autoOverflow && placements.length < cappedCount) {
    const queue: VoxelCoord[] = placements.length > 0 ? placements.map((p) => ({ x: p.x, y: p.y, z: p.z })) : [origin];
    const visited = new Set<string>();
    for (const q of queue) visited.add(voxelKey(q.x, q.y, q.z));
    // Prioritize non-primary directions first so overflow clearly bends around the obstacle
    const spillOrder = orderedNeighbors([sideAxis[0], 0.35, sideAxis[2]]);
    let head = 0;
    const maxVisits = 6000;
    let visits = 0;

    while (head < queue.length && placements.length < cappedCount && visits < maxVisits) {
      const cur = queue[head++];
      for (const d of spillOrder) {
        if (placements.length >= cappedCount) break;
        const nx = cur.x + d[0];
        const ny = cur.y + d[1];
        const nz = cur.z + d[2];
        const k = voxelKey(nx, ny, nz);
        if (visited.has(k)) continue;
        visited.add(k);
        visits++;
        if (pushIfValid(nx, ny, nz, true)) {
          queue.push({ x: nx, y: ny, z: nz });
        }
      }
    }
  }

  return {
    blockId,
    requested,
    cappedCount,
    placements,
    reroutedCount,
    blockedOut: placements.length === 0,
    hitLimit,
  };
}
