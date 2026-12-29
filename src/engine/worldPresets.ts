import {
  BlockId,
  CityEraId,
  CityStyleId,
  CountryDesignConfig,
  DEFAULT_COUNTRY_DESIGNS,
  HiddenStructureInfo,
  KingdomId,
  VillagerJobId,
  WorldPresetId,
  WorldRegionLandmark,
  getEraForYear,
  voxelKey,
} from '../types/duplicator';

export interface VillageHouseAnchor {
  x: number;
  z: number;
}

export interface WorkplaceAnchor {
  job: VillagerJobId;
  standX: number;
  standZ: number;
  focusX: number;
  focusZ: number;
  areaMinX?: number;
  areaMaxX?: number;
  areaMinZ?: number;
  areaMaxZ?: number;
}

export interface CastleAnchor {
  x: number;
  z: number;
  throneX: number;
  throneZ: number;
}

export interface KingdomTerritory {
  id: KingdomId;
  centerX: number;
  centerZ: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  borderX: number;
  houseAnchors: VillageHouseAnchor[];
  bannerSpots: Array<{ x: number; z: number }>;
  castleAnchor?: CastleAnchor;
}

export interface GeneratedWorld {
  voxels: Map<string, BlockId>;
  houseAnchors: VillageHouseAnchor[];
  kingdoms: Record<KingdomId, KingdomTerritory>;
  borderLineX: number;
  workplaces: Record<VillagerJobId, WorkplaceAnchor>;
  halfSize: number;
  castleAnchor: CastleAnchor;
  landmarks: WorldRegionLandmark[];
  hiddenStructures: HiddenStructureInfo[];
}

function setBlock(map: Map<string, BlockId>, x: number, y: number, z: number, id: BlockId): void {
  map.set(voxelKey(x, y, z), id);
}

function buildOakTree(map: Map<string, BlockId>, x: number, baseY: number, z: number, height = 4): void {
  for (let dy = 0; dy < height; dy++) {
    setBlock(map, x, baseY + dy, z, 'oak_log');
  }
  const topY = baseY + height;
  for (let dy = -2; dy <= 1; dy++) {
    const r = dy >= 0 ? 1 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === 1 || (dx + dz) % 2 === 0)) continue;
        const k = voxelKey(x + dx, topY + dy, z + dz);
        if (!map.has(k)) {
          setBlock(map, x + dx, topY + dy, z + dz, 'oak_leaves');
        }
      }
    }
  }
}

function buildBaseGround(map: Map<string, BlockId>, halfSize: number, block: BlockId = 'grass'): void {
  for (let x = -halfSize; x <= halfSize; x++) {
    for (let z = -halfSize; z <= halfSize; z++) {
      setBlock(map, x, 0, z, block);
    }
  }
}

/** Cozy Minecraft Village Cottage with cobblestone base, oak/stone walls, glass windows, gable roof, and glowstone porch */
function buildHouse(
  map: Map<string, BlockId>,
  cx: number,
  cz: number,
  roofBlock: BlockId = 'oak_planks',
  wallBlock: BlockId = 'oak_planks',
  stoneBase: BlockId = 'cobblestone',
  cornerLog: BlockId = 'oak_log',
): VillageHouseAnchor {
  const hw = 2;
  const hd = 2;
  for (let x = cx - hw; x <= cx + hw; x++) {
    for (let z = cz - hd; z <= cz + hd; z++) {
      setBlock(map, x, 0, z, stoneBase);
    }
  }
  for (let y = 1; y <= 3; y++) {
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = cz - hd; z <= cz + hd; z++) {
        const onXEdge = x === cx - hw || x === cx + hw;
        const onZEdge = z === cz - hd || z === cz + hd;
        if (!onXEdge && !onZEdge) continue;
        if (z === cz + hd && x === cx && y <= 2) continue;
        if (y === 2 && ((onXEdge && z === cz) || (z === cz - hd && x === cx))) {
          setBlock(map, x, y, z, 'glass');
          continue;
        }
        if (onXEdge && onZEdge) {
          setBlock(map, x, y, z, cornerLog);
        } else if (y === 1) {
          setBlock(map, x, y, z, stoneBase);
        } else {
          setBlock(map, x, y, z, wallBlock);
        }
      }
    }
  }
  for (let z = cz - hd - 1; z <= cz + hd + 1; z++) {
    for (let dx = -hw - 1; dx <= hw + 1; dx++) {
      const layer = 4 + Math.max(0, 2 - Math.abs(dx));
      if (Math.abs(dx) === hw + 1) {
        setBlock(map, cx + dx, 4, z, roofBlock);
      } else {
        setBlock(map, cx + dx, layer, z, roofBlock);
      }
    }
  }
  setBlock(map, cx + 1, 3, cz + hd + 1, 'glowstone');
  return { x: cx, z: cz + hd + 2 };
}

/** Tall Kingdom Watchtower / Keep Hall giving each city an unmistakable skyline silhouette */
function buildWatchTower(
  map: Map<string, BlockId>,
  cx: number,
  cz: number,
  wallBlock: BlockId,
  trimBlock: BlockId,
  accentBlock: BlockId,
): VillageHouseAnchor {
  const hw = 2;
  for (let x = cx - hw; x <= cx + hw; x++) {
    for (let z = cz - hw; z <= cz + hw; z++) {
      setBlock(map, x, 0, z, trimBlock);
    }
  }
  for (let y = 1; y <= 7; y++) {
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = cz - hw; z <= cz + hw; z++) {
        const onX = x === cx - hw || x === cx + hw;
        const onZ = z === cz - hw || z === cz + hw;
        if (!onX && !onZ) continue;
        // Doorway on south side
        if (z === cz + hw && x === cx && y <= 2) continue;
        // Narrow watch windows
        if ((y === 4 || y === 6) && ((onX && z === cz) || (onZ && x === cx))) {
          setBlock(map, x, y, z, 'glass');
          continue;
        }
        const isCorner = onX && onZ;
        setBlock(map, x, y, z, isCorner ? trimBlock : y === 7 ? accentBlock : wallBlock);
      }
    }
  }
  // Battlements rim
  for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
    for (let z = cz - hw - 1; z <= cz + hw + 1; z++) {
      const onOuter = Math.abs(x - cx) === hw + 1 || Math.abs(z - cz) === hw + 1;
      setBlock(map, x, 8, z, onOuter ? trimBlock : wallBlock);
      if (onOuter && (x + z) % 2 === 0) {
        setBlock(map, x, 9, z, accentBlock);
      }
    }
  }
  setBlock(map, cx, 9, cz, 'glowstone');
  setBlock(map, cx, 10, cz, accentBlock);
  return { x: cx, z: cz + hw + 2 };
}

/** Village Well with cobblestone/stone-brick rim and real Water blocks inside */
function buildWell(
  map: Map<string, BlockId>,
  cx: number,
  cz: number,
  rimBlock: BlockId = 'cobblestone',
  roofBlock: BlockId = 'stone_bricks',
  postBlock: BlockId = 'oak_log',
): void {
  for (let x = cx - 1; x <= cx + 1; x++) {
    for (let z = cz - 1; z <= cz + 1; z++) {
      const isCenter = x === cx && z === cz;
      setBlock(map, x, 0, z, isCenter ? roofBlock : rimBlock);
      setBlock(map, x, 1, z, isCenter ? 'water' : rimBlock);
    }
  }
  for (let y = 2; y <= 3; y++) {
    setBlock(map, cx - 1, y, cz - 1, postBlock);
    setBlock(map, cx + 1, y, cz - 1, postBlock);
    setBlock(map, cx - 1, y, cz + 1, postBlock);
    setBlock(map, cx + 1, y, cz + 1, postBlock);
  }
  for (let x = cx - 1; x <= cx + 1; x++) {
    for (let z = cz - 1; z <= cz + 1; z++) {
      setBlock(map, x, 4, z, roofBlock);
    }
  }
}

/** Blacksmith Forge with stone bricks, chimney, and real glowing Lava hearth */
function buildForge(
  map: Map<string, BlockId>,
  cx: number,
  cz: number,
  floorBlock: BlockId = 'andesite',
  wallBlock: BlockId = 'stone_bricks',
  cornerBlock: BlockId = 'deepslate',
): VillageHouseAnchor {
  for (let x = cx - 2; x <= cx + 2; x++) {
    for (let z = cz - 2; z <= cz + 2; z++) {
      setBlock(map, x, 0, z, floorBlock);
    }
  }
  for (let y = 1; y <= 3; y++) {
    setBlock(map, cx - 2, y, cz - 2, cornerBlock);
    setBlock(map, cx + 2, y, cz - 2, cornerBlock);
    setBlock(map, cx - 1, y, cz - 2, wallBlock);
    setBlock(map, cx, y, cz - 2, wallBlock);
    setBlock(map, cx + 1, y, cz - 2, wallBlock);
    setBlock(map, cx - 2, y, cz + 2, 'oak_log');
    setBlock(map, cx + 2, y, cz + 2, 'oak_log');
  }
  for (let x = cx - 2; x <= cx + 2; x++) {
    for (let z = cz - 2; z <= cz + 2; z++) {
      setBlock(map, x, 4, z, wallBlock);
    }
  }
  setBlock(map, cx + 1, 5, cz - 1, 'cobblestone');
  setBlock(map, cx + 1, 6, cz - 1, 'cobblestone');
  setBlock(map, cx + 1, 1, cz - 1, 'lava');
  setBlock(map, cx, 1, cz - 1, wallBlock);
  setBlock(map, cx - 1, 1, cz - 1, 'granite');
  setBlock(map, cx, 2, cz, 'glowstone');
  return { x: cx, z: cz + 3 };
}

/** Grand Royal Castle with curtain walls, 4 tall beacon turrets, arched gatehouse, open courtyard, gold & diamond throne room, royal carpet, chandeliers, and soaring central spire */
function buildRoyalCastle(
  map: Map<string, BlockId>,
  cx: number,
  cz: number,
  wallBlock: BlockId,
  trimBlock: BlockId,
  accentBlock: BlockId,
  carpetBlock: BlockId,
): CastleAnchor {
  const outer = 6; // 13x13 fortified footprint
  const keepR = 3; // 7x7 interior throne keep along north wall

  // Clear interior ground & lay regal stone floor
  for (let x = cx - outer; x <= cx + outer; x++) {
    for (let z = cz - outer; z <= cz + outer; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const onOuter = dx === outer || dz === outer;
      if (onOuter) {
        setBlock(map, x, 0, z, trimBlock);
      } else if (Math.abs(x - cx) <= 1 && z >= cz - 2 && z <= cz + outer) {
        // Royal red/gold or sapphire carpet runner from gate to throne
        setBlock(map, x, 0, z, x === cx ? accentBlock : carpetBlock);
      } else {
        setBlock(map, x, 0, z, (x + z) % 2 === 0 ? 'stone_bricks' : 'diorite');
      }
      // Clear previous vegetation/blocks above floor
      for (let y = 1; y <= 16; y++) {
        map.delete(voxelKey(x, y, z));
      }
    }
  }

  // Outer curtain walls (height 5) with crenellations (height 6)
  for (let i = -outer; i <= outer; i++) {
    const isGate = Math.abs(i) <= 1;
    for (let y = 1; y <= 5; y++) {
      // North wall
      setBlock(map, cx + i, y, cz - outer, wallBlock);
      // West & East walls
      setBlock(map, cx - outer, y, cz + i, wallBlock);
      setBlock(map, cx + outer, y, cz + i, wallBlock);
      // South wall with grand arched gatehouse
      if (!isGate || y >= 4) {
        setBlock(map, cx + i, y, cz + outer, isGate ? trimBlock : wallBlock);
      }
    }
    // Arrow slit / royal glass windows on side walls
    if (i === -3 || i === 0 || i === 3) {
      setBlock(map, cx - outer, 3, cz + i, 'glass');
      setBlock(map, cx + outer, 3, cz + i, 'glass');
    }
    // Battlements
    if (i % 2 === 0) {
      setBlock(map, cx + i, 6, cz - outer, trimBlock);
      setBlock(map, cx + i, 6, cz + outer, trimBlock);
      setBlock(map, cx - outer, 6, cz + i, trimBlock);
      setBlock(map, cx + outer, 6, cz + i, trimBlock);
    }
  }

  // Grand south gatehouse flanking pillars & gold crest arch
  for (let y = 1; y <= 7; y++) {
    setBlock(map, cx - 2, y, cz + outer, trimBlock);
    setBlock(map, cx + 2, y, cz + outer, trimBlock);
  }
  setBlock(map, cx - 1, 6, cz + outer, 'gold_block');
  setBlock(map, cx, 6, cz + outer, 'diamond_block');
  setBlock(map, cx + 1, 6, cz + outer, 'gold_block');
  setBlock(map, cx, 7, cz + outer, 'glowstone');
  setBlock(map, cx - 2, 8, cz + outer, accentBlock);
  setBlock(map, cx + 2, 8, cz + outer, accentBlock);

  // 4 tall corner turrets (height 10 with battlements & beacon)
  const corners: Array<[number, number]> = [
    [cx - outer, cz - outer],
    [cx + outer, cz - outer],
    [cx - outer, cz + outer],
    [cx + outer, cz + outer],
  ];
  for (const [tx, tz] of corners) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const isEdge = Math.abs(dx) === 1 || Math.abs(dz) === 1;
        for (let y = 1; y <= 9; y++) {
          if (dx === 0 && dz === 0 && y < 9) continue;
          if (isEdge || y === 9) {
            setBlock(map, tx + dx, y, tz + dz, y === 9 ? trimBlock : dx === 0 || dz === 0 ? wallBlock : trimBlock);
          }
        }
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) {
          setBlock(map, tx + dx, 10, tz + dz, accentBlock);
        }
      }
    }
    setBlock(map, tx, 10, tz, 'glowstone');
    setBlock(map, tx, 11, tz, 'gold_block');
    setBlock(map, tx, 12, tz, accentBlock);
  }

  // Grand North Keep & Throne Room
  const keepZ = cz - 2;
  for (let x = cx - keepR; x <= cx + keepR; x++) {
    for (let z = keepZ - 3; z <= keepZ + 1; z++) {
      const onX = Math.abs(x - cx) === keepR;
      const onZ = z === keepZ - 3 || z === keepZ + 1;
      for (let y = 1; y <= 8; y++) {
        if (onX || onZ) {
          // Tall entrance opening facing south into courtyard
          if (z === keepZ + 1 && Math.abs(x - cx) <= 1 && y <= 4) continue;
          // Stained-glass-style tall windows
          if (y >= 3 && y <= 5 && ((onX && z === keepZ - 1) || (z === keepZ - 3 && Math.abs(x - cx) === 2))) {
            setBlock(map, x, y, z, 'glass');
            continue;
          }
          setBlock(map, x, y, z, onX && onZ ? trimBlock : y === 8 ? accentBlock : wallBlock);
        }
      }
      // Keep ceiling slab
      setBlock(map, x, 9, z, trimBlock);
    }
  }
  // Soaring Central Spire above the Throne Room
  for (let x = cx - 2; x <= cx + 2; x++) {
    for (let z = keepZ - 2; z <= keepZ; z++) {
      setBlock(map, x, 10, z, wallBlock);
    }
  }
  for (let x = cx - 1; x <= cx + 1; x++) {
    for (let z = keepZ - 2; z <= keepZ; z++) {
      setBlock(map, x, 11, z, trimBlock);
    }
  }
  setBlock(map, cx, 12, keepZ - 1, 'gold_block');
  setBlock(map, cx, 13, keepZ - 1, 'diamond_block');
  setBlock(map, cx, 14, keepZ - 1, 'gold_block');
  setBlock(map, cx, 15, keepZ - 1, 'glowstone');
  setBlock(map, cx, 16, keepZ - 1, accentBlock);

  // Opulent Gold & Diamond Throne Dais inside the Keep
  for (let x = cx - 2; x <= cx + 2; x++) {
    setBlock(map, x, 1, keepZ - 2, 'gold_block');
  }
  setBlock(map, cx - 1, 2, keepZ - 2, 'gold_block');
  setBlock(map, cx + 1, 2, keepZ - 2, 'gold_block');
  setBlock(map, cx, 2, keepZ - 2, 'diamond_block');
  setBlock(map, cx, 3, keepZ - 2, 'gold_block');
  setBlock(map, cx, 4, keepZ - 2, 'glowstone');
  // Royal treasury piles flanking the throne
  setBlock(map, cx - 2, 1, keepZ - 1, 'gold_block');
  setBlock(map, cx + 2, 1, keepZ - 1, 'diamond_block');
  setBlock(map, cx - 2, 2, keepZ - 1, 'glowstone');
  setBlock(map, cx + 2, 2, keepZ - 1, 'glowstone');
  // Courtyard chandeliers / royal braziers
  setBlock(map, cx - 3, 1, cz + 2, 'gold_block');
  setBlock(map, cx - 3, 2, cz + 2, 'glowstone');
  setBlock(map, cx + 3, 1, cz + 2, 'gold_block');
  setBlock(map, cx + 3, 2, cz + 2, 'glowstone');

  // Grand stone royal entrance path south from the gate
  for (let z = cz + outer + 1; z <= cz + outer + 5; z++) {
    setBlock(map, cx - 1, 0, z, 'stone_bricks');
    setBlock(map, cx, 0, z, 'gold_block');
    setBlock(map, cx + 1, 0, z, 'stone_bricks');
  }

  return {
    x: cx,
    z: cz,
    throneX: cx,
    throneZ: cz + 1.5, // Inside open courtyard/throne hall entrance where the King is proudly visible!
  };
}

/** Scenic boulder / rocky outcrop for vast open frontier hills */
function buildRockOutcrop(map: Map<string, BlockId>, cx: number, cz: number, block: BlockId, height = 2): void {
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const dist = Math.abs(dx) + Math.abs(dz);
      if (dist > 3) continue;
      const h = Math.max(1, height - Math.floor(dist / 2));
      for (let y = 1; y <= h; y++) {
        setBlock(map, cx + dx, y, cz + dz, block);
      }
    }
  }
}

/** Build stone border marker pillars separating the two independent kingdoms across the neutral valley */
function buildFrontierMarkers(map: Map<string, BlockId>, halfSize: number, gapHalf: number): void {
  const zLimit = Math.min(halfSize - 3, 38);
  for (let z = -zLimit; z <= zLimit; z++) {
    if (Math.abs(z) <= 2) continue;
    setBlock(map, 0, 0, z, z % 2 === 0 ? 'deepslate' : 'cobblestone');
  }
  const pillarZs = [-34, -26, -18, -10, -3, 4, 11, 19, 27, 35].filter((z) => Math.abs(z) <= zLimit);
  for (const pz of pillarZs) {
    setBlock(map, -gapHalf, 1, pz, 'cobblestone');
    setBlock(map, -gapHalf, 2, pz, 'stone_bricks');
    setBlock(map, -gapHalf, 3, pz, 'glowstone');
    setBlock(map, gapHalf, 1, pz, 'deepslate');
    setBlock(map, gapHalf, 2, pz, 'quartz');
    setBlock(map, gapHalf, 3, pz, 'glowstone');
  }
}

function resolveStyle(country: CountryDesignConfig, era: CityEraId): Exclude<CityStyleId, 'auto'> {
  if (country.style !== 'auto') return country.style;
  if (era === 'historic') return 'classic';
  if (era === 'industrial') return 'brick';
  if (era === 'modern') return 'modern_glass';
  return 'futuristic';
}

function resolveBuildingHeight(country: CountryDesignConfig, style: Exclude<CityStyleId, 'auto'>, variant: number): number {
  const baseByStyle: Record<Exclude<CityStyleId, 'auto'>, number> = {
    classic: 4,
    brick: 7,
    modern_glass: 12,
    futuristic: 15,
  };
  const heightOverride: Record<Exclude<CountryDesignConfig['height'], 'auto'>, number> = {
    low: 5,
    medium: 9,
    tall: 14,
    skyscraper: 20,
  };
  const base =
    country.height === 'auto'
      ? baseByStyle[style] + Math.max(0, country.level - 2) * 2
      : heightOverride[country.height] + Math.max(0, country.level - 3);
  const variation = (variant % 3) * 2 - 1;
  return Math.max(4, Math.min(25, base + variation));
}

/** Era-adaptive city building: historic cottage, industrial brick hall, modern glass skyscraper, or futuristic megastructure */
function buildEraBuilding(
  map: Map<string, BlockId>,
  cx: number,
  cz: number,
  style: Exclude<CityStyleId, 'auto'>,
  heightBlocks: number,
  accentBlock: BlockId,
  isEmerald: boolean,
): VillageHouseAnchor {
  if (style === 'classic') {
    return buildHouse(
      map,
      cx,
      cz,
      isEmerald ? 'bricks' : 'deepslate',
      isEmerald ? 'oak_planks' : 'quartz',
      isEmerald ? 'cobblestone' : 'stone_bricks',
      isEmerald ? 'oak_log' : 'deepslate',
    );
  }

  const hw = 2;
  const hd = 2;
  const maxY = Math.min(25, Math.max(5, heightBlocks));

  if (style === 'brick') {
    const wall: BlockId = isEmerald ? 'bricks' : 'stone_bricks';
    const trim: BlockId = isEmerald ? 'cobblestone' : 'deepslate';
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = cz - hd; z <= cz + hd; z++) {
        setBlock(map, x, 0, z, trim);
      }
    }
    for (let y = 1; y <= maxY; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        for (let z = cz - hd; z <= cz + hd; z++) {
          const onX = x === cx - hw || x === cx + hw;
          const onZ = z === cz - hd || z === cz + hd;
          if (!onX && !onZ) continue;
          if (z === cz + hd && x === cx && y <= 2) continue;
          if (onX && onZ) {
            setBlock(map, x, y, z, trim);
          } else if (y % 3 === 2 && ((onX && z === cz) || (onZ && Math.abs(x - cx) <= 1))) {
            setBlock(map, x, y, z, 'glass');
          } else {
            setBlock(map, x, y, z, y % 3 === 0 ? trim : wall);
          }
        }
      }
    }
    // Flat cornice roof + industrial chimney
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = cz - hd; z <= cz + hd; z++) {
        setBlock(map, x, maxY + 1, z, trim);
      }
    }
    const chY = Math.min(26, maxY + 3);
    for (let y = maxY + 2; y <= chY; y++) {
      setBlock(map, cx + 1, y, cz - 1, 'cobblestone');
    }
    setBlock(map, cx, maxY + 2, cz, 'glowstone');
    return { x: cx, z: cz + hd + 2 };
  }

  if (style === 'modern_glass') {
    const frame: BlockId = isEmerald ? 'deepslate' : 'andesite';
    const facade: BlockId = 'glass';
    const floorSlab: BlockId = isEmerald ? 'quartz' : 'diorite';
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = cz - hd; z <= cz + hd; z++) {
        setBlock(map, x, 0, z, 'deepslate');
      }
    }
    for (let y = 1; y <= maxY; y++) {
      const isFloor = y % 4 === 0 || y === maxY;
      for (let x = cx - hw; x <= cx + hw; x++) {
        for (let z = cz - hd; z <= cz + hd; z++) {
          const onX = x === cx - hw || x === cx + hw;
          const onZ = z === cz - hd || z === cz + hd;
          if (!onX && !onZ) {
            if (isFloor) setBlock(map, x, y, z, floorSlab);
            else if (x === cx && z === cz && y % 4 === 2) setBlock(map, x, y, z, 'glowstone');
            continue;
          }
          if (z === cz + hd && x === cx && y <= 2) continue;
          if (onX && onZ) {
            setBlock(map, x, y, z, frame);
          } else if (isFloor) {
            setBlock(map, x, y, z, floorSlab);
          } else {
            setBlock(map, x, y, z, facade);
          }
        }
      }
    }
    // Rooftop parapet, glowing beacon & spire antenna
    const roofY = Math.min(26, maxY + 1);
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = cz - hd; z <= cz + hd; z++) {
        const edge = Math.abs(x - cx) === hw || Math.abs(z - cz) === hd;
        setBlock(map, x, roofY, z, edge ? accentBlock : 'deepslate');
      }
    }
    if (roofY + 1 <= 26) setBlock(map, cx, roofY + 1, cz, 'glowstone');
    if (roofY + 2 <= 26) setBlock(map, cx, roofY + 2, cz, 'diorite');
    return { x: cx, z: cz + hd + 2 };
  }

  // 'futuristic' megastructure: quartz, diamond, glowing energy strips & crown spire
  const frame: BlockId = 'quartz';
  const energy: BlockId = isEmerald ? 'diamond_block' : 'glowstone';
  for (let x = cx - hw; x <= cx + hw; x++) {
    for (let z = cz - hd; z <= cz + hd; z++) {
      setBlock(map, x, 0, z, 'deepslate');
    }
  }
  for (let y = 1; y <= maxY; y++) {
    const isBand = y % 5 === 0 || y === maxY;
    const taper = y >= maxY - 3 && maxY >= 14 ? 1 : 0;
    const eff = hw - taper;
    for (let x = cx - eff; x <= cx + eff; x++) {
      for (let z = cz - eff; z <= cz + eff; z++) {
        const onX = Math.abs(x - cx) === eff;
        const onZ = Math.abs(z - cz) === eff;
        if (!onX && !onZ) {
          if (isBand) setBlock(map, x, y, z, frame);
          continue;
        }
        if (y <= 2 && z === cz + eff && x === cx) continue;
        if (onX && onZ) {
          setBlock(map, x, y, z, y % 2 === 0 ? energy : frame);
        } else if (isBand) {
          setBlock(map, x, y, z, 'glowstone');
        } else if (x === cx || z === cz) {
          setBlock(map, x, y, z, accentBlock);
        } else {
          setBlock(map, x, y, z, 'glass');
        }
      }
    }
  }
  const crownY = Math.min(26, maxY + 1);
  setBlock(map, cx, crownY, cz, energy);
  if (crownY + 1 <= 26) setBlock(map, cx, crownY + 1, cz, 'glowstone');
  if (crownY + 2 <= 26) setBlock(map, cx, crownY + 2, cz, accentBlock);
  return { x: cx, z: cz + hd + 2 };
}

function buildStreetLamp(map: Map<string, BlockId>, x: number, z: number, era: CityEraId): void {
  const post: BlockId =
    era === 'historic'
      ? 'oak_log'
      : era === 'industrial'
        ? 'stone_bricks'
        : era === 'modern'
          ? 'deepslate'
          : 'quartz';
  const top: BlockId = era === 'futuristic' ? 'diamond_block' : 'glowstone';
  const h = era === 'historic' ? 2 : era === 'industrial' ? 3 : 4;
  for (let y = 1; y <= h; y++) setBlock(map, x, y, z, post);
  setBlock(map, x, h + 1, z, 'glowstone');
  if (era === 'futuristic' && h + 2 <= 25) setBlock(map, x, h + 2, z, top);
}

function buildSkyBridge(map: Map<string, BlockId>, x1: number, x2: number, y: number, z: number, accent: BlockId): void {
  const clampedY = Math.max(6, Math.min(22, y));
  const lo = Math.min(x1, x2);
  const hi = Math.max(x1, x2);
  for (let x = lo; x <= hi; x++) {
    setBlock(map, x, clampedY, z, 'quartz');
    setBlock(map, x, clampedY + 1, z - 1, 'glass');
    setBlock(map, x, clampedY + 1, z + 1, 'glass');
    if (x % 3 === 0) setBlock(map, x, clampedY, z, accent);
  }
}

/** Real-world Egypt landmark: sandy desert corner + Great Pyramid with hidden vaulted chamber inside */
function buildGreatPyramid(map: Map<string, BlockId>, cx: number, cz: number): void {
  const baseR = 5;
  // Desert sand apron around the pyramid
  for (let x = cx - baseR - 4; x <= cx + baseR + 4; x++) {
    for (let z = cz - baseR - 4; z <= cz + baseR + 4; z++) {
      if (Math.hypot(x - cx, z - cz) <= baseR + 4.2) {
        setBlock(map, x, 0, z, 'sand');
      }
    }
  }
  // Stepped sandstone pyramid shell
  for (let y = 1; y <= baseR + 1; y++) {
    const r = Math.max(0, baseR + 1 - y);
    for (let x = cx - r; x <= cx + r; x++) {
      for (let z = cz - r; z <= cz + r; z++) {
        const isShell = Math.abs(x - cx) === r || Math.abs(z - cz) === r || y === baseR + 1;
        if (!isShell) continue;
        // Secret doorway facing North (+Z toward highway? use -Z toward village)
        if (y <= 2 && z === cz - r && Math.abs(x - cx) === 0 && r >= 2) continue;
        setBlock(map, x, y, z, y === baseR + 1 ? 'gold_block' : (x + z + y) % 5 === 0 ? 'quartz' : 'sand');
      }
    }
  }
  // Hidden golden tomb chamber inside
  setBlock(map, cx, 0, cz, 'obsidian');
  setBlock(map, cx, 1, cz, 'gold_block');
  setBlock(map, cx - 1, 1, cz, 'glowstone');
  setBlock(map, cx + 1, 1, cz, 'glowstone');
}

/** Real-world Europe/France landmark: blocky Eiffel Tower on an Alpine stone ridge */
function buildEiffelTower(map: Map<string, BlockId>, cx: number, cz: number): void {
  // Alpine snow-capped base plaza
  for (let x = cx - 4; x <= cx + 4; x++) {
    for (let z = cz - 4; z <= cz + 4; z++) {
      setBlock(map, x, 0, z, (x + z) % 2 === 0 ? 'stone_bricks' : 'andesite');
    }
  }
  // Four arched legs rising to observation deck
  for (let y = 1; y <= 5; y++) {
    const span = y <= 2 ? 3 : 2;
    setBlock(map, cx - span, y, cz - span, 'deepslate');
    setBlock(map, cx + span, y, cz - span, 'deepslate');
    setBlock(map, cx - span, y, cz + span, 'deepslate');
    setBlock(map, cx + span, y, cz + span, 'deepslate');
  }
  // First observation deck
  for (let x = cx - 3; x <= cx + 3; x++) {
    for (let z = cz - 3; z <= cz + 3; z++) {
      if (Math.abs(x - cx) === 3 || Math.abs(z - cz) === 3 || (Math.abs(x - cx) <= 1 && Math.abs(z - cz) <= 1)) {
        setBlock(map, x, 6, z, 'andesite');
      }
    }
  }
  // Middle taper
  for (let y = 7; y <= 11; y++) {
    const span = 1;
    setBlock(map, cx - span, y, cz - span, 'deepslate');
    setBlock(map, cx + span, y, cz - span, 'deepslate');
    setBlock(map, cx - span, y, cz + span, 'deepslate');
    setBlock(map, cx + span, y, cz + span, 'deepslate');
  }
  // Upper deck + spire
  for (let x = cx - 1; x <= cx + 1; x++) {
    for (let z = cz - 1; z <= cz + 1; z++) {
      setBlock(map, x, 12, z, 'granite');
    }
  }
  for (let y = 13; y <= 17; y++) {
    setBlock(map, cx, y, cz, y === 17 ? 'glowstone' : 'deepslate');
  }
  // Hidden crystal bunker chamber beside Alpine ridge
  setBlock(map, cx + 4, 0, cz - 2, 'obsidian');
  setBlock(map, cx + 4, 1, cz - 2, 'diamond_block');
  setBlock(map, cx + 3, 1, cz - 2, 'glowstone');
}

/** Real-world Japan landmark: snow-capped Mt. Fuji + Crimson Torii Gate */
function buildMountFujiAndTorii(map: Map<string, BlockId>, cx: number, cz: number): void {
  const maxR = 5;
  for (let y = 1; y <= 6; y++) {
    const r = Math.max(1, maxR + 1 - y);
    for (let x = cx - r; x <= cx + r; x++) {
      for (let z = cz - r; z <= cz + r; z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r + 0.35 || d < r - 1.35) continue;
        setBlock(map, x, y, z, y >= 5 ? 'quartz' : y === 4 && (x + z) % 2 === 0 ? 'diorite' : 'deepslate');
      }
    }
  }
  // Crimson Torii Gate facing West
  const tx = cx - 6;
  for (let y = 1; y <= 4; y++) {
    setBlock(map, tx, y, cz - 2, 'bricks');
    setBlock(map, tx, y, cz + 2, 'bricks');
  }
  for (let z = cz - 3; z <= cz + 3; z++) {
    setBlock(map, tx, 5, z, 'bricks');
    if (Math.abs(z - cz) <= 2) setBlock(map, tx, 3, z, 'oak_log');
  }
  setBlock(map, tx, 6, cz, 'glowstone');
}

/** Real-world Persia landmark: Persepolis stone terrace with tall carved columns & Zagros peak */
function buildPersepolisTerrace(map: Map<string, BlockId>, cx: number, cz: number): void {
  for (let x = cx - 5; x <= cx + 5; x++) {
    for (let z = cz - 4; z <= cz + 4; z++) {
      setBlock(map, x, 0, z, 'stone_bricks');
      setBlock(map, x, 1, z, Math.abs(x - cx) === 5 || Math.abs(z - cz) === 4 ? 'granite' : 'diorite');
    }
  }
  // Six majestic carved Persepolis columns
  const cols: Array<[number, number]> = [
    [cx - 3, cz - 2],
    [cx, cz - 2],
    [cx + 3, cz - 2],
    [cx - 3, cz + 2],
    [cx, cz + 2],
    [cx + 3, cz + 2],
  ];
  cols.forEach(([px, pz]) => {
    for (let y = 2; y <= 6; y++) {
      setBlock(map, px, y, pz, y === 6 ? 'gold_block' : 'quartz');
    }
  });
  setBlock(map, cx, 2, cz, 'glowstone');
}

/** Winding North-to-South Great River crossing the frontier with a stone bridge on the Royal Highway */
function buildGreatRiver(map: Map<string, BlockId>, halfSize: number, era: CityEraId): void {
  const bridgeBlock: BlockId =
    era === 'futuristic' ? 'quartz' : era === 'modern' ? 'deepslate' : 'stone_bricks';
  for (let z = -halfSize + 1; z <= halfSize - 1; z++) {
    const centerX = Math.round(Math.sin(z * 0.11) * 2.4);
    for (let dx = -1; dx <= 1; dx++) {
      const rx = centerX + dx;
      if (z >= -1 && z <= 3) {
        // Keep the Royal Highway bridge dry & raised
        setBlock(map, rx, 0, z, bridgeBlock);
        setBlock(map, rx, 1, z, 'stone_bricks');
      } else {
        setBlock(map, rx, 0, z, 'water');
        if (Math.abs(dx) === 1 && Math.abs(z) % 4 === 0 && !map.has(voxelKey(rx + dx, 0, z))) {
          setBlock(map, rx + dx, 0, z, 'sand');
        }
      }
    }
    if (z === -1 || z === 3) {
      setBlock(map, centerX - 2, 1, z, 'glowstone');
      setBlock(map, centerX + 2, 1, z, 'glowstone');
    }
  }
}

/** Hidden Underground Stronghold / Ancient Cave Mound with Obsidian End-Portal frame */
function buildHiddenStronghold(map: Map<string, BlockId>, cx: number, cz: number): void {
  // Mossy rocky cave mound hiding the vault chamber inside
  for (let x = cx - 4; x <= cx + 4; x++) {
    for (let z = cz - 4; z <= cz + 4; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 4.3) {
        setBlock(map, x, 0, z, 'stone_bricks');
      }
      if (d >= 2.8 && d <= 4.1) {
        for (let y = 1; y <= 3; y++) {
          // Hidden cave entrance facing South (+Z)
          if (y <= 2 && z > cz && Math.abs(x - cx) === 0) continue;
          setBlock(map, x, y, z, (x + y + z) % 3 === 0 ? 'cobblestone' : 'deepslate');
        }
      }
      // Roof cap sealing the chamber overhead
      if (d <= 3.6) {
        setBlock(map, x, 4, z, d <= 1.8 ? 'grass' : 'stone');
      }
    }
  }
  // End-Portal ring of Obsidian + glowing Diamond/Gold beacon inside
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      const edge = Math.abs(dx) === 1 || Math.abs(dz) === 1;
      setBlock(map, cx + dx, 1, cz + dz, edge ? 'obsidian' : 'diamond_block');
    }
  }
  setBlock(map, cx - 2, 2, cz - 2, 'glowstone');
  setBlock(map, cx + 2, 2, cz - 2, 'glowstone');
  setBlock(map, cx, 1, cz - 2, 'gold_block');
}

export interface WorldGenOptions {
  halfSize: number;
  density: number; // 15..100
  villageHouses: number; // 0..8
  worldYear?: number;
  countries?: Record<KingdomId, CountryDesignConfig>;
}

export function generateWorldPreset(
  preset: WorldPresetId,
  options: WorldGenOptions = { halfSize: 46, density: 100, villageHouses: 6 },
): GeneratedWorld {
  const halfSize = Math.max(28, Math.min(54, Math.round(options.halfSize)));
  const densityRatio = Math.max(0.15, Math.min(1, options.density / 100));
  const worldYear = options.worldYear ?? 2026;
  const era = getEraForYear(worldYear);
  const countries: Record<KingdomId, CountryDesignConfig> = options.countries ?? DEFAULT_COUNTRY_DESIGNS;
  const emeraldCfg = countries.emerald;
  const sapphireCfg = countries.sapphire;
  const map = new Map<string, BlockId>();

  const gapHalf = Math.max(4, Math.min(8, Math.round(halfSize * 0.14)));
  const westCX = -Math.round(halfSize * 0.56);
  const eastCX = Math.round(halfSize * 0.56);

  const westDestroyed = Boolean(emeraldCfg.annexed);
  const eastDestroyed = Boolean(sapphireCfg.annexed);

  // Dynamic border shift when one country wins a war and takes over territory!
  const emeraldShare = westDestroyed
    ? 0
    : eastDestroyed
      ? 100
      : Math.max(10, Math.min(90, emeraldCfg.territoryShare));
  const borderLineX = eastDestroyed
    ? halfSize - 2
    : westDestroyed
      ? -halfSize + 2
      : Math.round(((emeraldShare - 50) / 50) * (halfSize - 10));

  const buildDestroyedRuins = (cx: number, cz: number) => {
    // Scorched crater ground & shattered rubble mounds where the eliminated village once stood
    for (let x = cx - 9; x <= cx + 9; x++) {
      for (let z = cz - 9; z <= cz + 9; z++) {
        if (Math.abs(x) >= halfSize || Math.abs(z) >= halfSize) continue;
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > 9.2) continue;
        const h = (Math.abs(x * 73 + z * 137) % 100) / 100;
        if (dist < 4.5) {
          setBlock(map, x, 0, z, h < 0.45 ? 'obsidian' : h < 0.8 ? 'deepslate' : 'dirt');
        } else if (h < 0.65) {
          setBlock(map, x, 0, z, h < 0.3 ? 'cobblestone' : 'andesite');
        }
        if (dist < 7 && h > 0.78) {
          const pileH = h > 0.9 ? 2 : 1;
          for (let y = 1; y <= pileH; y++) {
            setBlock(map, x, y, z, y === 2 ? 'cobblestone' : h > 0.86 ? 'obsidian' : 'deepslate');
          }
        }
      }
    }
    // Broken corner pillar remnants
    [
      [cx - 6, cz - 5, 2],
      [cx + 6, cz - 5, 1],
      [cx - 5, cz + 5, 1],
      [cx + 5, cz + 6, 3],
    ].forEach(([px, pz, ph]) => {
      if (Math.abs(px) >= halfSize - 1 || Math.abs(pz) >= halfSize - 1) return;
      for (let y = 1; y <= ph; y++) {
        setBlock(map, px, y, pz, y % 2 === 0 ? 'cobblestone' : 'deepslate');
      }
    });
  };

  const westTerritory: KingdomTerritory = {
    id: 'emerald',
    centerX: westCX,
    centerZ: 0,
    minX: -halfSize + 1,
    maxX: eastDestroyed ? halfSize - 1 : westDestroyed ? -halfSize + 1 : -gapHalf,
    minZ: -halfSize + 2,
    maxZ: halfSize - 2,
    borderX: eastDestroyed ? halfSize - 2 : -gapHalf,
    houseAnchors: [],
    bannerSpots: westDestroyed
      ? []
      : [
          { x: -gapHalf, z: -4 },
          { x: -gapHalf, z: 5 },
          { x: westCX, z: 0 },
        ],
  };

  const eastTerritory: KingdomTerritory = {
    id: 'sapphire',
    centerX: eastCX,
    centerZ: 0,
    minX: westDestroyed ? -halfSize + 1 : eastDestroyed ? halfSize - 1 : gapHalf,
    maxX: halfSize - 1,
    minZ: -halfSize + 2,
    maxZ: halfSize - 2,
    borderX: westDestroyed ? -halfSize + 2 : gapHalf,
    houseAnchors: [],
    bannerSpots: eastDestroyed
      ? []
      : [
          { x: gapHalf, z: -4 },
          { x: gapHalf, z: 5 },
          { x: eastCX, z: 0 },
        ],
  };

  const makeWorkplacesForWest = (cx: number, hs: number): Record<VillagerJobId, WorkplaceAnchor> => {
    const pondX = Math.max(-hs + 3, cx - 7);
    const farmX = Math.min(-gapHalf - 3, cx + 2);
    const butcherX = Math.min(-gapHalf - 3, cx - 3);
    const buildZ = Math.max(-hs + 5, -13);
    return {
      farmer: {
        job: 'farmer',
        standX: farmX + 0.8,
        standZ: 9.0,
        focusX: farmX - 0.2,
        focusZ: 9.0,
        areaMinX: farmX - 1,
        areaMaxX: farmX + 1,
        areaMinZ: 8,
        areaMaxZ: 10,
      },
      blacksmith: {
        job: 'blacksmith',
        standX: cx - 3.0,
        standZ: 6.2,
        focusX: cx - 4.0,
        focusZ: 6.2,
      },
      butcher: {
        job: 'butcher',
        standX: butcherX - 0.6,
        standZ: 12.6,
        focusX: butcherX + 0.5,
        focusZ: 13.0,
        areaMinX: butcherX,
        areaMaxX: butcherX + 2,
        areaMinZ: 12,
        areaMaxZ: 14,
      },
      fisherman: {
        job: 'fisherman',
        standX: pondX + 2.1,
        standZ: -1.0,
        focusX: pondX + 0.2,
        focusZ: -1.0,
      },
      builder: {
        job: 'builder',
        standX: cx + 2.5,
        standZ: buildZ + 3.4,
        focusX: cx + 2.5,
        focusZ: buildZ + 1.5,
        areaMinX: cx + 1,
        areaMaxX: cx + 4,
        areaMinZ: buildZ,
        areaMaxZ: buildZ + 3,
      },
    };
  };

  if (preset === 'flat') {
    buildBaseGround(map, halfSize, 'grass');
    // Royal east-west road & neutral border stripe
    for (let x = -halfSize + 2; x <= halfSize - 2; x++) {
      setBlock(map, x, 0, 0, 'cobblestone');
      setBlock(map, x, 0, 1, 'andesite');
    }
    buildFrontierMarkers(map, halfSize, gapHalf);
    setBlock(map, 0, 1, 0, 'dirt');
    setBlock(map, westCX, 1, 3, 'dirt');
    setBlock(map, eastCX, 1, 3, 'quartz');
    // Small starter cottages on opposite territories (permanently ruined if eliminated)
    if (!westDestroyed) {
      westTerritory.houseAnchors.push(buildHouse(map, westCX, -6, 'oak_planks', 'oak_planks', 'cobblestone'));
    } else {
      buildDestroyedRuins(westCX, -6);
    }
    if (!eastDestroyed) {
      eastTerritory.houseAnchors.push(buildHouse(map, eastCX, -6, 'deepslate', 'quartz', 'stone_bricks', 'deepslate'));
    } else {
      buildDestroyedRuins(eastCX, -6);
    }
    // Pond & farm patch for West Kingdom workers
    const wps = makeWorkplacesForWest(westCX, halfSize);
    if (!westDestroyed) {
      const fx = wps.farmer.areaMinX ?? westCX + 1;
      for (let x = fx; x <= fx + 2; x++) {
        for (let z = 8; z <= 10; z++) setBlock(map, x, 0, z, x === fx + 1 && z === 9 ? 'water' : 'dirt');
      }
      const pondX = Math.floor(wps.fisherman.focusX);
      for (let x = pondX - 1; x <= pondX + 1; x++) {
        for (let z = -2; z <= 0; z++) setBlock(map, x, 0, z, 'water');
      }
      setBlock(map, pondX + 2, 0, -1, 'oak_planks');
    }

    const fallbackAnchor: CastleAnchor = {
      x: 0,
      z: 0,
      throneX: 0,
      throneZ: 0,
    };
    const emeraldCastle = westDestroyed
      ? (buildDestroyedRuins(westCX, -Math.min(18, Math.round(halfSize * 0.4))), fallbackAnchor)
      : buildRoyalCastle(
          map,
          westCX,
          -Math.min(18, Math.round(halfSize * 0.4)),
          'stone_bricks',
          'deepslate',
          'gold_block',
          'bricks',
        );
    if (!westDestroyed) westTerritory.castleAnchor = emeraldCastle;

    return {
      voxels: map,
      houseAnchors: [...westTerritory.houseAnchors, ...eastTerritory.houseAnchors],
      kingdoms: { emerald: westTerritory, sapphire: eastTerritory },
      borderLineX,
      workplaces: wps,
      halfSize,
      castleAnchor: emeraldCastle,
      landmarks: [],
      hiddenStructures: [
        {
          id: 'stronghold',
          nameEn: 'Ancient Stronghold',
          nameFa: 'قلعه زیرزمینی کهن',
          x: 0,
          y: 1,
          z: -16,
          discovered: false,
        },
      ],
    };
  }

  if (preset === 'maze') {
    buildBaseGround(map, halfSize, 'stone');
    for (let x = -halfSize + 1; x <= halfSize - 1; x++) {
      for (let z = -halfSize + 1; z <= halfSize - 1; z++) {
        if ((x + z) % 2 === 0 && Math.abs(x) < 12 && Math.abs(z) < 12) {
          setBlock(map, x, 0, z, 'andesite');
        }
      }
    }
    const buildWall = (x1: number, z1: number, x2: number, z2: number, h: number, id: BlockId) => {
      const dx = Math.sign(x2 - x1);
      const dz = Math.sign(z2 - z1);
      let x = x1;
      let z = z1;
      while (true) {
        for (let y = 1; y <= h; y++) {
          if (densityRatio >= 0.7 || (x + y + z) % 2 === 0) setBlock(map, x, y, z, id);
        }
        if (x === x2 && z === z2) break;
        x += dx;
        z += dz;
      }
    };
    buildWall(-8, -8, 8, -8, 3, 'cobblestone');
    buildWall(-8, 8, 8, 8, 3, 'stone_bricks');
    buildWall(-8, -8, -8, 2, 3, 'bricks');
    buildWall(8, -2, 8, 8, 3, 'granite');
    buildWall(-3, -4, -3, 4, 2, 'deepslate');
    buildWall(3, -4, 3, 3, 2, 'diorite');
    buildWall(-1, 4, 4, 4, 2, 'quartz');
    setBlock(map, 0, 1, 0, 'dirt');
    setBlock(map, -5, 1, 0, 'gold_block');
    setBlock(map, 5, 1, -3, 'diamond_block');
    setBlock(map, 0, 4, -8, 'glowstone');
    buildFrontierMarkers(map, halfSize, Math.max(10, gapHalf));
    if (!westDestroyed) {
      westTerritory.houseAnchors.push(buildHouse(map, westCX, -4, 'oak_planks', 'cobblestone', 'cobblestone'));
    } else {
      buildDestroyedRuins(westCX, -4);
    }
    if (!eastDestroyed) {
      eastTerritory.houseAnchors.push(buildHouse(map, eastCX, -4, 'deepslate', 'quartz', 'stone_bricks', 'deepslate'));
    } else {
      buildDestroyedRuins(eastCX, -4);
    }
    const mazeFallback: CastleAnchor = { x: 0, z: 0, throneX: 0, throneZ: 0 };
    const emeraldCastle = westDestroyed
      ? (buildDestroyedRuins(westCX, -Math.min(18, Math.round(halfSize * 0.4))), mazeFallback)
      : buildRoyalCastle(
          map,
          westCX,
          -Math.min(18, Math.round(halfSize * 0.4)),
          'stone_bricks',
          'deepslate',
          'gold_block',
          'bricks',
        );
    if (!westDestroyed) westTerritory.castleAnchor = emeraldCastle;
    return {
      voxels: map,
      houseAnchors: [...westTerritory.houseAnchors, ...eastTerritory.houseAnchors],
      kingdoms: { emerald: westTerritory, sapphire: eastTerritory },
      borderLineX,
      workplaces: makeWorkplacesForWest(westCX, halfSize),
      halfSize,
      castleAnchor: emeraldCastle,
      landmarks: [],
      hiddenStructures: [
        {
          id: 'stronghold',
          nameEn: 'Ancient Stronghold',
          nameFa: 'قلعه زیرزمینی کهن',
          x: 0,
          y: 1,
          z: -16,
          discovered: false,
        },
      ],
    };
  }

  if (preset === 'fortress') {
    buildBaseGround(map, halfSize, 'grass');
    // Royal road connecting the twin rival fortresses
    for (let x = westCX; x <= eastCX; x++) {
      setBlock(map, x, 0, 0, 'stone_bricks');
      setBlock(map, x, 0, 1, 'andesite');
    }
    buildFrontierMarkers(map, halfSize, gapHalf);

    const buildCastle = (cx: number, wallBlock: BlockId, trimBlock: BlockId, roofBlock: BlockId, out: KingdomTerritory) => {
      const wr = Math.min(8, Math.max(5, Math.floor((halfSize - gapHalf) * 0.42)));
      for (let x = cx - wr; x <= cx + wr; x++) {
        for (let z = -wr; z <= wr; z++) {
          setBlock(map, x, 0, z, Math.abs(x - cx) === wr || Math.abs(z) === wr ? trimBlock : 'stone_bricks');
        }
      }
      for (let i = -wr; i <= wr; i++) {
        for (let y = 1; y <= 3; y++) {
          if (Math.abs(i) > 1) {
            setBlock(map, cx + i, y, -wr, wallBlock);
            setBlock(map, cx + i, y, wr, wallBlock);
            setBlock(map, cx - wr, y, i, wallBlock);
            setBlock(map, cx + wr, y, i, wallBlock);
          }
        }
      }
      [
        [cx - wr, -wr],
        [cx + wr, -wr],
        [cx - wr, wr],
        [cx + wr, wr],
      ].forEach(([tx, tz]) => {
        for (let y = 1; y <= 5; y++) setBlock(map, tx, y, tz, trimBlock);
        setBlock(map, tx, 6, tz, 'glowstone');
      });
      out.houseAnchors.push(buildWatchTower(map, cx, -3, wallBlock, trimBlock, roofBlock));
      buildWell(map, cx, 3, trimBlock, wallBlock);
    };

    const fortFallback: CastleAnchor = { x: 0, z: 0, throneX: 0, throneZ: 0 };
    let westCastle: CastleAnchor = fortFallback;
    if (!westDestroyed) {
      buildCastle(westCX, 'stone_bricks', 'cobblestone', 'bricks', westTerritory);
      westCastle = buildRoyalCastle(map, westCX, -Math.min(18, Math.round(halfSize * 0.4)), 'stone_bricks', 'deepslate', 'gold_block', 'bricks');
      westTerritory.castleAnchor = westCastle;
    } else {
      buildDestroyedRuins(westCX, 0);
      buildDestroyedRuins(westCX, -Math.min(18, Math.round(halfSize * 0.4)));
    }
    let eastCastle: CastleAnchor = fortFallback;
    if (!eastDestroyed) {
      buildCastle(eastCX, 'diorite', 'deepslate', 'quartz', eastTerritory);
      eastCastle = buildRoyalCastle(map, eastCX, -Math.min(18, Math.round(halfSize * 0.4)), 'diorite', 'deepslate', 'diamond_block', 'quartz');
      eastTerritory.castleAnchor = eastCastle;
    } else {
      buildDestroyedRuins(eastCX, 0);
      buildDestroyedRuins(eastCX, -Math.min(18, Math.round(halfSize * 0.4)));
    }
    return {
      voxels: map,
      houseAnchors: [...westTerritory.houseAnchors, ...eastTerritory.houseAnchors],
      kingdoms: { emerald: westTerritory, sapphire: eastTerritory },
      borderLineX,
      workplaces: makeWorkplacesForWest(westCX, halfSize),
      halfSize,
      castleAnchor: westDestroyed ? eastCastle : westCastle,
      landmarks: [],
      hiddenStructures: [
        {
          id: 'stronghold',
          nameEn: 'Ancient Stronghold',
          nameFa: 'قلعه زیرزمینی کهن',
          x: 0,
          y: 1,
          z: -16,
          discovered: false,
        },
      ],
    };
  }

  // =========================================================================
  // Default: 'meadow' — TWO GRAND, SPACIOUS, INDEPENDENT VILLAGER KINGDOMS!
  //   West: Emerald Valley (warm oak/cobble/brick cottages, forge, watchtower, farms)
  //   Center: Wide open neutral frontier meadow & border pillars
  //   East: Sapphire Citadel (regal quartz/diorite/deepslate city, grand keep, forge, fountain)
  // =========================================================================
  buildBaseGround(map, halfSize, 'grass');

  // Grand East-West Royal Highway adapted to historical era
  for (let x = -halfSize + 2; x <= halfSize - 2; x++) {
    if (era === 'historic') {
      setBlock(map, x, 0, 0, x % 4 === 0 ? 'andesite' : 'cobblestone');
      setBlock(map, x, 0, 1, x % 3 === 0 ? 'dirt' : 'cobblestone');
      setBlock(map, x, 0, 2, x % 4 === 0 ? 'stone_bricks' : 'cobblestone');
    } else if (era === 'industrial') {
      setBlock(map, x, 0, 0, 'stone_bricks');
      setBlock(map, x, 0, 1, x % 4 === 0 ? 'andesite' : 'cobblestone');
      setBlock(map, x, 0, 2, 'stone_bricks');
    } else if (era === 'modern') {
      setBlock(map, x, 0, 0, 'deepslate');
      setBlock(map, x, 0, 1, x % 4 === 0 ? 'quartz' : 'deepslate');
      setBlock(map, x, 0, 2, 'deepslate');
    } else {
      setBlock(map, x, 0, 0, 'quartz');
      setBlock(map, x, 0, 1, x % 3 === 0 ? 'glowstone' : 'deepslate');
      setBlock(map, x, 0, 2, 'quartz');
    }
  }

  // Era streetlamps lining the royal highway
  for (let x = -halfSize + 6; x <= halfSize - 6; x += 12) {
    if (Math.abs(x) <= 3) continue;
    buildStreetLamp(map, x, -1, era);
    buildStreetLamp(map, x, 3, era);
  }

  // Frontier Border Stones & Paired Kingdom Gate Pillars
  buildFrontierMarkers(map, halfSize, gapHalf);

  const desiredHouses = Math.max(
    0,
    Math.min(options.villageHouses, Math.ceil(options.villageHouses * densityRatio)),
  );
  const bigLayout = halfSize >= 26;
  const westStyle = resolveStyle(emeraldCfg, era);
  const eastStyle = resolveStyle(sapphireCfg, era);

  // --- WEST KINGDOM: EMERALD VALLEY (skipped permanently if captured/destroyed) ---
  if (!westDestroyed) {
    const westRoadZ = Math.min(halfSize - 3, 18);
    for (let z = -westRoadZ; z <= westRoadZ; z++) {
      setBlock(
        map,
        westCX,
        0,
        z,
        era === 'futuristic' ? 'quartz' : era === 'modern' ? 'deepslate' : era === 'industrial' ? 'stone_bricks' : z % 3 === 0 ? 'granite' : 'cobblestone',
      );
      setBlock(
        map,
        westCX + 1,
        0,
        z,
        era === 'futuristic' ? (z % 4 === 0 ? 'glowstone' : 'deepslate') : era === 'modern' ? (z % 4 === 0 ? 'quartz' : 'andesite') : z % 2 === 0 ? 'cobblestone' : 'dirt',
      );
    }
    buildWell(
      map,
      westCX,
      1,
      era === 'futuristic' ? 'quartz' : era === 'modern' ? 'deepslate' : 'cobblestone',
      era === 'futuristic' ? 'diamond_block' : era === 'modern' ? 'quartz' : 'stone_bricks',
      era === 'historic' ? 'oak_log' : 'deepslate',
    );

    const westSpots: Array<[number, number]> = [
      [westCX - 6, -6],
      [westCX + 6, -6],
      [westCX - 6, 6],
      [westCX - (bigLayout ? 6 : 0), bigLayout ? -15 : -11],
      [westCX + 7, 15],
      [westCX - 7, 16],
      [westCX + 7, -15],
      [westCX - 11, -1],
    ];
    westSpots.forEach(([bx, bz], idx) => {
      if (desiredHouses < idx + 1) return;
      if (idx >= 4 && !bigLayout) return;
      if (idx === 2 && westStyle === 'classic') {
        westTerritory.houseAnchors.push(buildForge(map, bx, bz, 'andesite', 'stone_bricks', 'deepslate'));
        return;
      }
      const bh = resolveBuildingHeight(emeraldCfg, westStyle, idx);
      westTerritory.houseAnchors.push(
        buildEraBuilding(map, bx, bz, westStyle, bh, idx % 2 === 0 ? 'gold_block' : 'diamond_block', true),
      );
    });
    // Futuristic / High-level Sky-Bridge connecting Emerald twin towers!
    if ((westStyle === 'futuristic' || emeraldCfg.level >= 4) && desiredHouses >= 2) {
      buildSkyBridge(
        map,
        westCX - 4,
        westCX + 4,
        Math.min(14, resolveBuildingHeight(emeraldCfg, westStyle, 0) - 2),
        -6,
        'gold_block',
      );
    }
  } else {
    buildDestroyedRuins(westCX, 0);
  }

  // --- EAST KINGDOM: SAPPHIRE CITADEL (skipped permanently if captured/destroyed) ---
  if (!eastDestroyed) {
    const eastRoadZ = Math.min(halfSize - 3, 18);
    for (let z = -eastRoadZ; z <= eastRoadZ; z++) {
      setBlock(
        map,
        eastCX,
        0,
        z,
        era === 'futuristic' ? 'quartz' : era === 'modern' ? 'deepslate' : z % 3 === 0 ? 'quartz' : 'stone_bricks',
      );
      setBlock(
        map,
        eastCX - 1,
        0,
        z,
        era === 'futuristic' ? (z % 4 === 0 ? 'glowstone' : 'deepslate') : era === 'modern' ? (z % 4 === 0 ? 'quartz' : 'deepslate') : z % 2 === 0 ? 'diorite' : 'andesite',
      );
    }
    // Open marble/stone courtyard plaza around Sapphire's central fountain
    for (let x = eastCX - 3; x <= eastCX + 3; x++) {
      for (let z = -2; z <= 4; z++) {
        if ((Math.abs(x - eastCX) === 3 || z === -2 || z === 4)) {
          setBlock(map, x, 0, z, 'deepslate');
        } else {
          setBlock(map, x, 0, z, 'diorite');
        }
      }
    }
    buildWell(map, eastCX, 1, 'deepslate', 'quartz', 'deepslate');

    const eastSpots: Array<[number, number]> = [
      [eastCX - 6, -6],
      [eastCX + 6, -6],
      [eastCX + 6, 7],
      [eastCX + (bigLayout ? 6 : 0), bigLayout ? -15 : -11],
      [eastCX - 6, 10],
      [eastCX + 6, 15],
      [eastCX - 6, -15],
      [eastCX - 6, 17],
    ];
    eastSpots.forEach(([bx, bz], idx) => {
      if (desiredHouses < idx + 1) return;
      if (idx >= 4 && !bigLayout) return;
      if (idx === 2 && eastStyle === 'classic') {
        eastTerritory.houseAnchors.push(buildForge(map, bx, bz, 'deepslate', 'diorite', 'stone_bricks'));
        return;
      }
      const bh = resolveBuildingHeight(sapphireCfg, eastStyle, idx);
      eastTerritory.houseAnchors.push(
        buildEraBuilding(map, bx, bz, eastStyle, bh, idx % 2 === 0 ? 'diamond_block' : 'gold_block', false),
      );
    });
    // Futuristic / High-level Sky-Bridge connecting Sapphire twin towers!
    if ((eastStyle === 'futuristic' || sapphireCfg.level >= 4) && desiredHouses >= 2) {
      buildSkyBridge(
        map,
        eastCX - 4,
        eastCX + 4,
        Math.min(14, resolveBuildingHeight(sapphireCfg, eastStyle, 0) - 2),
        -6,
        'diamond_block',
      );
    }
  } else {
    buildDestroyedRuins(eastCX, 0);
  }

  // War Victory Expansion! When a country captures > 65% territory, build annexed towers across the conquered zone
  if (!westDestroyed && emeraldCfg.territoryShare >= 65) {
    westTerritory.bannerSpots.push({ x: borderLineX, z: -6 }, { x: borderLineX, z: 6 });
    buildEraBuilding(
      map,
      Math.max(-halfSize + 6, Math.min(halfSize - 6, borderLineX - 4)),
      -8,
      westStyle,
      resolveBuildingHeight(emeraldCfg, westStyle, 1),
      'gold_block',
      true,
    );
  } else if (!eastDestroyed && sapphireCfg.territoryShare >= 65) {
    eastTerritory.bannerSpots.push({ x: borderLineX, z: -6 }, { x: borderLineX, z: 6 });
    buildEraBuilding(
      map,
      Math.max(-halfSize + 6, Math.min(halfSize - 6, borderLineX + 4)),
      -8,
      eastStyle,
      resolveBuildingHeight(sapphireCfg, eastStyle, 1),
      'diamond_block',
      false,
    );
  }

  // Stone type showcase along neutral frontier edge (south of royal road)
  const stones: BlockId[] = ['stone', 'cobblestone', 'stone_bricks', 'granite', 'diorite', 'andesite', 'deepslate'];
  stones.forEach((sId, idx) => {
    if (densityRatio >= 0.35 || idx < 4) {
      setBlock(map, -3 + idx, 1, 7, sId);
    }
  });
  setBlock(map, 0, 1, 4, 'dirt');
  setBlock(map, 1, 1, 4, 'grass');

  // Expansive perimeter forests & scenic valley oaks
  const treeSpots: Array<[number, number, number]> = [
    [-halfSize + 3, -halfSize + 3, 5],
    [halfSize - 3, -halfSize + 3, 5],
    [halfSize - 3, halfSize - 3, 4],
    [-halfSize + 3, halfSize - 3, 4],
    [0, -halfSize + 4, 5],
    [0, halfSize - 4, 4],
    [-halfSize + 3, 12, 4],
    [halfSize - 3, 12, 4],
    [-halfSize + 3, -12, 4],
    [halfSize - 3, -12, 5],
    [-gapHalf + 1, -13, 4],
    [gapHalf - 1, 13, 4],
  ];
  const treeCount = Math.max(0, Math.round(treeSpots.length * densityRatio));
  for (let i = 0; i < treeCount; i++) {
    const [tx, tz, th] = treeSpots[i];
    buildOakTree(map, tx, 1, tz, th);
  }

  // Emerald Kingdom live profession workplace foundations
  const wps = makeWorkplacesForWest(westCX, halfSize);
  // 1. Farmer's Wheat Farm Plot
  const fx0 = wps.farmer.areaMinX ?? westCX + 1;
  const fx1 = wps.farmer.areaMaxX ?? westCX + 3;
  for (let x = fx0; x <= fx1; x++) {
    for (let z = 8; z <= 10; z++) {
      setBlock(map, x, 0, z, x === fx0 + 1 && z === 9 ? 'water' : 'dirt');
    }
  }
  // 2. Blacksmith's Forge Porch
  const sx = Math.round(wps.blacksmith.standX);
  for (let z = 5; z <= 7; z++) {
    setBlock(map, sx - 1, 0, z, 'andesite');
    setBlock(map, sx, 0, z, 'cobblestone');
  }
  // 3. Butcher's Stall & Livestock Paddock floor
  const bx0 = wps.butcher.areaMinX ?? westCX - 3;
  const bx1 = wps.butcher.areaMaxX ?? westCX - 1;
  for (let x = bx0 - 1; x <= bx1; x++) {
    for (let z = 12; z <= 14; z++) {
      setBlock(map, x, 0, z, x === bx0 - 1 ? 'oak_planks' : 'grass');
    }
  }
  // 4. Fisherman's Sparkling Village Pond & Wooden Dock
  const pondFocusX = Math.floor(wps.fisherman.focusX);
  for (let x = pondFocusX - 1; x <= pondFocusX + 1; x++) {
    for (let z = -2; z <= 0; z++) {
      setBlock(map, x, 0, z, 'water');
    }
  }
  setBlock(map, pondFocusX + 2, 0, -1, 'oak_planks');
  setBlock(map, pondFocusX + 3, 0, -1, 'oak_planks');
  // 5. Builder's Active Construction Site foundation pad
  const cx0 = wps.builder.areaMinX ?? westCX + 1;
  const cx1 = wps.builder.areaMaxX ?? westCX + 4;
  const cz0 = wps.builder.areaMinZ ?? -13;
  const cz1 = wps.builder.areaMaxZ ?? -10;
  for (let x = cx0; x <= cx1; x++) {
    for (let z = cz0; z <= cz1; z++) {
      setBlock(map, x, 0, z, 'cobblestone');
    }
  }

  // Sapphire Kingdom scenic royal pond near east edge
  const eastPondX = Math.min(halfSize - 3, eastCX + 8);
  for (let x = eastPondX - 1; x <= eastPondX + 1; x++) {
    for (let z = -2; z <= 1; z++) {
      setBlock(map, x, 0, z, 'water');
    }
  }

  // Grand Royal Castles crowning each surviving village (permanently destroyed ruins if captured!)
  const castleZ = -Math.min(20, Math.round(halfSize * 0.42));
  const fallbackMeadowCastle: CastleAnchor = { x: 0, z: 0, throneX: 0, throneZ: 0 };
  const emeraldCastle = westDestroyed
    ? (buildDestroyedRuins(westCX, castleZ), fallbackMeadowCastle)
    : buildRoyalCastle(map, westCX, castleZ, 'stone_bricks', 'deepslate', 'gold_block', 'bricks');
  const sapphireCastle = eastDestroyed
    ? (buildDestroyedRuins(eastCX, castleZ), fallbackMeadowCastle)
    : buildRoyalCastle(map, eastCX, castleZ, 'diorite', 'deepslate', 'diamond_block', 'quartz');
  if (!westDestroyed) westTerritory.castleAnchor = emeraldCastle;
  if (!eastDestroyed) eastTerritory.castleAnchor = sapphireCastle;

  // Expansive perimeter forests & scenic valley oaks across the giant map
  const extraTreeSpots: Array<[number, number, number]> = [
    [-halfSize + 6, -24, 5],
    [halfSize - 6, -24, 5],
    [-halfSize + 5, 24, 4],
    [halfSize - 5, 24, 5],
    [-halfSize + 10, halfSize - 6, 4],
    [halfSize - 10, halfSize - 6, 4],
    [-12, -halfSize + 6, 5],
    [12, -halfSize + 6, 5],
    [-12, halfSize - 6, 4],
    [12, halfSize - 6, 4],
    [-gapHalf - 2, 26, 4],
    [gapHalf + 2, 26, 4],
    [-gapHalf - 2, -26, 5],
    [gapHalf + 2, -26, 5],
    [westCX - 14, 10, 4],
    [eastCX + 14, 10, 4],
  ];
  for (let i = 0; i < Math.round(extraTreeSpots.length * densityRatio); i++) {
    const [tx, tz, th] = extraTreeSpots[i];
    if (Math.abs(tx) < halfSize - 2 && Math.abs(tz) < halfSize - 2) {
      buildOakTree(map, tx, 1, tz, th);
    }
  }

  // Distant rocky stone outcrops (adds depth across the massive frontier)
  if (densityRatio >= 0.4) {
    buildRockOutcrop(map, -halfSize + 8, -8, 'andesite', 3);
    buildRockOutcrop(map, halfSize - 8, 8, 'granite', 3);
    buildRockOutcrop(map, 0, Math.min(halfSize - 9, 28), 'stone', 2);
    buildRockOutcrop(map, 0, -Math.min(halfSize - 9, 28), 'deepslate', 3);
  }

  // Winding North-South Great River along the frontier with era bridge
  if (halfSize >= 36) {
    buildGreatRiver(map, halfSize, era);
  }

  // Recognizable Real-World Geography Landmarks & Hidden Underground Structures
  const cornerDist = Math.max(18, halfSize - 11);
  const egyptX = -cornerDist;
  const egyptZ = cornerDist;
  const persiaX = -cornerDist;
  const persiaZ = -cornerDist;
  const europeX = cornerDist;
  const europeZ = -cornerDist;
  const japanX = cornerDist;
  const japanZ = cornerDist;
  const strongholdX = 0;
  const strongholdZ = -Math.max(16, Math.round(halfSize * 0.44));

  const landmarks: WorldRegionLandmark[] = [];
  const hiddenStructures: HiddenStructureInfo[] = [
    {
      id: 'stronghold',
      nameEn: 'Ancient Stronghold',
      nameFa: 'قلعه زیرزمینی کهن',
      x: strongholdX,
      y: 1,
      z: strongholdZ,
      discovered: false,
    },
  ];

  if (halfSize >= 32) {
    buildHiddenStronghold(map, strongholdX, strongholdZ);
    buildGreatPyramid(map, egyptX, egyptZ);
    buildPersepolisTerrace(map, persiaX, persiaZ);
    buildEiffelTower(map, europeX, europeZ);
    buildMountFujiAndTorii(map, japanX, japanZ);

    landmarks.push(
      { id: 'egypt', nameEn: 'Great Pyramid', nameFa: 'هرم بزرگ مصر', countryEn: 'Egypt', countryFa: 'مصر', x: egyptX, z: egyptZ, color: '#facc15' },
      { id: 'persia', nameEn: 'Persepolis', nameFa: 'تخت جمشید', countryEn: 'Iran', countryFa: 'ایران', x: persiaX, z: persiaZ, color: '#34d399' },
      { id: 'europe', nameEn: 'Eiffel Tower', nameFa: 'برج ایفل', countryEn: 'France', countryFa: 'فرانسه', x: europeX, z: europeZ, color: '#60a5fa' },
      { id: 'japan', nameEn: 'Mt. Fuji', nameFa: 'کوه فوجی', countryEn: 'Japan', countryFa: 'ژاپن', x: japanX, z: japanZ, color: '#fb7185' },
    );
    hiddenStructures.push(
      {
        id: 'pyramid_vault',
        nameEn: 'Pyramid Gold Vault',
        nameFa: 'خزانه طلایی هرم',
        x: egyptX,
        y: 1,
        z: egyptZ,
        discovered: false,
      },
      {
        id: 'mountain_bunker',
        nameEn: 'Alpine Crystal Vault',
        nameFa: 'غار کریستال آلپ',
        x: europeX + 4,
        y: 1,
        z: europeZ - 2,
        discovered: false,
      },
    );
  }

  return {
    voxels: map,
    houseAnchors: [...westTerritory.houseAnchors, ...eastTerritory.houseAnchors],
    kingdoms: { emerald: westTerritory, sapphire: eastTerritory },
    borderLineX,
    workplaces: wps,
    halfSize,
    castleAnchor: westDestroyed ? sapphireCastle : emeraldCastle,
    landmarks,
    hiddenStructures,
  };
}
