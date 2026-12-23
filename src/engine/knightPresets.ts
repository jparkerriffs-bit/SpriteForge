import {
  KNIGHT_FRAME_MANIFEST,
  KNIGHT_SHEET_HEIGHT,
  KNIGHT_SHEET_WIDTH,
  ORIGINAL_KNIGHT_SHEET_URL,
} from './knightManifest';
import type { AnimationClip, GeneralConfig } from './types';

export { KNIGHT_SHEET_HEIGHT, KNIGHT_SHEET_WIDTH, ORIGINAL_KNIGHT_SHEET_URL };

export const ORIGINAL_KNIGHT: GeneralConfig = {
  id: 'knight-original',
  name: 'Azure Knight',
  title: 'Original Knight Reference Sheet',
  lore: 'Original 16-bit Knight sprite sheet packed from all 476 uploaded animation frames — bare muscular torso, dark warrior hair, olive-sage greaves, royal blue waist sash, brown boots, sword slash, and flame attacks.',
  isOriginal: true,
  spriteClass: 'knight',
  accentHex: '#333FCB',
  headdressStyle: 'knight-original',
  ornamentStyle: 'knight-bare',
  sculptDepth: 0,
  bodyBulk: 0,
  capeEnabled: false,
  allowTipExtensions: false,
  accentTips: false,
  ramps: {
    feather: {
      shadow: '#0B0F0B',
      dark: '#171B17',
      mid: '#2F332F',
      light: '#4B574B',
      highlight: '#677767',
    },
    headdressInner: {
      shadow: '#171B17',
      dark: '#373F37',
      mid: '#4B574B',
      light: '#677767',
      highlight: '#778F77',
    },
    garment: {
      shadow: '#0F0F3B',
      dark: '#23336F',
      mid: '#333FCB',
      light: '#4B53D3',
      highlight: '#878BEB',
    },
    trim: {
      shadow: '#433B2B',
      dark: '#5F573F',
      mid: '#7F7757',
      light: '#8F8363',
      highlight: '#9F936F',
    },
    skin: {
      shadow: '#432B2B',
      dark: '#734B43',
      mid: '#9F6B5B',
      light: '#BF8367',
      highlight: '#DF9773',
    },
    wood: {
      shadow: '#1B170F',
      dark: '#3F3323',
      mid: '#5B4733',
      light: '#7B5F43',
      highlight: '#9B7753',
    },
    magic: {
      shadow: '#7F0707',
      dark: '#A35B23',
      mid: '#DB8707',
      light: '#DF9B1F',
      highlight: '#EFC75B',
    },
    crestAccent: {
      shadow: '#2F332F',
      dark: '#4B574B',
      mid: '#677767',
      light: '#8F8363',
      highlight: '#9F936F',
    },
  },
};

export const DEFAULT_FOUR_KNIGHTS: GeneralConfig[] = [
  {
    id: 'knight-classic',
    name: 'Classic Knight',
    title: 'Custom Pants & Tunic Warrior',
    lore: 'Faithful to the original bare-torso warrior silhouette with dark hair and boots — built specifically for crisp custom Pants and Tunic recolors (or optional Cloth Tunic & Armor) across all 476 frames.',
    spriteClass: 'knight',
    accentHex: '#DC2626',
    headdressStyle: 'knight-original',
    ornamentStyle: 'knight-bare',
    sculptDepth: 0.7,
    bodyBulk: 0,
    capeEnabled: false,
    allowTipExtensions: false,
    accentTips: false,
    ramps: {
      // Steel helm if toggled on
      feather: {
        shadow: '#181E29',
        dark: '#38465C',
        mid: '#647894',
        light: '#98AEC9',
        highlight: '#D7E5F5',
      },
      // Pants color (deep charcoal-slate default, fully customizable)
      headdressInner: {
        shadow: '#161B24',
        dark: '#2D3748',
        mid: '#4A5A73',
        light: '#7488A6',
        highlight: '#B4C5DC',
      },
      // Tunic color (rich royal crimson default, fully customizable)
      garment: {
        shadow: '#3B0810',
        dark: '#7A1420',
        mid: '#C42232',
        light: '#E84A52',
        highlight: '#FF9494',
      },
      // Belt & buckle trim
      trim: {
        shadow: '#5E380C',
        dark: '#965F14',
        mid: '#CC8E24',
        light: '#EBC046',
        highlight: '#FCE688',
      },
      // Original warm bronze skin
      skin: {
        shadow: '#432B2B',
        dark: '#734B43',
        mid: '#9F6B5B',
        light: '#BF8367',
        highlight: '#DF9773',
      },
      // Original leather boots
      wood: {
        shadow: '#1B170F',
        dark: '#3F3323',
        mid: '#5B4733',
        light: '#7B5F43',
        highlight: '#9B7753',
      },
      // Flame FX
      magic: {
        shadow: '#7F0707',
        dark: '#A35B23',
        mid: '#DB8707',
        light: '#DF9B1F',
        highlight: '#EFC75B',
      },
      // Crest accent if helm toggled on
      crestAccent: {
        shadow: '#3B0810',
        dark: '#7A1420',
        mid: '#C42232',
        light: '#E84A52',
        highlight: '#FF9494',
      },
    },
  },
  {
    id: 'knight-crimson',
    name: 'Crimson Templar',
    title: 'Plumed Steel Greathelm Knight',
    lore: 'Forged silver-steel helmet topped with a sweeping crimson horsehair plume, sculpted steel breastplate, gilded waist clasp, royal crimson tabard sash, and tempered broadsword across all 476 frames.',
    spriteClass: 'knight',
    accentHex: '#C92A35',
    headdressStyle: 'knight-plume',
    ornamentStyle: 'knight-cuirass',
    sculptDepth: 0.8,
    bodyBulk: 0.45,
    capeEnabled: true,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      // Forged silver-steel helmet & cuirass plate
      feather: {
        shadow: '#1A212E',
        dark: '#3C4A61',
        mid: '#6B7E99',
        light: '#9FB3CC',
        highlight: '#DCE7F5',
      },
      // Dark gunmetal steel greaves
      headdressInner: {
        shadow: '#141821',
        dark: '#2D3647',
        mid: '#4C5A70',
        light: '#7587A1',
        highlight: '#A9BAD1',
      },
      // Royal crimson heraldic sash & cape
      garment: {
        shadow: '#380910',
        dark: '#751520',
        mid: '#B82330',
        light: '#DF484A',
        highlight: '#F78A82',
      },
      // Antique gold belt clasp & pauldrons trim
      trim: {
        shadow: '#633B0E',
        dark: '#996417',
        mid: '#CC9426',
        light: '#EBC046',
        highlight: '#FCE688',
      },
      // Warm painterly 16-bit warrior skin
      skin: {
        shadow: '#452A26',
        dark: '#754A3E',
        mid: '#A66D59',
        light: '#C98C70',
        highlight: '#E6AE8F',
      },
      // Dark chestnut leather war-boots & gloves
      wood: {
        shadow: '#17100C',
        dark: '#332218',
        mid: '#523827',
        light: '#735037',
        highlight: '#946B4C',
      },
      // Blazing ember-gold flame FX
      magic: {
        shadow: '#7D1908',
        dark: '#BD420B',
        mid: '#EB7C15',
        light: '#FCB842',
        highlight: '#FFF2A6',
      },
      // Crimson plume crest & silver-bright blade accent
      crestAccent: {
        shadow: '#420A12',
        dark: '#851624',
        mid: '#CC2836',
        light: '#ED5858',
        highlight: '#FFA399',
      },
    },
  },
  {
    id: 'knight-obsidian',
    name: 'Obsidian Dreadknight',
    title: 'Horned Black-Iron Vanguard',
    lore: 'Dark obsidian-iron greathelm crowned by curved ivory-steel war horns, charcoal-forged cuirass with bronze rivets, deep royal-violet battle sash, dark war-boots, and arcane crimson-ember aura.',
    spriteClass: 'knight',
    accentHex: '#8B5CF6',
    headdressStyle: 'knight-horned',
    ornamentStyle: 'knight-cuirass',
    sculptDepth: 0.85,
    bodyBulk: 0.6,
    capeEnabled: true,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      // Forged obsidian-iron helmet & dark plate
      feather: {
        shadow: '#0E0D14',
        dark: '#252436',
        mid: '#42415C',
        light: '#6A698A',
        highlight: '#A6A6C4',
      },
      // Smoked dark steel greaves
      headdressInner: {
        shadow: '#0B0B12',
        dark: '#1D1E2B',
        mid: '#34364A',
        light: '#545773',
        highlight: '#8286A6',
      },
      // Imperial dark violet sash & cloak
      garment: {
        shadow: '#1C0B36',
        dark: '#3D1975',
        mid: '#6732B8',
        light: '#915CE0',
        highlight: '#C8A6FA',
      },
      // Aged bronze-gold armor inlays
      trim: {
        shadow: '#4A2B11',
        dark: '#7A4B1E',
        mid: '#AD7232',
        light: '#D49B53',
        highlight: '#F2C98A',
      },
      // Weathered bronze warrior skin
      skin: {
        shadow: '#3B2524',
        dark: '#69433D',
        mid: '#946356',
        light: '#B8826E',
        highlight: '#D6A48E',
      },
      // Blackened leather boots
      wood: {
        shadow: '#0F0D12',
        dark: '#221E29',
        mid: '#393342',
        light: '#554E61',
        highlight: '#787085',
      },
      // Violet-magenta hellfire glow
      magic: {
        shadow: '#4A0B3B',
        dark: '#8C176B',
        mid: '#D4339E',
        light: '#FA78C8',
        highlight: '#FFD1ED',
      },
      // Weathered bone-ivory curved helm horns
      crestAccent: {
        shadow: '#3B352B',
        dark: '#6E6352',
        mid: '#A69880',
        light: '#D4C7AD',
        highlight: '#F5EDD8',
      },
    },
  },
  {
    id: 'knight-paladin',
    name: 'Solar Paladin',
    title: 'Crowned Royal Gold Champion',
    lore: 'Sun-gilded crowned sallet helm, radiant ivory-and-gold paladin cuirass, emerald-teal royal battle sash, burnished golden greave trim, and solar fire radiance.',
    spriteClass: 'knight',
    accentHex: '#D99B26',
    headdressStyle: 'knight-crowned',
    ornamentStyle: 'knight-paladin',
    sculptDepth: 0.78,
    bodyBulk: 0.55,
    capeEnabled: true,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      // Sun-burnished royal gold helm & breastplate
      feather: {
        shadow: '#4F2F0A',
        dark: '#875612',
        mid: '#C48B23',
        light: '#E6B947',
        highlight: '#FFF099',
      },
      // Warm ivory-silver armored greaves
      headdressInner: {
        shadow: '#2B2924',
        dark: '#575347',
        mid: '#87816E',
        light: '#B8B19B',
        highlight: '#E6DFC8',
      },
      // Royal emerald-teal tabard sash & cape
      garment: {
        shadow: '#062620',
        dark: '#0F5447',
        mid: '#198773',
        light: '#35B89D',
        highlight: '#82E6CE',
      },
      // Bright sun-gold crown & belt buckle
      trim: {
        shadow: '#693B0B',
        dark: '#A36614',
        mid: '#DBA121',
        light: '#F7CE4A',
        highlight: '#FFF7AD',
      },
      // Warm sun-tanned skin
      skin: {
        shadow: '#4A2B24',
        dark: '#7D4C3C',
        mid: '#B07258',
        light: '#D49574',
        highlight: '#F0BC99',
      },
      // Rich saddle-brown boots
      wood: {
        shadow: '#24150B',
        dark: '#472B16',
        mid: '#6E4524',
        light: '#946238',
        highlight: '#B88454',
      },
      // Pure solar flare gold
      magic: {
        shadow: '#783405',
        dark: '#BD600B',
        mid: '#F09816',
        light: '#FFD04D',
        highlight: '#FFF8B8',
      },
      // Gleaming gilded crown crest
      crestAccent: {
        shadow: '#693B0B',
        dark: '#A36614',
        mid: '#DBA121',
        light: '#F7CE4A',
        highlight: '#FFF7AD',
      },
    },
  },
  {
    id: 'knight-frost',
    name: 'Frost Vanguard',
    title: 'Winged-Crest Northern Knight',
    lore: 'Swept silver-winged war-helm, hardened frost-steel brigandine chestguard, arctic cobalt sash, fur-rimmed leather war-boots, and glacial-blue flame arcs.',
    spriteClass: 'knight',
    accentHex: '#38BDF8',
    headdressStyle: 'knight-winged',
    ornamentStyle: 'knight-brigandine',
    sculptDepth: 0.76,
    bodyBulk: 0.4,
    capeEnabled: false,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      // Arctic blue-silver forged steel helm & brigandine
      feather: {
        shadow: '#112136',
        dark: '#284A70',
        mid: '#4C7BA8',
        light: '#8AB7DE',
        highlight: '#DCF0FF',
      },
      // Deep slate-frost greaves
      headdressInner: {
        shadow: '#111A29',
        dark: '#253954',
        mid: '#3F5D82',
        light: '#688CB5',
        highlight: '#A6C6E6',
      },
      // Glacial cyan-cobalt sash
      garment: {
        shadow: '#092338',
        dark: '#114F7A',
        mid: '#1D84BD',
        light: '#47BAEB',
        highlight: '#A8E8FF',
      },
      // Brushed platinum-silver clasps
      trim: {
        shadow: '#364252',
        dark: '#62738A',
        mid: '#97A8BF',
        light: '#C9D6E6',
        highlight: '#F5FAFF',
      },
      // Fair Nordic skin
      skin: {
        shadow: '#422B2B',
        dark: '#704B46',
        mid: '#A17165',
        light: '#C79685',
        highlight: '#E6BCA8',
      },
      // Dark weathered wolf-hide boots
      wood: {
        shadow: '#14181F',
        dark: '#2B323D',
        mid: '#475161',
        light: '#69758A',
        highlight: '#919EB3',
      },
      // Crisp glacial-cyan flame FX
      magic: {
        shadow: '#0A466E',
        dark: '#1482BD',
        mid: '#38BFF5',
        light: '#91E5FF',
        highlight: '#EBFAFF',
      },
      // Bright pearl-frost wings
      crestAccent: {
        shadow: '#2D435C',
        dark: '#577799',
        mid: '#8FB2D4',
        light: '#C9E1F5',
        highlight: '#F5FBFF',
      },
    },
  },
];

export const KNIGHT_HELM_STYLE_META: Array<{
  id: GeneralConfig['headdressStyle'];
  label: string;
  summary: string;
}> = [
  {
    id: 'knight-plume',
    label: 'Plumed Greathelm',
    summary: 'Steel battle helm topped with a swept horsehair war-plume',
  },
  {
    id: 'knight-horned',
    label: 'Horned Iron Helm',
    summary: 'Dark war-helm flanked by curved twin horns',
  },
  {
    id: 'knight-crowned',
    label: 'Crowned Sallet',
    summary: 'Royal gilded battle-crown crest mounted on a steel helm',
  },
  {
    id: 'knight-winged',
    label: 'Winged Vanguard Helm',
    summary: 'Swept silver side-wings framing a forged war-helm',
  },
  {
    id: 'knight-spiked',
    label: 'Spiked Barbute',
    summary: 'Tall central forged spear-finial atop a visor helm',
  },
  {
    id: 'knight-original',
    label: 'Original Warrior Hair',
    summary: 'Classic unmodified silhouette (palette remap only)',
  },
];

export const KNIGHT_ARMOR_STYLE_META: Array<{
  id: GeneralConfig['ornamentStyle'];
  label: string;
}> = [
  { id: 'knight-bare', label: 'Bare Muscular Torso (Original)' },
  { id: 'knight-tunic', label: 'Cloth Battle Tunic (Uses Tunic Color)' },
  { id: 'knight-cuirass', label: 'Sculpted Steel Cuirass & Pauldrons' },
  { id: 'knight-paladin', label: 'Royal Heavy Paladin Plate' },
  { id: 'knight-brigandine', label: 'Reinforced Brigandine Vest' },
];

// Helper to resolve exact frame rectangles from the packed manifest by original frame number
function pickFrames(origNums: number[]): Array<{ x: number; y: number; w: number; h: number }> {
  const byNum = new Map(KNIGHT_FRAME_MANIFEST.map((f) => [f.origNum, f]));
  return origNums
    .map((n) => byNum.get(n))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
    .map(({ x, y, w, h }) => ({ x, y, w, h }));
}

function pickOne(origNum: number): { x: number; y: number; w: number; h: number } {
  const found = KNIGHT_FRAME_MANIFEST.find((f) => f.origNum === origNum) ?? KNIGHT_FRAME_MANIFEST[0];
  return { x: found.x, y: found.y, w: found.w, h: found.h };
}

/** Curated Knight animation clips built directly from the verified 476-frame atlas */
export const KNIGHT_ANIMATIONS: AnimationClip[] = [
  {
    id: 'knight-march',
    name: 'Front March',
    description: 'Forward combat stride verifying helmet crest and cuirass readability',
    defaultFps: 9,
    frames: pickFrames([168, 169, 170, 171, 172]),
  },
  {
    id: 'knight-kick',
    name: 'High Kick',
    description: 'Dynamic spinning high-kick combat strike across front and diagonal stances',
    defaultFps: 8,
    frames: pickFrames([1110, 1111, 1112, 1113, 1114, 1115, 1116, 1117]),
  },
  {
    id: 'knight-ready',
    name: 'Battle Stance',
    description: 'Heroic idle and battle-ready salute cycle',
    defaultFps: 7,
    frames: pickFrames([1910, 1911, 1912, 1913, 1914, 1915, 1916, 1917]),
  },
  {
    id: 'knight-torch',
    name: 'Flame Strike',
    description: 'Fiery torch attack and ember glow animation frames',
    defaultFps: 8,
    frames: pickFrames([850, 851, 852, 853, 854, 855]),
  },
  {
    id: 'knight-cheer',
    name: 'Victory Cheer',
    description: 'Raised-arms battle cry verifying upper-head crest clearance',
    defaultFps: 7,
    frames: pickFrames([510, 511, 512, 513]),
  },
  {
    id: 'knight-side-march',
    name: 'Side Stride',
    description: 'Profile movement verifying side-angle helm and armor consistency',
    defaultFps: 9,
    frames: pickFrames([178, 179, 180, 181, 182]),
  },
  {
    id: 'knight-knockdown',
    name: 'Knockdown & Shock',
    description: 'Fall sequence and electrocuted shock frames',
    defaultFps: 6,
    frames: pickFrames([1470, 1471, 1472, 1473, 1474, 2110, 2111]),
  },
];

/** Heroic battle-ready showcase frame (G00 front power stride #169) */
export const KNIGHT_HERO_SHOWCASE_FRAME = pickOne(169);
/** Clean standing front-facing showcase frame (G18 front stance #1913) */
export const KNIGHT_STANDING_SHOWCASE_FRAME = pickOne(1913);
/** Clean side profile showcase frame (G00 side stride #179) */
export const KNIGHT_SIDE_SHOWCASE_FRAME = pickOne(179);
/** Flame attack showcase frame (G08 flame #851) */
export const KNIGHT_FLAME_SHOWCASE_FRAME = pickOne(851);
