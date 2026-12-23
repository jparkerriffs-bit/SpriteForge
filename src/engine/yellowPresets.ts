import {
  ORIGINAL_YELLOW_SHEET_URL,
  YELLOW_FRAME_MANIFEST,
  YELLOW_SHEET_HEIGHT,
  YELLOW_SHEET_WIDTH,
} from './yellowManifest';
import type { AnimationClip, GeneralConfig } from './types';

export { ORIGINAL_YELLOW_SHEET_URL, YELLOW_SHEET_HEIGHT, YELLOW_SHEET_WIDTH };

export const ORIGINAL_YELLOW: GeneralConfig = {
  id: 'yellow-original',
  name: 'Original Yellow',
  title: 'Original Yellow Shaman Reference Sheet',
  lore: 'Original 265-frame Yellow Shaman sprite sheet packed directly from all uploaded PNG frames — carved dark-wood sun-mask with five crimson-and-gold radiating spokes, golden-yellow ceremonial vestments and cuffs, dark staff, magenta lightning spells, and phase-warp ghosts.',
  isOriginal: true,
  spriteClass: 'yellow',
  accentHex: '#EAB308',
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
      dark: '#332B1B',
      mid: '#5F573F',
      light: '#8F8363',
      highlight: '#BFB383',
    },
    headdressInner: {
      shadow: '#0B0F0B',
      dark: '#171B17',
      mid: '#2F332F',
      light: '#4B574B',
      highlight: '#677767',
    },
    garment: {
      shadow: '#87531B',
      dark: '#A37713',
      mid: '#BF9327',
      light: '#DBB33F',
      highlight: '#FBD75F',
    },
    trim: {
      shadow: '#87531B',
      dark: '#A37713',
      mid: '#BF9327',
      light: '#DBB33F',
      highlight: '#FBD75F',
    },
    skin: {
      shadow: '#432B2B',
      dark: '#734B43',
      mid: '#9F6B5B',
      light: '#BF8367',
      highlight: '#DF9773',
    },
    wood: {
      shadow: '#3F3323',
      dark: '#5B4733',
      mid: '#6B533B',
      light: '#7B5F43',
      highlight: '#87674B',
    },
    magic: {
      shadow: '#672B67',
      dark: '#873787',
      mid: '#A343A7',
      light: '#C78BC7',
      highlight: '#D7AFD7',
    },
    crestAccent: {
      shadow: '#2B1000',
      dark: '#3F0707',
      mid: '#4F231B',
      light: '#6B371F',
      highlight: '#A37713',
    },
  },
};

export const DEFAULT_FOUR_YELLOWS: GeneralConfig[] = [
  {
    id: 'yellow-crimson',
    name: 'Crimson Sun-Mask',
    title: 'Obsidian & Ruby Sun-Spoke Shaman',
    lore: 'Charred ebony-wood tribal mask with blazing crimson sun-spokes, burnished sun-gold bands, imperial scarlet vestments, and molten amber-orange lightning across all 265 frames.',
    spriteClass: 'yellow',
    accentHex: '#DC2626',
    headdressStyle: 'original-halo',
    ornamentStyle: 'none',
    sculptDepth: 0.75,
    bodyBulk: 0,
    capeEnabled: false,
    allowTipExtensions: false,
    accentTips: true,
    ramps: {
      feather: {
        shadow: '#120C0D',
        dark: '#2B1D1E',
        mid: '#4F3434',
        light: '#7D5854',
        highlight: '#B3897F',
      },
      headdressInner: {
        shadow: '#090608',
        dark: '#1C1014',
        mid: '#381E24',
        light: '#5C343A',
        highlight: '#855359',
      },
      garment: {
        shadow: '#4A0B12',
        dark: '#82141E',
        mid: '#C4222E',
        light: '#EB4D4B',
        highlight: '#FF9B8F',
      },
      trim: {
        shadow: '#78420C',
        dark: '#AD6B14',
        mid: '#DF9B22',
        light: '#F7C948',
        highlight: '#FFF2A6',
      },
      skin: {
        shadow: '#432B2B',
        dark: '#734B43',
        mid: '#9F6B5B',
        light: '#BF8367',
        highlight: '#DF9773',
      },
      wood: {
        shadow: '#261812',
        dark: '#452A1E',
        mid: '#633E2B',
        light: '#85573E',
        highlight: '#A67456',
      },
      magic: {
        shadow: '#7A1A06',
        dark: '#BA3B0A',
        mid: '#F26B18',
        light: '#FFB14A',
        highlight: '#FFF0A8',
      },
      crestAccent: {
        shadow: '#38050A',
        dark: '#6E0C16',
        mid: '#B51B27',
        light: '#E34242',
        highlight: '#FF8A7A',
      },
    },
  },
  {
    id: 'yellow-jade',
    name: 'Jade Sun-Mask',
    title: 'Sandstone & Turquoise Sun-Spoke Shaman',
    lore: 'Sun-bleached sandstone carved mask inlaid with luminous turquoise-jade sun-spokes, forest emerald vestments, antique gold bands, and ethereal mint-teal lightning.',
    spriteClass: 'yellow',
    accentHex: '#10B981',
    headdressStyle: 'original-halo',
    ornamentStyle: 'none',
    sculptDepth: 0.75,
    bodyBulk: 0,
    capeEnabled: false,
    allowTipExtensions: false,
    accentTips: true,
    ramps: {
      feather: {
        shadow: '#1D1C16',
        dark: '#423E2E',
        mid: '#756E52',
        light: '#ABA37E',
        highlight: '#DDD5B0',
      },
      headdressInner: {
        shadow: '#071412',
        dark: '#102B26',
        mid: '#1E4A42',
        light: '#337064',
        highlight: '#55998B',
      },
      garment: {
        shadow: '#093322',
        dark: '#126142',
        mid: '#1E9666',
        light: '#45CC93',
        highlight: '#9CF5CC',
      },
      trim: {
        shadow: '#704B10',
        dark: '#A6741B',
        mid: '#D9A42B',
        light: '#F5CF56',
        highlight: '#FFF4B0',
      },
      skin: {
        shadow: '#432B2B',
        dark: '#734B43',
        mid: '#9F6B5B',
        light: '#BF8367',
        highlight: '#DF9773',
      },
      wood: {
        shadow: '#2B2217',
        dark: '#4C3D29',
        mid: '#6E583C',
        light: '#917653',
        highlight: '#B39770',
      },
      magic: {
        shadow: '#09453B',
        dark: '#117D6B',
        mid: '#22C2A7',
        light: '#73F0D9',
        highlight: '#D1FFF5',
      },
      crestAccent: {
        shadow: '#082E30',
        dark: '#0E5C61',
        mid: '#18969C',
        light: '#45CED1',
        highlight: '#A6F7F7',
      },
    },
  },
  {
    id: 'yellow-frost',
    name: 'Glacier Sun-Mask',
    title: 'Silver-Frost & Sapphire Sun-Spoke Shaman',
    lore: 'Frosted silver-slate mask radiating icy cyan sun-spokes, bright platinum bands, deep glacial-blue vestments, and crackling arctic-blue lightning.',
    spriteClass: 'yellow',
    accentHex: '#38BDF8',
    headdressStyle: 'original-halo',
    ornamentStyle: 'none',
    sculptDepth: 0.75,
    bodyBulk: 0,
    capeEnabled: false,
    allowTipExtensions: false,
    accentTips: true,
    ramps: {
      feather: {
        shadow: '#111A26',
        dark: '#283B52',
        mid: '#4C6B8F',
        light: '#85A9CC',
        highlight: '#CFE5FA',
      },
      headdressInner: {
        shadow: '#08101A',
        dark: '#132438',
        mid: '#24405E',
        light: '#3D628A',
        highlight: '#6992BA',
      },
      garment: {
        shadow: '#0C244A',
        dark: '#174B8C',
        mid: '#257CD4',
        light: '#5CB2FA',
        highlight: '#BCE3FF',
      },
      trim: {
        shadow: '#3B4859',
        dark: '#677B94',
        mid: '#9CB2CC',
        light: '#D1E1F2',
        highlight: '#F5FAFF',
      },
      skin: {
        shadow: '#402B2E',
        dark: '#6E4B4B',
        mid: '#9C716C',
        light: '#C2968C',
        highlight: '#E3BCB0',
      },
      wood: {
        shadow: '#1B222B',
        dark: '#333F4F',
        mid: '#4F5F75',
        light: '#72849E',
        highlight: '#9BB0CC',
      },
      magic: {
        shadow: '#0B3F6E',
        dark: '#1575BF',
        mid: '#38B6FA',
        light: '#8CE0FF',
        highlight: '#E8FAFF',
      },
      crestAccent: {
        shadow: '#0A2E4D',
        dark: '#125B94',
        mid: '#2095E3',
        light: '#61CAFF',
        highlight: '#C7EEFF',
      },
    },
  },
  {
    id: 'yellow-void',
    name: 'Void Sun-Mask',
    title: 'Amethyst & Obsidian Sun-Spoke Shaman',
    lore: 'Smoked obsidian-iron mask crowned with royal amethyst sun-spokes, pale moon-silver bands, deep violet ceremonial vestments, and arcane ultraviolet lightning.',
    spriteClass: 'yellow',
    accentHex: '#A855F7',
    headdressStyle: 'original-halo',
    ornamentStyle: 'none',
    sculptDepth: 0.75,
    bodyBulk: 0,
    capeEnabled: false,
    allowTipExtensions: false,
    accentTips: true,
    ramps: {
      feather: {
        shadow: '#0E0B14',
        dark: '#251E36',
        mid: '#453B61',
        light: '#706394',
        highlight: '#A89CC9',
      },
      headdressInner: {
        shadow: '#08050D',
        dark: '#171024',
        mid: '#2C2042',
        light: '#473669',
        highlight: '#6D5894',
      },
      garment: {
        shadow: '#270D4A',
        dark: '#4F1B8C',
        mid: '#7E35D4',
        light: '#AD69FA',
        highlight: '#DEC2FF',
      },
      trim: {
        shadow: '#423E4D',
        dark: '#726C82',
        mid: '#A6A0BA',
        light: '#D5D0E6',
        highlight: '#F6F4FF',
      },
      skin: {
        shadow: '#3D282C',
        dark: '#6B4647',
        mid: '#966964',
        light: '#BA8B7E',
        highlight: '#DBAE9E',
      },
      wood: {
        shadow: '#17121F',
        dark: '#2E253D',
        mid: '#493B5E',
        light: '#695782',
        highlight: '#8D7AA8',
      },
      magic: {
        shadow: '#4A0C6E',
        dark: '#8518BA',
        mid: '#C742FA',
        light: '#E994FF',
        highlight: '#FAE3FF',
      },
      crestAccent: {
        shadow: '#2E0A47',
        dark: '#5E158A',
        mid: '#992CD4',
        light: '#CB69FA',
        highlight: '#EFC2FF',
      },
    },
  },
];

export const YELLOW_MASK_STYLE_META: Array<{
  id: GeneralConfig['headdressStyle'];
  label: string;
  summary: string;
}> = [
  {
    id: 'original-halo',
    label: '5-Ray Sun-Spoke Mask',
    summary: 'Original carved tribal mask with five radiating sun-spokes',
  },
];

export const YELLOW_ORNAMENT_STYLE_META: Array<{
  id: GeneralConfig['ornamentStyle'];
  label: string;
}> = [{ id: 'none', label: 'Original Carved Sun-Mask' }];

function pickFrames(origNums: number[]): Array<{ x: number; y: number; w: number; h: number }> {
  const byNum = new Map(YELLOW_FRAME_MANIFEST.map((f) => [f.origNum, f]));
  return origNums
    .map((n) => byNum.get(n))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
    .map(({ x, y, w, h }) => ({ x, y, w, h }));
}

function pickOne(origNum: number): { x: number; y: number; w: number; h: number } {
  const found =
    YELLOW_FRAME_MANIFEST.find((f) => f.origNum === origNum) ?? YELLOW_FRAME_MANIFEST[0];
  return { x: found.x, y: found.y, w: found.w, h: found.h };
}

function pickAlignedFrames(
  entries: Array<{ origNum: number; offsetX?: number; offsetY?: number }>
): Array<{ x: number; y: number; w: number; h: number; offsetX?: number; offsetY?: number }> {
  const byNum = new Map(YELLOW_FRAME_MANIFEST.map((f) => [f.origNum, f]));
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

/** Curated Original Yellow Shaman animation clips built from the verified 265-frame atlas */
export const YELLOW_ANIMATIONS: AnimationClip[] = [
  {
    id: 'yellow-cast',
    name: 'Lightning Cast',
    description: 'Front-facing spell summon with crackling lightning arcs and glowing mask visor',
    defaultFps: 8,
    frames: pickAlignedFrames([
      { origNum: 7259, offsetX: 2, offsetY: -7 },
      { origNum: 7260, offsetX: 3, offsetY: -6 },
      { origNum: 7261, offsetX: 2, offsetY: -4 },
      { origNum: 7262, offsetX: -1, offsetY: 0 },
      { origNum: 7263, offsetX: 0, offsetY: -7 },
      { origNum: 7264, offsetX: -1, offsetY: -7 },
      { origNum: 7265, offsetX: -1, offsetY: -5 },
      { origNum: 7266, offsetX: -2, offsetY: -7 },
    ]),
  },
  {
    id: 'yellow-march',
    name: 'Front March',
    description: '8-frame front stride cycle verifying sun-mask balance and golden vestments',
    defaultFps: 9,
    frames: pickFrames([7658, 7659, 7660, 7661, 7662, 7663, 7664, 7665]),
  },
  {
    id: 'yellow-staff',
    name: 'Staff Strike',
    description: 'Wide sweeping ceremonial staff attack across front stance',
    defaultFps: 8,
    frames: pickFrames([6999, 7000, 7001, 7002]),
  },
  {
    id: 'yellow-run',
    name: 'Battle Run',
    description: '5-frame forward sprint cycle',
    defaultFps: 9,
    frames: pickFrames([7448, 7449, 7450, 7451, 7452]),
  },
  {
    id: 'yellow-side-march',
    name: 'Side Stride',
    description: '8-frame side profile walk verifying mask profile and staff alignment',
    defaultFps: 9,
    frames: pickFrames([7674, 7675, 7676, 7677, 7678, 7679, 7680, 7681]),
  },
  {
    id: 'yellow-phase',
    name: 'Phase Warp',
    description: 'Spell cast transitioning into ethereal phase-warp silhouette and recovery',
    defaultFps: 6,
    frames: pickFrames([7265, 7266, 7267, 7268, 7269, 7270]),
  },
  {
    id: 'yellow-idle',
    name: 'Ceremonial Idle',
    description: 'Front standing stance and staff salute',
    defaultFps: 6,
    frames: pickFrames([6919, 6920, 6921, 6922, 7768, 7769, 7770]),
  },
  {
    id: 'yellow-fall',
    name: 'Knockdown',
    description: 'Front blast fall and ground knockdown sequence',
    defaultFps: 7,
    frames: pickFrames([7858, 7859, 7860, 7861, 7862, 7863]),
  },
];

/** Dramatic front lightning cast frame (#7262) */
export const YELLOW_HERO_SHOWCASE_FRAME = pickOne(7262);
/** Clean standing front-facing showcase frame (#6919) */
export const YELLOW_STANDING_SHOWCASE_FRAME = pickOne(6919);
/** Clean side profile stride frame (#7676) */
export const YELLOW_SIDE_SHOWCASE_FRAME = pickOne(7676);
/** Wide staff strike frame (#7001) */
export const YELLOW_STAFF_SHOWCASE_FRAME = pickOne(7001);
/** Ethereal phase-warp ghost frame (#7267) */
export const YELLOW_GHOST_SHOWCASE_FRAME = pickOne(7267);
