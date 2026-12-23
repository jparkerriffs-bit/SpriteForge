import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import type {
  BackdropMode,
  ColorRamp,
  GeneralConfig,
  HeaddressStyle,
  OrnamentStyle,
  SpriteClass,
} from '../engine/types';
import { backdropClass } from './OverviewGallery';
import { SpriteFrameCanvas } from './SpriteFrameCanvas';

interface PreviewPose {
  label: string;
  frame: { x: number; y: number; w: number; h: number };
  useOriginal?: boolean;
}

interface CustomizerWorkspaceProps {
  spriteClass: SpriteClass;
  generals: GeneralConfig[];
  selectedId: string;
  onSelectId: (id: string) => void;
  sheetCanvases: Record<string, HTMLCanvasElement>;
  originalSheet: HTMLCanvasElement | null;
  spriteCount: number;
  sheetWidth: number;
  sheetHeight: number;
  pixelDensity: 1 | 2;
  headdressMeta: Array<{ id: GeneralConfig['headdressStyle']; label: string; summary: string }>;
  ornamentMeta: Array<{ id: GeneralConfig['ornamentStyle']; label: string }>;
  previewPoses: PreviewPose[];
  backdrop: BackdropMode;
  onUpdateGeneral: (id: string, next: GeneralConfig) => void;
  onResetGeneral: (id: string) => void;
  onDownloadSingle: (id: string) => void;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: h * 360, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const lig = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function deriveRampFromMidtone(midHex: string): ColorRamp {
  const { h, s, l } = hexToHsl(midHex);
  return {
    shadow: hslToHex(h - 14, Math.min(1, s * 0.9), Math.max(0.06, l * 0.22)),
    dark: hslToHex(h - 7, Math.min(1, s * 0.95), Math.max(0.14, l * 0.56)),
    mid: midHex,
    light: hslToHex(h + 6, Math.min(1, s * 0.92), Math.min(0.84, l + (1 - l) * 0.38)),
    highlight: hslToHex(h + 12, Math.max(0.25, s * 0.85), Math.min(0.94, l + (1 - l) * 0.72)),
  };
}

const GENERAL_RAMP_FIELDS: Array<{
  key: keyof GeneralConfig['ramps'];
  label: string;
  hint: string;
}> = [
  { key: 'feather', label: 'Headdress Plumes', hint: 'Outer sculpted crown material' },
  { key: 'crestAccent', label: 'Crest Tips & Inlays', hint: 'Horn tips, ridges, or stripes' },
  { key: 'headdressInner', label: 'Inner Crown Shadow', hint: 'Mask rim and deep crevices' },
  { key: 'garment', label: 'Garment & Sash', hint: 'Tunic and ceremonial cloth' },
  { key: 'magic', label: 'Magic Energy FX', hint: 'Lightning arcs & phase ghosts' },
  { key: 'trim', label: 'Armor Trim & Gold', hint: 'Bracelets, bands, and clasps' },
  { key: 'skin', label: 'Skin Tone', hint: 'Character complexion ramp' },
];

const YELLOW_RAMP_FIELDS: Array<{
  key: keyof GeneralConfig['ramps'];
  label: string;
  hint: string;
}> = [
  { key: 'garment', label: 'Vestments & Cuffs', hint: 'Yellow ceremonial top, sash & cuffs' },
  { key: 'crestAccent', label: 'Sun-Spoke Rays', hint: 'Five radiating crimson-bronze rays' },
  { key: 'trim', label: 'Sun-Spoke Gold Bands', hint: 'Metallic bands along mask spokes' },
  { key: 'feather', label: 'Carved Mask Body', hint: 'Wooden ceremonial mask face' },
  { key: 'headdressInner', label: 'Mask Crevices & Eyes', hint: 'Deep shadow & eye-slits' },
  { key: 'magic', label: 'Lightning & Phase FX', hint: 'Spell arcs & warp silhouettes' },
  { key: 'wood', label: 'Ceremonial Staff', hint: 'Wooden staff & inlays' },
  { key: 'skin', label: 'Skin Tone', hint: 'Character complexion ramp' },
];

const KNIGHT_PANTS_SWATCHES: Array<{ label: string; hex: string }> = [
  { label: 'Original Sage', hex: '#4B574B' },
  { label: 'Charcoal Slate', hex: '#4A5A73' },
  { label: 'Obsidian Black', hex: '#343A46' },
  { label: 'Midnight Navy', hex: '#2B3E78' },
  { label: 'Leather Tan', hex: '#8A6F4E' },
  { label: 'Deep Crimson', hex: '#8F2430' },
  { label: 'Forest Pine', hex: '#2F6445' },
  { label: 'Royal Violet', hex: '#5E3D8C' },
];

const KNIGHT_TUNIC_SWATCHES: Array<{ label: string; hex: string }> = [
  { label: 'Original Azure', hex: '#333FCB' },
  { label: 'Royal Crimson', hex: '#C42232' },
  { label: 'Emerald Green', hex: '#1F8050' },
  { label: 'Gold Ochre', hex: '#CC8A1E' },
  { label: 'Royal Purple', hex: '#7B3FE4' },
  { label: 'Obsidian', hex: '#303644' },
  { label: 'Ivory White', hex: '#B8C4D4' },
  { label: 'Burnt Orange', hex: '#D9531E' },
];

const KNIGHT_SECONDARY_RAMP_FIELDS: Array<{
  key: keyof GeneralConfig['ramps'];
  label: string;
  hint: string;
}> = [
  { key: 'feather', label: 'Helm & Cuirass Steel', hint: 'Forged helmet dome & breastplate' },
  { key: 'crestAccent', label: 'Plume, Horns & Wings', hint: 'Sculpted top crest material' },
  { key: 'trim', label: 'Belt, Crown & Trim', hint: 'Gold/silver clasps & pauldrons' },
  { key: 'wood', label: 'War-Boots & Leather', hint: 'Footwear & leather straps' },
  { key: 'magic', label: 'Flame & Shock FX', hint: 'Torch embers & shock glow' },
  { key: 'skin', label: 'Skin Tone', hint: 'Arms, hands, and complexion' },
];

export function CustomizerWorkspace({
  spriteClass,
  generals,
  selectedId,
  onSelectId,
  sheetCanvases,
  originalSheet,
  spriteCount,
  sheetWidth,
  sheetHeight,
  pixelDensity,
  headdressMeta,
  ornamentMeta,
  previewPoses,
  backdrop,
  onUpdateGeneral,
  onResetGeneral,
  onDownloadSingle,
}: CustomizerWorkspaceProps) {
  const isKnight = spriteClass === 'knight';
  const isYellow = spriteClass === 'yellow';
  const frameMargin = isKnight ? 4 : 0;
  const active = generals.find((g) => g.id === selectedId) ?? generals[0];
  const activeSheet = sheetCanvases[active.id] ?? null;
  const [sheetViewMode, setSheetViewMode] = useState<'remade' | 'original' | 'split'>('remade');
  const miniSheetRef = useRef<HTMLCanvasElement | null>(null);
  const origSheetRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (sheetViewMode === 'original') return;
    const el = miniSheetRef.current;
    if (!el || !activeSheet) return;
    el.width = activeSheet.width;
    el.height = activeSheet.height;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(activeSheet, 0, 0);
  }, [activeSheet, sheetViewMode]);

  useEffect(() => {
    if (sheetViewMode === 'remade') return;
    const el = origSheetRef.current;
    if (!el || !originalSheet) return;
    el.width = originalSheet.width;
    el.height = originalSheet.height;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(originalSheet, 0, 0);
  }, [originalSheet, sheetViewMode]);

  const patch = (partial: Partial<GeneralConfig>) => {
    onUpdateGeneral(active.id, { ...active, ...partial });
  };

  const updateRampMidtone = (key: keyof GeneralConfig['ramps'], midHex: string) => {
    const nextRamp = deriveRampFromMidtone(midHex);
    onUpdateGeneral(active.id, {
      ...active,
      accentHex: key === 'garment' ? midHex : active.accentHex,
      ramps: {
        ...active.ramps,
        [key]: nextRamp,
      },
    });
  };

  const rampFields = isKnight
    ? KNIGHT_SECONDARY_RAMP_FIELDS
    : isYellow
      ? YELLOW_RAMP_FIELDS
      : GENERAL_RAMP_FIELDS;
  const pantsRamp = active.ramps.headdressInner;
  const tunicRamp = active.ramps.garment;

  return (
    <div className="space-y-6">
      {/* Character Picker & Reset Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit">
          {generals.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectId(g.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                g.id === active.id
                  ? 'bg-slate-800 text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span
                className="w-2 h-2 rounded-[2px]"
                style={{ backgroundColor: g.accentHex }}
                aria-hidden="true"
              />
              {g.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onResetGeneral(active.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Preset
          </button>
          <button
            type="button"
            onClick={() => onDownloadSingle(active.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-amber-500 text-slate-950 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
        </div>
      </div>

      {/* 2-Column Studio Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] gap-6 items-start">
        <div className="border border-slate-800 bg-[#111722] rounded-xl divide-y divide-slate-800">
          {/* Primary Knight Pants & Tunic Color Controls (Front & Center) */}
          {isKnight && (
            <div className="p-5 space-y-5 bg-gradient-to-b from-amber-500/[0.06] to-transparent">
              <div>
                <h2 className="text-sm font-semibold text-amber-200">
                  Pants &amp; Tunic Colors
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Recolors the knight&apos;s trousers (including thigh highlights) and tunic cloth
                  across all {spriteCount} frames.
                </p>
              </div>

              {/* Tunic Color */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-100">Tunic Color</div>
                    <div className="text-[11px] text-slate-400">
                      Waist tunic / loincloth &amp; full cloth battle tunic
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono uppercase text-slate-400">
                      {tunicRamp.mid}
                    </span>
                    <input
                      type="color"
                      value={tunicRamp.mid}
                      onChange={(e) => updateRampMidtone('garment', e.target.value)}
                      aria-label="Change Tunic Color"
                      className="w-9 h-8 bg-transparent border border-slate-600 rounded-md cursor-pointer p-0.5"
                    />
                  </div>
                </div>

                <div className="flex items-center rounded-md overflow-hidden border border-slate-800 h-4">
                  {[
                    tunicRamp.shadow,
                    tunicRamp.dark,
                    tunicRamp.mid,
                    tunicRamp.light,
                    tunicRamp.highlight,
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="flex-1 h-full block"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-8 gap-1.5">
                  {KNIGHT_TUNIC_SWATCHES.map((sw) => {
                    const isMatch = tunicRamp.mid.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => updateRampMidtone('garment', sw.hex)}
                        title={`Tunic: ${sw.label} (${sw.hex})`}
                        aria-label={`Set Tunic color to ${sw.label}`}
                        className={`h-6 rounded border transition-transform hover:scale-105 cursor-pointer ${
                          isMatch
                            ? 'border-amber-400 ring-1 ring-amber-400/70'
                            : 'border-slate-700/80'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Pants Color */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-100">Pants Color</div>
                    <div className="text-[11px] text-slate-400">
                      Full trousers &amp; sunlit thigh highlights (hair stays clean)
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono uppercase text-slate-400">
                      {pantsRamp.mid}
                    </span>
                    <input
                      type="color"
                      value={pantsRamp.mid}
                      onChange={(e) => updateRampMidtone('headdressInner', e.target.value)}
                      aria-label="Change Pants Color"
                      className="w-9 h-8 bg-transparent border border-slate-600 rounded-md cursor-pointer p-0.5"
                    />
                  </div>
                </div>

                <div className="flex items-center rounded-md overflow-hidden border border-slate-800 h-4">
                  {[
                    pantsRamp.shadow,
                    pantsRamp.dark,
                    pantsRamp.mid,
                    pantsRamp.light,
                    pantsRamp.highlight,
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="flex-1 h-full block"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-8 gap-1.5">
                  {KNIGHT_PANTS_SWATCHES.map((sw) => {
                    const isMatch = pantsRamp.mid.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => updateRampMidtone('headdressInner', sw.hex)}
                        title={`Pants: ${sw.label} (${sw.hex})`}
                        aria-label={`Set Pants color to ${sw.label}`}
                        className={`h-6 rounded border transition-transform hover:scale-105 cursor-pointer ${
                          isMatch
                            ? 'border-amber-400 ring-1 ring-amber-400/70'
                            : 'border-slate-700/80'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Quick Tunic & Torso Coverage Switch */}
              <div className="space-y-1.5 pt-3 border-t border-slate-800/80">
                <div className="text-xs font-medium text-slate-300">Tunic &amp; Torso Coverage</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'knight-bare', label: 'Bare + Lower Tunic' },
                      { id: 'knight-tunic', label: 'Full Cloth Tunic' },
                      { id: 'knight-cuirass', label: 'Steel Cuirass' },
                    ] as const
                  ).map((opt) => {
                    const selected = active.ornamentStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ ornamentStyle: opt.id })}
                        className={`px-2 py-1.5 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                          selected
                            ? 'border-amber-500/70 bg-amber-500/15 text-amber-100'
                            : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Identity */}
          <div className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">
              {isKnight ? 'Knight Identity' : isYellow ? 'Sun-Mask Shaman Identity' : 'General Identity'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Name</span>
                <input
                  type="text"
                  value={active.name}
                  onChange={(e) => patch({ name: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:border-amber-500/60"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Title</span>
                <input
                  type="text"
                  value={active.title}
                  onChange={(e) => patch({ title: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:border-amber-500/60"
                />
              </label>
            </div>
            {isYellow && (
              <label className="flex items-center justify-between gap-3 pt-2 text-xs text-slate-300 cursor-pointer">
                <span>No 1px black outer outline (this character only)</span>
                <input
                  type="checkbox"
                  checked={Boolean(active.noDarkOutline)}
                  onChange={(e) => patch({ noDarkOutline: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
              </label>
            )}
          </div>

          {/* Helmet / Headdress Architecture */}
          {!isYellow && (
          <div className="p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                {isKnight ? 'Helmet & Crest Sculpting' : 'Headdress Sculpting'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Applied across all {spriteCount} frames using each pose&apos;s local head
                orientation.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {headdressMeta.map((style) => {
                const selected = active.headdressStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => patch({ headdressStyle: style.id as HeaddressStyle })}
                    className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'border-amber-500/70 bg-amber-500/10 text-slate-50'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-medium truncate">{style.label}</div>
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">
                  {isKnight ? 'Crest Height & Prominence' : 'Sculpt Depth'}
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  {Math.round(active.sculptDepth * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={Math.round(active.sculptDepth * 100)}
                onChange={(e) => patch({ sculptDepth: Number(e.target.value) / 100 })}
                className="w-full"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-300">
                {isKnight ? 'Torso Armor Plate' : 'Brow Ornament'}
              </span>
              <select
                value={active.ornamentStyle}
                onChange={(e) => patch({ ornamentStyle: e.target.value as OrnamentStyle })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:border-amber-500/60"
              >
                {ornamentMeta.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">
                    {isKnight ? 'Cuirass & Pauldron Coverage' : 'Body Build & Armor Bulk'}
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {Math.round((active.bodyBulk ?? 0) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round((active.bodyBulk ?? 0) * 100)}
                  onChange={(e) => patch({ bodyBulk: Number(e.target.value) / 100 })}
                  className="w-full"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-slate-300 cursor-pointer">
                <span>{isKnight ? 'Drape tapered battle cloak' : 'Drape flowing battle cape'}</span>
                <input
                  type="checkbox"
                  checked={Boolean(active.capeEnabled)}
                  onChange={(e) => patch({ capeEnabled: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-xs text-slate-300 cursor-pointer">
                <span>
                  {isKnight
                    ? 'Sculpt helmet crest above dome (+2–3 px)'
                    : 'Extend safe crown tips (+1–2 px)'}
                </span>
                <input
                  type="checkbox"
                  checked={active.allowTipExtensions}
                  onChange={(e) => patch({ allowTipExtensions: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-xs text-slate-300 cursor-pointer">
                <span>
                  {isKnight ? 'Add metallic helmet brow band' : 'Apply crest tip & ridge inlays'}
                </span>
                <input
                  type="checkbox"
                  checked={active.accentTips}
                  onChange={(e) => patch({ accentTips: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-xs text-slate-300 cursor-pointer">
                <span>No 1px black outer outline (this character only)</span>
                <input
                  type="checkbox"
                  checked={Boolean(active.noDarkOutline)}
                  onChange={(e) => patch({ noDarkOutline: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
              </label>
            </div>
          </div>
          )}

          {/* 16-Bit Indexed Palette Ramps */}
          <div className="p-5 space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                {isKnight ? 'Armor, Boots & Other Material Ramps' : '16-Bit Material Ramps'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Pick a base color to regenerate a full 5-shade pixel-art ramp automatically.
              </p>
            </div>

            <div className="space-y-2.5">
              {rampFields.map((field) => {
                const ramp = active.ramps[field.key];
                return (
                  <div
                    key={field.key}
                    className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-800/60 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-200">{field.label}</div>
                      <div className="text-[11px] text-slate-500 truncate">{field.hint}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center rounded overflow-hidden border border-slate-800">
                        {[ramp.shadow, ramp.dark, ramp.mid, ramp.light, ramp.highlight].map(
                          (hex, i) => (
                            <span
                              key={i}
                              className="w-3.5 h-5 block"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          )
                        )}
                      </div>

                      <input
                        type="color"
                        value={ramp.mid}
                        onChange={(e) => updateRampMidtone(field.key, e.target.value)}
                        aria-label={`Change ${field.label} color`}
                        className="w-7 h-7 bg-transparent border border-slate-700 rounded cursor-pointer p-0.5"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Live Preview Column */}
        <div className="space-y-6">
          <div className="border border-slate-800 bg-[#111722] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Live Multi-Angle Preview — {active.name}
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {pixelDensity === 2 ? 'HD 2× Lit · 2× zoom' : '4× pixel scale'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {previewPoses.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div
                    className={`flex items-center justify-center h-44 rounded-lg border border-slate-800 ${backdropClass(
                      backdrop
                    )}`}
                  >
                    <SpriteFrameCanvas
                      sheetCanvas={item.useOriginal ? originalSheet : activeSheet}
                      frame={item.frame}
                      scale={4}
                      pixelDensity={pixelDensity}
                      margin={frameMargin}
                      boxWidth={isKnight ? 34 : 42}
                      boxHeight={isKnight ? 38 : 40}
                    />
                  </div>
                  <div className="text-xs text-slate-400 text-center">{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-800 bg-[#111722] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-semibold text-slate-100">
                  {sheetViewMode === 'original'
                    ? 'Original Ref Sprite Sheet'
                    : sheetViewMode === 'split'
                      ? 'Original Ref vs. Remade Sprite Sheet'
                      : 'Live Full Sprite Sheet'}
                </h3>
                <div className="flex items-center p-0.5 bg-slate-900 border border-slate-800 rounded-md">
                  {(
                    [
                      { id: 'remade', label: 'Remade' },
                      { id: 'original', label: 'Original Ref' },
                      { id: 'split', label: 'Side-by-Side' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSheetViewMode(mode.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        sheetViewMode === mode.id
                          ? 'bg-slate-800 text-slate-50'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {sheetWidth * pixelDensity} × {sheetHeight * pixelDensity} px · {spriteCount} frames
              </span>
            </div>
            <div className={`p-5 ${backdropClass(backdrop)} max-h-[560px] overflow-auto`}>
              {sheetViewMode === 'split' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-amber-300 text-center">
                      Original Ref Sheet
                    </div>
                    <canvas
                      ref={origSheetRef}
                      className="pixelated block mx-auto max-w-full h-auto rounded border border-slate-800/70"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-200 text-center">
                      {active.name}
                    </div>
                    <canvas
                      ref={miniSheetRef}
                      className="pixelated block mx-auto max-w-full h-auto rounded border border-slate-800/70"
                    />
                  </div>
                </div>
              ) : sheetViewMode === 'original' ? (
                <canvas
                  ref={origSheetRef}
                  className="pixelated block mx-auto max-w-full h-auto"
                />
              ) : (
                <canvas
                  ref={miniSheetRef}
                  className="pixelated block mx-auto max-w-full h-auto"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
