export type SpriteClass = 'general' | 'yellow' | 'knight';

export type HeaddressStyle =
  | 'original-halo'
  | 'sun-crest'
  | 'twin-horns'
  | 'iron-spires'
  | 'pharaoh-step'
  | 'split-plume'
  | 'winged-helm'
  | 'loki-horns'
  | 'jotunn-crown'
  | 'odin-helm'
  | 'lotus-crown'
  | 'halo-ring'
  | 'tribal-totem'
  | 'imperial-plume'
  | 'hooded-cowl'
  // Knight helm & crest silhouettes
  | 'knight-original'
  | 'knight-plume'
  | 'knight-horned'
  | 'knight-crowned'
  | 'knight-winged'
  | 'knight-spiked';

export type OrnamentStyle =
  | 'none'
  | 'ruby-diadem'
  | 'jade-serpent'
  | 'iron-visor'
  | 'glacier-gem'
  | 'gold-circlet'
  | 'norse-brow'
  | 'loki-crown'
  | 'jotunn-frost'
  | 'odin-allfather'
  // Knight cuirass / torso armor modes
  | 'knight-bare'
  | 'knight-tunic'
  | 'knight-brigandine'
  | 'knight-cuirass'
  | 'knight-paladin';

export interface ColorRamp {
  /** Darkest shadow / crevice hex */
  shadow: string;
  /** Mid-dark shade hex */
  dark: string;
  /** Primary midtone hex */
  mid: string;
  /** Bright light hex */
  light: string;
  /** Crisp specular highlight hex */
  highlight: string;
}

export interface GeneralConfig {
  id: string;
  name: string;
  title: string;
  lore: string;
  isOriginal?: boolean;
  spriteClass?: SpriteClass;
  specialTemplate?: 'thor' | 'loki' | 'jotunn' | 'odin';
  accentHex: string;
  headdressStyle: HeaddressStyle;
  ornamentStyle: OrnamentStyle;
  /** 0.2 to 1.0 - controls notch depth / horn curve / spire or plume prominence */
  sculptDepth: number;
  /** 0.0 to 1.0 - broadens shoulders, torso armor, arms, and war-boots (collision-free) */
  bodyBulk?: number;
  /** Whether to drape a flowing battle cape behind the torso and legs */
  capeEnabled?: boolean;
  /** 0 or 1 - whether to extend 1-2px tips into safe collision-free pixels */
  allowTipExtensions: boolean;
  /** Whether to add horn-tip/ridge material accent inside headdress/helm */
  accentTips: boolean;
  /** When true, omits the 1px dark outer silhouette on this character only */
  noDarkOutline?: boolean;
  ramps: {
    /** Generals: Outer feathers | Knights: Forged Helmet & Chestplate Steel */
    feather: ColorRamp;
    /** Generals: Inner crown shadow | Knights: Armored Greaves & Trousers */
    headdressInner: ColorRamp;
    /** Generals: Vestments | Knights: Heraldic Waist Sash & Banner Cloth */
    garment: ColorRamp;
    /** Generals: Gold trim | Knights: Armor Trim, Buckle & Crown Gold */
    trim: ColorRamp;
    /** Character skin tone */
    skin: ColorRamp;
    /** Generals: Staff wood | Knights: Leather Boots & Shield/Hilt */
    wood: ColorRamp;
    /** Generals: Lightning & phase ghosts | Knights: Torch Flame & Combat FX */
    magic: ColorRamp;
    /** Generals: Crest accents | Knights: Plume, Horns & Sword Blade Steel */
    crestAccent: ColorRamp;
  };
}

export interface SpriteBounds {
  id: number;
  /** Original uploaded frame number (for Knights atlas export) */
  origNum?: number;
  /** Animation group index (for Knights) */
  groupIdx?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  area: number;
  isPhaseGhost: boolean;
  headCenterX: number;
  headCenterY: number;
  headRadiusX: number;
  headRadiusY: number;
  upX: number;
  upY: number;
  featherCount: number;
  garmentCount: number;
  magicCount: number;
}

export interface AnimationFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Optional 1× logical horizontal offset to keep body centered when FX extends unevenly */
  offsetX?: number;
  /** Optional 1× logical vertical offset to keep feet grounded when FX extends below feet */
  offsetY?: number;
}

export interface AnimationClip {
  id: string;
  name: string;
  description: string;
  defaultFps: number;
  frames: AnimationFrame[];
}

export type BackdropMode = 'checker-dark' | 'checker-light' | 'slate' | 'arena';

export interface CompanionOriginalSheet {
  config: GeneralConfig;
  sheetCanvas: HTMLCanvasElement | null;
  sprites: SpriteBounds[];
  sheetWidth: number;
  sheetHeight: number;
  heroFrame: { x: number; y: number; w: number; h: number };
  standingFrame: { x: number; y: number; w: number; h: number };
  animationsByClipId: Record<string, AnimationClip>;
}
