import { useEffect, useRef, useState } from 'react';
import { Download, Eye, Layers, Pause, Play, SlidersHorizontal } from 'lucide-react';
import type {
  AnimationClip,
  BackdropMode,
  CompanionOriginalSheet,
  GeneralConfig,
  SpriteClass,
} from '../engine/types';
import { SpriteFrameCanvas } from './SpriteFrameCanvas';

interface OverviewGalleryProps {
  spriteClass: SpriteClass;
  originalConfig: GeneralConfig;
  companionOriginals?: CompanionOriginalSheet[];
  generals: GeneralConfig[];
  sheetCanvases: Record<string, HTMLCanvasElement>;
  spriteCount: number;
  sheetWidth: number;
  sheetHeight: number;
  pixelDensity: 1 | 2;
  animations: AnimationClip[];
  heroFrame: { x: number; y: number; w: number; h: number };
  standingFrame: { x: number; y: number; w: number; h: number };
  headdressMeta: Array<{ id: GeneralConfig['headdressStyle']; label: string; summary: string }>;
  backdrop: BackdropMode;
  onBackdropChange: (b: BackdropMode) => void;
  onInspect: (id: string) => void;
  onCustomize: (id: string) => void;
  onDownloadSingle: (id: string) => void;
  onDownloadMaster: () => void;
  onDownloadAtlasJson: () => void;
}

function SheetThumbnailCanvas({
  source,
  fit = false,
  className = '',
}: {
  source: HTMLCanvasElement | null;
  fit?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !source) return;
    el.width = source.width;
    el.height = source.height;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(source, 0, 0);
  }, [source]);

  return (
    <canvas
      ref={ref}
      className={`pixelated block ${
        fit ? 'max-w-full max-h-[520px] w-auto h-auto mx-auto' : 'w-full h-auto'
      } ${className}`}
    />
  );
}

export function backdropClass(mode: BackdropMode): string {
  switch (mode) {
    case 'checker-dark':
      return 'checkerboard-dark';
    case 'checker-light':
      return 'checkerboard-light';
    case 'slate':
      return 'bg-[#0F172A]';
    case 'arena':
      return 'arena-stone';
  }
}

export function OverviewGallery({
  spriteClass,
  originalConfig,
  companionOriginals = [],
  generals,
  sheetCanvases,
  spriteCount,
  sheetWidth,
  sheetHeight,
  pixelDensity,
  animations,
  heroFrame,
  standingFrame,
  headdressMeta,
  backdrop,
  onBackdropChange,
  onInspect,
  onCustomize,
  onDownloadSingle,
  onDownloadMaster,
  onDownloadAtlasJson,
}: OverviewGalleryProps) {
  const [poseMode, setPoseMode] = useState<'animate' | 'cast' | 'stand'>('animate');
  const [isPlaying, setIsPlaying] = useState(true);
  const [frameIndex, setFrameIndex] = useState(0);

  const isKnight = spriteClass === 'knight';
  const isYellow = spriteClass === 'yellow';
  const frameMargin = isKnight ? 4 : 0;
  const outWidth = sheetWidth * pixelDensity;
  const outHeight = sheetHeight * pixelDensity;
  const showcaseClip = animations[0];

  useEffect(() => {
    setFrameIndex(0);
  }, [spriteClass]);

  useEffect(() => {
    if (poseMode !== 'animate' || !isPlaying || !showcaseClip) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => prev + 1);
    }, Math.round(1000 / showcaseClip.defaultFps));
    return () => window.clearInterval(timer);
  }, [poseMode, isPlaying, showcaseClip]);

  const activeFrame =
    poseMode === 'animate' && showcaseClip
      ? showcaseClip.frames[frameIndex % showcaseClip.frames.length]
      : poseMode === 'cast'
        ? heroFrame
        : standingFrame;

  const companionById = new Map(companionOriginals.map((c) => [c.config.id, c]));

  const getCompanion = (id: string) => companionById.get(id);
  const isCompanion = (id: string) => companionById.has(id);
  const getCanvasFor = (id: string) => {
    const comp = companionById.get(id);
    return comp ? comp.sheetCanvas : (sheetCanvases[id] ?? null);
  };
  const getActiveFrameFor = (id: string) => {
    const comp = companionById.get(id);
    if (!comp) return activeFrame;
    const compClip = showcaseClip
      ? comp.animationsByClipId[showcaseClip.id] ?? Object.values(comp.animationsByClipId)[0]
      : undefined;
    if (poseMode === 'animate' && compClip && compClip.frames.length > 0) {
      return compClip.frames[frameIndex % compClip.frames.length];
    }
    return poseMode === 'cast' ? comp.heroFrame : comp.standingFrame;
  };
  const getStandingFrameFor = (id: string) => {
    const comp = companionById.get(id);
    return comp ? comp.standingFrame : standingFrame;
  };

  const [spotlightId, setSpotlightId] = useState<string>(
    isKnight || isYellow ? originalConfig.id : 'odin'
  );

  // Keep spotlight synced when switching between Generals, Original Yellow, and Knights
  useEffect(() => {
    setSpotlightId(isKnight || isYellow ? originalConfig.id : 'odin');
  }, [isKnight, isYellow, originalConfig.id]);

  const lineup = [
    originalConfig,
    ...companionOriginals.map((c) => c.config),
    ...generals,
  ];

  const spotlightOptions = lineup;

  const activeSpotlight =
    spotlightOptions.find((g) => g.id === spotlightId) ?? spotlightOptions[0] ?? null;

  const activeSpotlightCompanion = activeSpotlight ? getCompanion(activeSpotlight.id) : undefined;
  const spotlightIsCompanion = Boolean(activeSpotlightCompanion);
  const spotlightWidth = activeSpotlightCompanion
    ? activeSpotlightCompanion.sheetWidth * pixelDensity
    : outWidth;
  const spotlightHeight = activeSpotlightCompanion
    ? activeSpotlightCompanion.sheetHeight * pixelDensity
    : outHeight;
  const spotlightSpriteCount = activeSpotlightCompanion
    ? activeSpotlightCompanion.sprites.length
    : spriteCount;

  const gridCharacters = generals;
  const classNoun = isKnight ? 'Knight' : isYellow ? 'Yellow Shaman' : 'General';

  return (
    <div className="space-y-10">
      {/* Featured Spotlight */}
      {activeSpotlight && (
        <section className="border border-slate-800 bg-[#111722] rounded-xl overflow-hidden">
          <div className="grid grid-cols-1 xl:grid-cols-[440px_1fr] items-stretch">
            {/* Left: Featured Character Showcase, Details & Direct Exports */}
            <div className="p-6 flex flex-col justify-between gap-6 border-b xl:border-b-0 xl:border-r border-slate-800">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                    {spotlightOptions.map((char) => (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => setSpotlightId(char.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                          activeSpotlight.id === char.id
                            ? 'bg-slate-800 text-slate-50'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-[2px]"
                          style={{ backgroundColor: char.accentHex }}
                          aria-hidden="true"
                        />
                        {char.isOriginal
                          ? isKnight
                            ? 'Original'
                            : isYellow || isCompanion(char.id)
                              ? char.name
                              : 'Blue Shaman'
                          : char.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
                    {spotlightWidth} × {spotlightHeight} · {spotlightSpriteCount}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
                  {isKnight
                    ? activeSpotlight.isOriginal
                      ? 'Original Knight Sprite Sheet'
                      : `${activeSpotlight.name} — Knight Sheet`
                    : isYellow || spotlightIsCompanion
                      ? activeSpotlight.isOriginal
                        ? `${activeSpotlight.name} — Shaman Sprite Sheet`
                        : `${activeSpotlight.name} — Sun-Mask Sheet`
                      : activeSpotlight.isOriginal
                        ? 'Blue Shaman — General Team 1'
                        : activeSpotlight.id === 'odin'
                          ? 'Odin — Allfather of Asgard'
                          : activeSpotlight.id === 'jotunn'
                            ? 'Jötunn — God of Snow & Ice'
                            : activeSpotlight.id === 'ivory-shaman'
                              ? pixelDensity === 2
                                ? 'Ivory Shaman — High-Density Lit Sprite'
                                : 'Ivory Shaman — Sun-Plume Sprite'
                              : activeSpotlight.id === 'loki'
                                ? 'Loki — God of Mischief Sprite'
                                : 'Thor — Original Thunder Sprite'}
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">{activeSpotlight.lore}</p>
              </div>

              {/* Crisp Dual-Pose Preview */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div
                    className={`flex items-center justify-center h-48 rounded-lg border border-slate-800 ${backdropClass(
                      backdrop
                    )} cursor-pointer`}
                    onClick={() => onInspect(activeSpotlight.id)}
                  >
                    <SpriteFrameCanvas
                      sheetCanvas={getCanvasFor(activeSpotlight.id)}
                      frame={getActiveFrameFor(activeSpotlight.id)}
                      scale={4}
                      pixelDensity={pixelDensity}
                      margin={frameMargin}
                      boxWidth={isKnight ? 34 : 44}
                      boxHeight={isKnight ? 38 : 46}
                    />
                  </div>
                  <div className="text-xs text-slate-400 text-center">
                    {isKnight
                      ? 'Combat Motion'
                      : isYellow || spotlightIsCompanion
                        ? 'Lightning Cast'
                        : activeSpotlight.isOriginal
                          ? 'Lightning Cast'
                          : activeSpotlight.id === 'odin'
                            ? 'Gungnir Rune Cast'
                            : activeSpotlight.id === 'jotunn'
                              ? 'Blizzard Summon'
                              : activeSpotlight.id === 'ivory-shaman'
                                ? 'Ceremonial Cast'
                                : activeSpotlight.id === 'loki'
                                  ? 'Illusion Sorcery'
                                  : 'Thunder Summon'}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div
                    className={`flex items-center justify-center h-48 rounded-lg border border-slate-800 ${backdropClass(
                      backdrop
                    )} cursor-pointer`}
                    onClick={() => onInspect(activeSpotlight.id)}
                  >
                    <SpriteFrameCanvas
                      sheetCanvas={getCanvasFor(activeSpotlight.id)}
                      frame={getStandingFrameFor(activeSpotlight.id)}
                      scale={4}
                      pixelDensity={pixelDensity}
                      margin={frameMargin}
                      boxWidth={isKnight ? 32 : 32}
                      boxHeight={isKnight ? 36 : 38}
                    />
                  </div>
                  <div className="text-xs text-slate-400 text-center">
                    {isKnight
                      ? activeSpotlight.isOriginal
                        ? 'Original Reference Stance'
                        : 'Armored Knight Stance'
                      : isYellow || spotlightIsCompanion
                        ? activeSpotlight.isOriginal
                          ? `${activeSpotlight.name} Stance`
                          : 'Sun-Mask Stance'
                        : activeSpotlight.isOriginal
                          ? 'Team 1 Stance (No Outline)'
                          : activeSpotlight.id === 'odin'
                            ? 'Allfather Stance'
                            : activeSpotlight.id === 'jotunn'
                              ? 'Frost Crown Stance'
                              : activeSpotlight.id === 'ivory-shaman'
                                ? 'Sun-Plume Stance'
                                : activeSpotlight.id === 'loki'
                                  ? 'Horned Crown Stance'
                                  : 'Winged Helm Stance'}
                  </div>
                </div>
              </div>

              {/* Palette & Actions */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5">
                  {[
                    activeSpotlight.ramps.crestAccent.light,
                    activeSpotlight.ramps.feather.mid,
                    activeSpotlight.ramps.garment.mid,
                    activeSpotlight.ramps.trim.light,
                    activeSpotlight.ramps.magic.mid,
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="h-2.5 flex-1 rounded-[2px]"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onDownloadSingle(activeSpotlight.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeSpotlight.id === 'red-original'
                        ? 'bg-red-400 hover:bg-red-300'
                        : activeSpotlight.isOriginal
                          ? 'bg-amber-400 hover:bg-amber-300'
                          : activeSpotlight.id === 'odin'
                            ? 'bg-amber-400 hover:bg-amber-300'
                            : activeSpotlight.id === 'jotunn'
                              ? 'bg-sky-300 hover:bg-sky-200'
                              : activeSpotlight.id === 'ivory-shaman'
                                ? 'bg-cyan-400 hover:bg-cyan-300'
                                : activeSpotlight.id === 'loki'
                                  ? 'bg-emerald-400 hover:bg-emerald-300'
                                  : 'bg-sky-400 hover:bg-sky-300'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download {activeSpotlight.name} PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspect(activeSpotlight.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect Sheet
                  </button>
                  {!activeSpotlight.isOriginal ? (
                    <button
                      type="button"
                      onClick={() => onCustomize(activeSpotlight.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Customize
                    </button>
                  ) : isKnight ? (
                    <button
                      type="button"
                      onClick={() => onCustomize(activeSpotlight.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-amber-200 border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Customize Pants &amp; Tunic
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right: Full Native Sprite Sheet Canvas */}
            <div className="flex flex-col">
              <div className="px-5 py-2.5 bg-[#0E131D] border-b border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-200">
                  {activeSpotlight.isOriginal
                    ? isKnight
                      ? `Original Ref Sprite Sheet · ${activeSpotlight.name}`
                      : isYellow || spotlightIsCompanion
                        ? `${activeSpotlight.name} · ${spotlightSpriteCount}-Frame Reference Sprite Sheet`
                        : `Blue Shaman · General Team 1 (No Black Outline)`
                    : `${activeSpotlight.name} · Full Sprite Sheet`}
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  {spotlightWidth}×{spotlightHeight} px · Click to inspect
                </span>
              </div>
              <div
                className={`p-5 flex-1 ${backdropClass(backdrop)} flex items-center justify-center cursor-pointer`}
                onClick={() => onInspect(activeSpotlight.id)}
                title={`Click to open ${activeSpotlight.name} in the full Sheet Inspector`}
              >
                <div className="w-full rounded border border-slate-800/70 p-2 bg-slate-950/20">
                  <SheetThumbnailCanvas source={getCanvasFor(activeSpotlight.id)} fit />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Full Character Lineup Strip */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-lg font-semibold tracking-tight text-slate-100">
              Complete {classNoun} Lineup Comparison ({lineup.length} {classNoun}s)
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              All {lineup.length} {classNoun.toLowerCase()}s side-by-side with matched 16-bit
              shading and frame bounds across every pose.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg">
              {(
                [
                  { id: 'animate', label: isKnight ? 'March Motion' : 'Cast Motion' },
                  { id: 'cast', label: isKnight ? 'Power Stance' : 'Cast Pose' },
                  { id: 'stand', label: 'Front Stance' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPoseMode(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    poseMode === tab.id
                      ? 'bg-slate-800 text-slate-50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {poseMode === 'animate' && (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-900 border border-slate-800 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            )}
          </div>
        </div>

        {/* Responsive Lineup Grid */}
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 ${
            isKnight
              ? 'lg:grid-cols-3 xl:grid-cols-6'
              : isYellow
                ? 'lg:grid-cols-3 xl:grid-cols-5'
                : 'lg:grid-cols-4'
          } gap-3.5`}
        >
          {lineup.map((gen) => {
            const styleLabel =
              headdressMeta.find((s) => s.id === gen.headdressStyle)?.label ?? gen.headdressStyle;
            return (
              <div
                key={gen.id}
                className="group flex flex-col border border-slate-800 bg-[#111722] rounded-xl overflow-hidden transition-colors hover:border-slate-700"
              >
                <div
                  className={`relative flex items-center justify-center h-44 ${backdropClass(
                    backdrop
                  )} border-b border-slate-800/80 cursor-pointer`}
                  onClick={() => onInspect(gen.id)}
                  title={`Inspect ${gen.name} full sprite sheet`}
                >
                  <SpriteFrameCanvas
                    sheetCanvas={getCanvasFor(gen.id)}
                    frame={getActiveFrameFor(gen.id)}
                    scale={4}
                    pixelDensity={pixelDensity}
                    margin={frameMargin}
                    boxWidth={isKnight ? 32 : 44}
                    boxHeight={isKnight ? 36 : 46}
                  />
                </div>

                <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-100 truncate">{gen.name}</h3>
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: gen.accentHex }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {gen.isOriginal
                        ? isKnight
                          ? 'Original Reference'
                          : isYellow || isCompanion(gen.id)
                            ? `${gen.name} · ${getCompanion(gen.id)?.sprites.length ?? spriteCount} Frames`
                            : 'General Team 1 · No Outline'
                        : styleLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 pt-2 border-t border-slate-800/80">
                    {[
                      gen.ramps.feather.mid,
                      gen.ramps.feather.highlight,
                      gen.ramps.garment.mid,
                      gen.ramps.crestAccent.light,
                      gen.ramps.magic.light,
                    ].map((hex, i) => (
                      <span
                        key={i}
                        className="h-1.5 flex-1 rounded-[2px]"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Original Reference + Four Remade Sprite Sheets */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">
              All {lineup.length} {classNoun} Sprite Sheets
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
              {outWidth} × {outHeight} px · Transparent PNG · {spriteCount} aligned sprites per
              sheet
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg">
              {(
                [
                  { id: 'checker-dark', label: 'Dark Grid' },
                  { id: 'checker-light', label: 'Light Grid' },
                  { id: 'slate', label: 'Slate' },
                  { id: 'arena', label: 'Arena' },
                ] as const
              ).map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onBackdropChange(bg.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    backdrop === bg.id
                      ? 'bg-slate-800 text-slate-50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onDownloadAtlasJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Export Atlas JSON
            </button>

            <button
              type="button"
              onClick={onDownloadMaster}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Combined Master PNG
            </button>
          </div>
        </div>

        {/* Dedicated Original Reference Sprite Sheet Card */}
        <article className="flex flex-col border border-amber-500/35 bg-[#111722] rounded-xl overflow-hidden">
          <div className="px-5 py-4 flex items-start justify-between gap-4 border-b border-slate-800">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 text-xs text-amber-300/90 font-mono tabular-nums">
                <span>00</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isKnight
                    ? 'Original Reference Sheet'
                    : isYellow
                      ? 'Original Yellow Reference Sheet'
                      : 'General Team 1 · No Black Outline'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {outWidth}×{outHeight}
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-50 mt-1">
                {isKnight
                  ? `Original Ref — ${originalConfig.name} (${spriteCount} Frames)`
                  : isYellow
                    ? `Original Yellow — Shaman (${spriteCount} Frames)`
                    : `Blue Shaman — General Team 1 (${spriteCount} Frames)`}
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{originalConfig.lore}</p>
            </div>

            <div
              className={`shrink-0 p-2 rounded-lg border border-slate-800 ${backdropClass(
                backdrop
              )}`}
            >
              <SpriteFrameCanvas
                sheetCanvas={sheetCanvases[originalConfig.id] ?? null}
                frame={standingFrame}
                scale={2}
                pixelDensity={pixelDensity}
                margin={frameMargin}
                boxWidth={isKnight ? 26 : 22}
                boxHeight={isKnight ? 32 : 34}
              />
            </div>
          </div>

          <div
            className={`relative p-5 ${backdropClass(backdrop)} cursor-pointer`}
            onClick={() => onInspect(originalConfig.id)}
            title="Click to inspect the Original Reference Sprite Sheet"
          >
            <div className="rounded border border-slate-800/60 p-2 bg-slate-950/20">
              <SheetThumbnailCanvas source={sheetCanvases[originalConfig.id] ?? null} fit />
            </div>
          </div>

          <div className="px-5 py-3.5 bg-[#0E131D] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onInspect(originalConfig.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Inspect Original Sheet
              </button>
              {isKnight && (
                <button
                  type="button"
                  onClick={() => onCustomize(originalConfig.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-200 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Customize Pants &amp; Tunic
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDownloadSingle(originalConfig.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isKnight
                ? 'Download Original Ref PNG'
                : isYellow
                  ? 'Download Original Yellow PNG'
                  : 'Download Blue Shaman Team 1 PNG'}
            </button>
          </div>
        </article>

        {/* Companion Original Reference Cards inside Generals (Original Yellow, Original Red) */}
        {companionOriginals.map((comp, compIdx) => {
          const isRed = comp.config.id === 'red-original';
          const codeTag = compIdx === 0 ? '00B' : compIdx === 1 ? '00C' : `00${compIdx + 2}`;
          return (
            <article
              key={comp.config.id}
              className={`flex flex-col border ${
                isRed ? 'border-red-500/35' : 'border-yellow-500/35'
              } bg-[#111722] rounded-xl overflow-hidden`}
            >
              <div className="px-5 py-4 flex items-start justify-between gap-4 border-b border-slate-800">
                <div className="min-w-0">
                  <div
                    className={`flex items-center gap-2.5 text-xs ${
                      isRed ? 'text-red-300/90' : 'text-yellow-300/90'
                    } font-mono tabular-nums`}
                  >
                    <span>{codeTag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{comp.config.name} Reference Sheet</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {comp.sheetWidth * pixelDensity}×{comp.sheetHeight * pixelDensity}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-50 mt-1">
                    {comp.config.name} — Shaman ({comp.sprites.length} Frames)
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{comp.config.lore}</p>
                </div>

                <div
                  className={`shrink-0 p-2 rounded-lg border border-slate-800 ${backdropClass(
                    backdrop
                  )}`}
                >
                  <SpriteFrameCanvas
                    sheetCanvas={comp.sheetCanvas}
                    frame={comp.standingFrame}
                    scale={2}
                    pixelDensity={pixelDensity}
                    margin={0}
                    boxWidth={24}
                    boxHeight={36}
                  />
                </div>
              </div>

              <div
                className={`relative p-5 ${backdropClass(backdrop)} cursor-pointer`}
                onClick={() => onInspect(comp.config.id)}
                title={`Click to inspect the ${comp.config.name} Sprite Sheet`}
              >
                <div className="rounded border border-slate-800/60 p-2 bg-slate-950/20">
                  <SheetThumbnailCanvas source={comp.sheetCanvas} fit />
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#0E131D] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onInspect(comp.config.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Inspect {comp.config.name} Sheet
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadSingle(comp.config.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-950 ${
                    isRed ? 'bg-red-400 hover:bg-red-300' : 'bg-yellow-400 hover:bg-yellow-300'
                  } rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <Download className="w-3.5 h-3.5" />
                  Download {comp.config.name} PNG
                </button>
              </div>
            </article>
          );
        })}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {gridCharacters.map((gen, idx) => {
            const styleMeta = headdressMeta.find((m) => m.id === gen.headdressStyle);
            return (
              <article
                key={gen.id}
                className="flex flex-col border border-slate-800 bg-[#111722] rounded-xl overflow-hidden"
              >
                <div className="px-5 py-4 flex items-start justify-between gap-4 border-b border-slate-800">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono tabular-nums">
                      <span>0{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{styleMeta?.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {outWidth}×{outHeight}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-50 mt-1">{gen.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{gen.lore}</p>
                  </div>

                  {/* Crisp zoomed mini-preview */}
                  <div
                    className={`shrink-0 p-2 rounded-lg border border-slate-800 ${backdropClass(
                      backdrop
                    )}`}
                  >
                    <SpriteFrameCanvas
                      sheetCanvas={sheetCanvases[gen.id] ?? null}
                      frame={standingFrame}
                      scale={2}
                      pixelDensity={pixelDensity}
                      margin={frameMargin}
                      boxWidth={isKnight ? 26 : 22}
                      boxHeight={isKnight ? 32 : 34}
                    />
                  </div>
                </div>

                {/* Full Sprite Sheet Canvas Preview */}
                <div
                  className={`relative p-4 ${backdropClass(backdrop)} cursor-pointer group overflow-hidden`}
                  onClick={() => onInspect(gen.id)}
                >
                  <div className="max-h-[460px] overflow-auto rounded border border-slate-800/60">
                    <SheetThumbnailCanvas source={sheetCanvases[gen.id] ?? null} />
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-5 py-3.5 bg-[#0E131D] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <button
                      type="button"
                      onClick={() => onInspect(gen.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => onCustomize(gen.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-slate-300 hover:text-slate-100 border border-slate-800 hover:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Customize
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDownloadSingle(gen.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PNG
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
