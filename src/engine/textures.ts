import * as THREE from 'three';
import { BlockId } from '../types/duplicator';

/** Deterministic PRNG for repeatable pixel-art Minecraft block textures */
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const val = parseInt(clean, 16);
  return [(val >> 16) & 255, (val >> 8) & 255, val & 255];
}

function rgbStr(r: number, g: number, b: number, a = 1): string {
  if (a < 1) {
    return `rgba(${clampByte(r)},${clampByte(g)},${clampByte(b)},${a.toFixed(3)})`;
  }
  return `rgb(${clampByte(r)},${clampByte(g)},${clampByte(b)})`;
}

function makeCanvas(size = 16): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function paintNoise(
  ctx: CanvasRenderingContext2D,
  baseHex: string,
  variance: number,
  seed: number,
  speckleHex?: string,
  speckleChance = 0,
): void {
  const [br, bg, bb] = hexToRgb(baseHex);
  const rng = createRng(seed);
  const sp = speckleHex ? hexToRgb(speckleHex) : null;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (sp && rng() < speckleChance) {
        const dv = (rng() - 0.5) * 18;
        ctx.fillStyle = rgbStr(sp[0] + dv, sp[1] + dv, sp[2] + dv);
      } else {
        const dv = (rng() - 0.5) * variance * 2;
        ctx.fillStyle = rgbStr(br + dv, bg + dv, bb + dv);
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawDirtCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#866043', 20, 101, '#5d4029', 0.16);
  const rng = createRng(102);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#a17756' : '#6c4b32';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawGrassTopCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#5c9c39', 18, 201, '#4c842e', 0.22);
  const rng = createRng(202);
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = '#73b848';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawGrassSideCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  // Base dirt
  paintNoise(ctx, '#866043', 20, 203, '#5d4029', 0.15);
  const rng = createRng(204);
  // Grass overhang along top edge
  for (let x = 0; x < 16; x++) {
    const drop = 2 + Math.floor(rng() * 3);
    for (let y = 0; y < drop; y++) {
      const shade = y === drop - 1 ? '#457a29' : rng() > 0.45 ? '#5c9c39' : '#6fb145';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, 1, 1);
    }
    if (rng() > 0.45) {
      ctx.fillStyle = 'rgba(40, 25, 14, 0.35)';
      ctx.fillRect(x, drop, 1, 1);
    }
  }
  return canvas;
}

function drawStoneCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#8b8e90', 14, 301, '#75787a', 0.2);
  const rng = createRng(302);
  for (let y = 0; y < 16; y++) {
    if (rng() > 0.35) {
      ctx.fillStyle = rng() > 0.5 ? '#9ea1a3' : '#6d7072';
      ctx.fillRect(Math.floor(rng() * 12), y, 2 + Math.floor(rng() * 4), 1);
    }
  }
  return canvas;
}

function drawCobblestoneCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#6e6f71', 10, 401);
  // Mortar outlines for distinct chunky cobblestones
  const stones = [
    [0, 0, 7, 5, '#8f9193'],
    [8, 0, 8, 4, '#7d7f81'],
    [0, 6, 5, 5, '#828486'],
    [6, 5, 6, 5, '#999b9d'],
    [13, 5, 3, 6, '#7a7c7e'],
    [0, 12, 8, 4, '#929496'],
    [9, 11, 7, 5, '#858789'],
  ] as const;
  const rng = createRng(402);
  for (const [sx, sy, sw, sh, color] of stones) {
    const [r, g, b] = hexToRgb(color);
    for (let y = sy; y < sy + sh; y++) {
      for (let x = sx; x < sx + sw; x++) {
        const edge = x === sx + sw - 1 || y === sy + sh - 1;
        const highlight = y === sy || x === sx;
        const dv = (rng() - 0.5) * 14 + (edge ? -30 : highlight ? 14 : 0);
        ctx.fillStyle = rgbStr(r + dv, g + dv, b + dv);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return canvas;
}

function drawOakPlanksCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  const rng = createRng(501);
  const plankColors = ['#b7915c', '#ab8552', '#be9863', '#a67f4d'];
  for (let p = 0; p < 4; p++) {
    const y0 = p * 4;
    const [br, bg, bb] = hexToRgb(plankColors[p]);
    for (let y = y0; y < y0 + 4; y++) {
      for (let x = 0; x < 16; x++) {
        const isSeam = y === y0 + 3;
        const isTop = y === y0;
        const dv = (rng() - 0.5) * 14 + (isSeam ? -34 : isTop ? 12 : 0);
        ctx.fillStyle = rgbStr(br + dv, bg + dv, bb + dv);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const splitX = p % 2 === 0 ? 7 : 13;
    ctx.fillStyle = '#6f512c';
    ctx.fillRect(splitX, y0, 1, 4);
  }
  return canvas;
}

function drawOakLogSideCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  const rng = createRng(601);
  for (let x = 0; x < 16; x++) {
    const colBase = x % 4 === 0 ? '#554025' : x % 2 === 0 ? '#6e5432' : '#7b5f3a';
    const [r, g, b] = hexToRgb(colBase);
    for (let y = 0; y < 16; y++) {
      const dv = (rng() - 0.5) * 16;
      ctx.fillStyle = rgbStr(r + dv, g + dv, b + dv);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function drawOakLogTopCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  const rng = createRng(602);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      let color = '#a98556';
      if (d > 6.5) color = '#60482b';
      else if (d > 4.5 && d < 5.6) color = '#8d6b41';
      else if (d > 2.2 && d < 3.2) color = '#8c693e';
      const [r, g, b] = hexToRgb(color);
      const dv = (rng() - 0.5) * 12;
      ctx.fillStyle = rgbStr(r + dv, g + dv, b + dv);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function drawLeavesCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#478230', 22, 701, '#2f5c1f', 0.28);
  const rng = createRng(702);
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = '#5ea13e';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawSandCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#dccb95', 14, 801, '#cbb67c', 0.24);
  const rng = createRng(802);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = '#eadcae';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawBricksCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  const rng = createRng(901);
  // Warm pale mortar base
  paintNoise(ctx, '#beb6ab', 8, 902);
  for (let row = 0; row < 4; row++) {
    const y0 = row * 4;
    const offset = row % 2 === 0 ? 0 : 4;
    for (let x = 0; x < 16; x++) {
      const shifted = (x + offset) % 8;
      if (shifted === 0) continue;
      for (let y = y0; y < y0 + 3; y++) {
        const hueShift = (rng() - 0.5) * 18;
        const shade = row % 2 === 0 ? 0 : -6;
        ctx.fillStyle = rgbStr(156 + hueShift + shade, 82 + hueShift * 0.5, 64 + hueShift * 0.45);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return canvas;
}

function drawGlassCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
  ctx.fillRect(0, 0, 16, 16);
  // Crisp cyan-white glass border
  ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillRect(15, 0, 1, 16);
  // Diagonal sheen pixels
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(2, 2, 2, 1);
  ctx.fillRect(2, 3, 1, 1);
  ctx.fillRect(11, 12, 2, 1);
  ctx.fillRect(12, 11, 1, 1);
  return canvas;
}

function drawObsidianCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#241b35', 14, 1101, '#432f62', 0.16);
  const rng = createRng(1102);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#120d1b' : '#57417e';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawMetalBlockCanvas(baseHex: string, lightHex: string, darkHex: string, seed: number): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, baseHex, 10, seed);
  // Beveled frame
  ctx.fillStyle = lightHex;
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillRect(2, 2, 11, 1);
  ctx.fillRect(2, 2, 1, 11);

  ctx.fillStyle = darkHex;
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(15, 0, 1, 16);
  ctx.fillRect(2, 13, 12, 1);
  ctx.fillRect(13, 2, 1, 12);

  // Inner specular sparkle
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.35;
  ctx.fillRect(3, 3, 3, 1);
  ctx.fillRect(3, 4, 1, 2);
  ctx.globalAlpha = 1;
  return canvas;
}

function drawGlowstoneCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#c89232', 20, 1401, '#8c5d19', 0.25);
  const rng = createRng(1402);
  for (let i = 0; i < 42; i++) {
    const bright = rng() > 0.35 ? '#ffe794' : '#fff7cf';
    ctx.fillStyle = bright;
    ctx.fillRect(Math.floor(rng() * 15), Math.floor(rng() * 15), rng() > 0.5 ? 2 : 1, rng() > 0.5 ? 2 : 1);
  }
  return canvas;
}

function drawQuartzCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#ebe5dc', 8, 1501, '#d8d0c4', 0.14);
  ctx.fillStyle = '#f6f2ec';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillStyle = '#cbc2b5';
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(15, 0, 1, 16);
  return canvas;
}

function drawStoneBricksCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#808486', 10, 1601, '#6f7274', 0.2);
  ctx.fillStyle = '#5a5c5e';
  ctx.fillRect(0, 7, 16, 1);
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(7, 0, 1, 7);
  ctx.fillRect(15, 8, 1, 7);
  ctx.fillRect(3, 8, 1, 7);
  ctx.fillStyle = '#9b9fa1';
  ctx.fillRect(0, 0, 7, 1);
  ctx.fillRect(8, 0, 8, 1);
  ctx.fillRect(0, 8, 3, 1);
  ctx.fillRect(4, 8, 11, 1);
  return canvas;
}

function drawGraniteCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#9c6e59', 22, 1651, '#b88b76', 0.26);
  const rng = createRng(1652);
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#6d473a' : '#d6b6a5';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawDioriteCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#c9c9c7', 18, 1701, '#929292', 0.28);
  const rng = createRng(1702);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = rng() > 0.45 ? '#e4e4e2' : '#737373';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
  }
  return canvas;
}

function drawAndesiteCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#878a8b', 16, 1751, '#6a6d6e', 0.24);
  const rng = createRng(1752);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#a1a4a5' : '#585b5c';
    ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 2, 1);
  }
  return canvas;
}

function drawDeepslateCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#474a50', 14, 1801, '#34363b', 0.25);
  const rng = createRng(1802);
  for (let y = 0; y < 16; y += 2) {
    ctx.fillStyle = rng() > 0.5 ? '#585b63' : '#2d2f34';
    ctx.fillRect(Math.floor(rng() * 12), y, 4, 1);
  }
  return canvas;
}

function drawWaterCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#2b82e3', 14, 1851, '#3ca0f8', 0.28);
  const rng = createRng(1852);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = '#8ad3ff';
    ctx.fillRect(Math.floor(rng() * 13), Math.floor(rng() * 16), 3, 1);
  }
  return canvas;
}

function drawLavaCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  paintNoise(ctx, '#ea580c', 22, 1901, '#b91c1c', 0.26);
  const rng = createRng(1902);
  for (let i = 0; i < 34; i++) {
    ctx.fillStyle = rng() > 0.35 ? '#facc15' : '#fef08a';
    ctx.fillRect(Math.floor(rng() * 15), Math.floor(rng() * 15), rng() > 0.6 ? 2 : 1, 1);
  }
  return canvas;
}

function toTexture(canvas: HTMLCanvasElement, maxAnisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

export interface BlockTextureBundle {
  materials: Record<BlockId, THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[]>;
  textures: THREE.Texture[];
  icons: Record<BlockId, string>;
}

/** Generate cached 2D isometric-like block preview icons for UI swatches */
let cachedIcons: Record<BlockId, string> | null = null;

export function getBlockIcons(): Record<BlockId, string> {
  if (cachedIcons) return cachedIcons;
  const canvases = buildBlockCanvases();
  const icons = {} as Record<BlockId, string>;
  (Object.keys(canvases) as BlockId[]).forEach((id) => {
    icons[id] = canvases[id].side.toDataURL('image/png');
  });
  cachedIcons = icons;
  return icons;
}

function buildBlockCanvases(): Record<
  BlockId,
  { top: HTMLCanvasElement; side: HTMLCanvasElement; bottom: HTMLCanvasElement }
> {
  const dirt = drawDirtCanvas();
  const grassTop = drawGrassTopCanvas();
  const grassSide = drawGrassSideCanvas();
  const stone = drawStoneCanvas();
  const cobble = drawCobblestoneCanvas();
  const planks = drawOakPlanksCanvas();
  const logSide = drawOakLogSideCanvas();
  const logTop = drawOakLogTopCanvas();
  const leaves = drawLeavesCanvas();
  const sand = drawSandCanvas();
  const bricks = drawBricksCanvas();
  const glass = drawGlassCanvas();
  const obsidian = drawObsidianCanvas();
  const gold = drawMetalBlockCanvas('#e5b93a', '#fae078', '#a97e12', 1201);
  const diamond = drawMetalBlockCanvas('#4ad7d1', '#b4fffc', '#1a8e8a', 1301);
  const glowstone = drawGlowstoneCanvas();
  const quartz = drawQuartzCanvas();
  const stoneBricks = drawStoneBricksCanvas();
  const granite = drawGraniteCanvas();
  const diorite = drawDioriteCanvas();
  const andesite = drawAndesiteCanvas();
  const deepslate = drawDeepslateCanvas();
  const water = drawWaterCanvas();
  const lava = drawLavaCanvas();

  return {
    dirt: { top: dirt, side: dirt, bottom: dirt },
    grass: { top: grassTop, side: grassSide, bottom: dirt },
    cobblestone: { top: cobble, side: cobble, bottom: cobble },
    stone: { top: stone, side: stone, bottom: stone },
    stone_bricks: { top: stoneBricks, side: stoneBricks, bottom: stoneBricks },
    granite: { top: granite, side: granite, bottom: granite },
    diorite: { top: diorite, side: diorite, bottom: diorite },
    andesite: { top: andesite, side: andesite, bottom: andesite },
    deepslate: { top: deepslate, side: deepslate, bottom: deepslate },
    oak_planks: { top: planks, side: planks, bottom: planks },
    oak_log: { top: logTop, side: logSide, bottom: logTop },
    oak_leaves: { top: leaves, side: leaves, bottom: leaves },
    sand: { top: sand, side: sand, bottom: sand },
    bricks: { top: bricks, side: bricks, bottom: bricks },
    glass: { top: glass, side: glass, bottom: glass },
    obsidian: { top: obsidian, side: obsidian, bottom: obsidian },
    gold_block: { top: gold, side: gold, bottom: gold },
    diamond_block: { top: diamond, side: diamond, bottom: diamond },
    glowstone: { top: glowstone, side: glowstone, bottom: glowstone },
    quartz: { top: quartz, side: quartz, bottom: quartz },
    water: { top: water, side: water, bottom: water },
    lava: { top: lava, side: lava, bottom: lava },
  };
}

export function createBlockMaterials(maxAnisotropy: number): BlockTextureBundle {
  const canvases = buildBlockCanvases();
  const textures: THREE.Texture[] = [];
  const materials = {} as Record<BlockId, THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[]>;
  const icons = {} as Record<BlockId, string>;

  const makeMat = (
    canvas: HTMLCanvasElement,
    opts: {
      roughness: number;
      metalness: number;
      transparent?: boolean;
      opacity?: number;
      emissive?: string;
      emissiveIntensity?: number;
    },
  ): THREE.MeshStandardMaterial => {
    const map = toTexture(canvas, maxAnisotropy);
    textures.push(map);
    return new THREE.MeshStandardMaterial({
      map,
      roughness: opts.roughness,
      metalness: opts.metalness,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: opts.transparent ? false : true,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveMap: opts.emissive ? map : null,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    });
  };

  const spec: Record<
    BlockId,
    {
      roughness: number;
      metalness: number;
      transparent?: boolean;
      opacity?: number;
      emissive?: string;
      emissiveIntensity?: number;
    }
  > = {
    dirt: { roughness: 0.96, metalness: 0.0 },
    grass: { roughness: 0.94, metalness: 0.0 },
    cobblestone: { roughness: 0.9, metalness: 0.02 },
    stone: { roughness: 0.88, metalness: 0.02 },
    stone_bricks: { roughness: 0.86, metalness: 0.02 },
    granite: { roughness: 0.88, metalness: 0.02 },
    diorite: { roughness: 0.84, metalness: 0.02 },
    andesite: { roughness: 0.86, metalness: 0.02 },
    deepslate: { roughness: 0.82, metalness: 0.08 },
    oak_planks: { roughness: 0.85, metalness: 0.0 },
    oak_log: { roughness: 0.92, metalness: 0.0 },
    oak_leaves: { roughness: 0.9, metalness: 0.0 },
    sand: { roughness: 0.96, metalness: 0.0 },
    bricks: { roughness: 0.86, metalness: 0.02 },
    glass: { roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.5 },
    obsidian: { roughness: 0.34, metalness: 0.22 },
    gold_block: { roughness: 0.24, metalness: 0.86 },
    diamond_block: { roughness: 0.18, metalness: 0.65 },
    glowstone: { roughness: 0.52, metalness: 0.0, emissive: '#f5b841', emissiveIntensity: 0.85 },
    quartz: { roughness: 0.42, metalness: 0.04 },
    water: { roughness: 0.12, metalness: 0.06, transparent: true, opacity: 0.7 },
    lava: { roughness: 0.35, metalness: 0.0, emissive: '#ff5219', emissiveIntensity: 1.25 },
  };

  (Object.keys(canvases) as BlockId[]).forEach((id) => {
    const entry = canvases[id];
    const opts = spec[id];
    icons[id] = entry.side.toDataURL('image/png');
    if (entry.top === entry.side && entry.bottom === entry.side) {
      materials[id] = makeMat(entry.side, opts);
    } else {
      const sideMat = makeMat(entry.side, opts);
      const topMat = makeMat(entry.top, opts);
      const bottomMat = makeMat(entry.bottom, opts);
      // BoxGeometry material order: +x, -x, +y, -y, +z, -z
      materials[id] = [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
    }
  });

  cachedIcons = icons;
  return { materials, textures, icons };
}

export function createGrassSkirtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(32);
  paintNoise(ctx, '#619942', 14, 2101, '#528336', 0.22);
  const rng = createRng(2102);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = '#73ab4e';
    ctx.fillRect(Math.floor(rng() * 32), Math.floor(rng() * 32), 1, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}
