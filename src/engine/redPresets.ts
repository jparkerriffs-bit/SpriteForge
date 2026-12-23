import {
  ORIGINAL_RED_SHEET_URL,
  RED_FRAME_MANIFEST,
  RED_SHEET_HEIGHT,
  RED_SHEET_WIDTH,
} from './redManifest';
import type { AnimationClip, GeneralConfig } from './types';

export { ORIGINAL_RED_SHEET_URL, RED_SHEET_HEIGHT, RED_SHEET_WIDTH };

export const ORIGINAL_RED: GeneralConfig = {
  id: 'red-original',
  name: 'Original Red',
  title: 'Original Red Shaman Reference Sheet',
  lore: 'Original 265-frame Red Shaman sprite sheet packed directly from all uploaded PNG frames — horned tribal bone-crest headdress with scarlet bindings, crimson ceremonial vestments, gold collar and wrist cuffs, dark staff, magenta lightning spells, and phase-warp ghosts.',
  isOriginal: true,
  spriteClass: 'general',
  accentHex: '#DC2626',
  headdressStyle: 'original-halo',
  ornamentStyle: 'none',
  sculptDepth: 0,
  bodyBulk: 0,
  capeEnabled: false,
  allowTipExtensions: false,
  accentTips: false,
  ramps: {
    feather: {
      shadow: '#1B170F',
      dark: '#6F674B',
      mid: '#8F8363',
      light: '#9F936F',
      highlight: '#BFB383',
    },
    headdressInner: {
      shadow: '#0B0B07',
      dark: '#0B0F0B',
      mid: '#1B170F',
      light: '#3B3323',
      highlight: '#5F573F',
    },
    garment: {
      shadow: '#5F0707',
      dark: '#7F0707',
      mid: '#A31300',
      light: '#B73B1F',
      highlight: '#C7734B',
    },
    trim: {
      shadow: '#87531B',
      dark: '#A37713',
      mid: '#BF9327',
      light: '#DBB33F',
      highlight: '#FBD75F',
    },
    skin: {
      shadow: '#533733',
      dark: '#734B43',
      mid: '#9F6B5B',
      light: '#BF8367',
      highlight: '#DF9773',
    },
    wood: {
      shadow: '#1B170F',
      dark: '#3F3323',
      mid: '#5B4733',
      light: '#6F674B',
      highlight: '#8F8363',
    },
    magic: {
      shadow: '#672B67',
      dark: '#873787',
      mid: '#B367B7',
      light: '#C78BC7',
      highlight: '#D7AFD7',
    },
    crestAccent: {
      shadow: '#5F0707',
      dark: '#7F0707',
      mid: '#A31300',
      light: '#B73B1F',
      highlight: '#E5533D',
    },
  },
};

function pickFrames(origNums: number[]): Array<{ x: number; y: number; w: number; h: number }> {
  const byNum = new Map(RED_FRAME_MANIFEST.map((f) => [f.origNum, f]));
  return origNums
    .map((n) => byNum.get(n))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
    .map(({ x, y, w, h }) => ({ x, y, w, h }));
}

function pickOne(origNum: number): { x: number; y: number; w: number; h: number } {
  const found = RED_FRAME_MANIFEST.find((f) => f.origNum === origNum) ?? RED_FRAME_MANIFEST[0];
  return { x: found.x, y: found.y, w: found.w, h: found.h };
}

function pickAlignedFrames(
  entries: Array<{ origNum: number; offsetX?: number; offsetY?: number }>
): Array<{ x: number; y: number; w: number; h: number; offsetX?: number; offsetY?: number }> {
  const byNum = new Map(RED_FRAME_MANIFEST.map((f) => [f.origNum, f]));
  return entries
    .map((entry) => {
      const found = byNum.get(entry.origNum);
      if (!found) return null;
      return {
        x: found.x,
        y: found.y,
        w: found.w,
        h: found.h,
        ...(entry.offsetX !== undefined ? { offsetX: entry.offsetX } : {}),
        ...(entry.offsetY !== undefined ? { offsetY: entry.offsetY } : {}),
      };
    })
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
}

/** Curated Original Red Shaman animation clips built from the verified 265-frame atlas */
export const RED_ANIMATIONS: AnimationClip[] = [
  {
    id: 'red-cast',
    name: 'Lightning Cast',
    description: 'Front-facing spell summon with crackling lightning arcs and glowing mask visor',
    defaultFps: 8,
    frames: pickAlignedFrames([
      { origNum: 7189, offsetX: 1, offsetY: -7 },
      { origNum: 7190, offsetX: 2, offsetY: -6 },
      { origNum: 7191, offsetX: 2, offsetY: -2 },
      { origNum: 7192, offsetX: -1, offsetY: 0 },
      { origNum: 7193, offsetX: 0, offsetY: -7 },
      { origNum: 7194, offsetX: 0, offsetY: -7 },
      { origNum: 7195, offsetX: 0, offsetY: -6 },
      { origNum: 7196, offsetX: -2, offsetY: -7 },
    ]),
  },
  {
    id: 'red-march',
    name: 'Front March',
    description: '8-frame front stride cycle verifying horned bone-crest balance and crimson vestments',
    defaultFps: 9,
    frames: pickFrames([7618, 7619, 7620, 7621, 7622, 7623, 7624, 7625]),
  },
  {
    id: 'red-staff',
    name: 'Staff Strike',
    description: 'Wide sweeping ceremonial staff attack across front stance',
    defaultFps: 8,
    frames: pickFrames([6979, 6980, 6981, 6982]),
  },
  {
    id: 'red-run',
    name: 'Battle Run',
    description: '5-frame forward sprint cycle',
    defaultFps: 9,
    frames: pickFrames([7423, 7424, 7425, 7426, 7427]),
  },
  {
    id: 'red-side-march',
    name: 'Side Stride',
    description: '8-frame side profile walk verifying horned headdress profile and staff alignment',
    defaultFps: 9,
    frames: pickFrames([7634, 7635, 7636, 7637, 7638, 7639, 7640, 7641]),
  },
  {
    id: 'red-phase',
    name: 'Phase Warp',
    description: 'Spell cast transitioning into ethereal phase-warp silhouette and recovery',
    defaultFps: 6,
    frames: pickFrames([7195, 7196, 7197, 7198, 7199, 7200]),
  },
  {
    id: 'red-idle',
    name: 'Ceremonial Idle',
    description: 'Front standing stance and staff salute',
    defaultFps: 6,
    frames: pickFrames([6899, 6900, 6901, 6902, 7753, 7754, 7755]),
  },
  {
    id: 'red-fall',
    name: 'Knockdown',
    description: 'Front blast fall and ground knockdown sequence',
    defaultFps: 7,
    frames: pickFrames([7828, 7829, 7830, 7831, 7832, 7833]),
  },
];

/** Dramatic front lightning cast frame (#7192) */
export const RED_HERO_SHOWCASE_FRAME = pickOne(7192);
/** Clean standing front-facing showcase frame (#6899) */
export const RED_STANDING_SHOWCASE_FRAME = pickOne(6899);
/** Clean side profile stride frame (#7636) */
export const RED_SIDE_SHOWCASE_FRAME = pickOne(7636);
/** Wide staff strike frame (#6981) */
export const RED_STAFF_SHOWCASE_FRAME = pickOne(6981);
/** Ethereal phase-warp ghost frame (#7197) */
export const RED_GHOST_SHOWCASE_FRAME = pickOne(7197);
