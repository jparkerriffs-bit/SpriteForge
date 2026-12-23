import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type {
  AnimationClip,
  BackdropMode,
  CompanionOriginalSheet,
  GeneralConfig,
  SpriteClass,
} from '../engine/types';
import { backdropClass } from './OverviewGallery';
import { SpriteFrameCanvas } from './SpriteFrameCanvas';

interface AnimationLabProps {
  spriteClass: SpriteClass;
  originalConfig: GeneralConfig;
  companionOriginals?: CompanionOriginalSheet[];
  generals: GeneralConfig[];
  sheetCanvases: Record<string, HTMLCanvasElement>;
  pixelDensity: 1 | 2;
  animations: AnimationClip[];
  headdressMeta: Array<{ id: GeneralConfig['headdressStyle']; label: string; summary: string }>;
  backdrop: BackdropMode;
  onBackdropChange: (b: BackdropMode) => void;
  onInspect: (id: string) => void;
}

export function AnimationLab({
  spriteClass,
  originalConfig,
  companionOriginals = [],
  generals,
  sheetCanvases,
  pixelDensity,
  animations,
  headdressMeta,
  backdrop,
  onBackdropChange,
  onInspect,
}: AnimationLabProps) {
  const isKnight = spriteClass === 'knight';
  const isYellow = spriteClass === 'yellow';
  const frameMargin = isKnight ? 4 : 0;

  const [clipId, setClipId] = useState(animations[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(true);
  const [fps, setFps] = useState(animations[0]?.defaultFps ?? 8);
  const [frameIdx, setFrameIdx] = useState(0);
  const [scale, setScale] = useState<2 | 4 | 6>(4);
  const [focusGeneralId, setFocusGeneralId] = useState<string>(
    isKnight || isYellow ? originalConfig.id : generals[0]?.id ?? originalConfig.id
  );

  // Sync clip and focus when switching between Generals, Original Yellow, and Knights
  useEffect(() => {
    setClipId(animations[0]?.id ?? '');
    setFrameIdx(0);
    setFocusGeneralId(
      isKnight || isYellow ? originalConfig.id : generals[0]?.id ?? originalConfig.id
    );
  }, [spriteClass, animations, isKnight, isYellow, originalConfig.id, generals]);

  const companionById = new Map(companionOriginals.map((c) => [c.config.id, c]));
  const activeClip = animations.find((c) => c.id === clipId) ?? animations[0];

  const getClipForCompanion = (comp: CompanionOriginalSheet) =>
    activeClip
      ? comp.animationsByClipId[activeClip.id] ?? Object.values(comp.animationsByClipId)[0]
      : undefined;

  const focusedCompanion = companionById.get(focusGeneralId);
  const focusedCompanionClip = focusedCompanion ? getClipForCompanion(focusedCompanion) : undefined;
  const filmstripClip = focusedCompanionClip ?? activeClip;
  const safeFrameIdx = activeClip ? frameIdx % activeClip.frames.length : 0;
  const activeFrame = activeClip?.frames[safeFrameIdx] ?? { x: 0, y: 0, w: 20, h: 24 };

  const getFrameForCharacter = (id: string) => {
    const comp = companionById.get(id);
    if (!comp) return activeFrame;
    const compClip = getClipForCompanion(comp);
    if (compClip && compClip.frames.length > 0) {
      return compClip.frames[frameIdx % compClip.frames.length];
    }
    return comp.heroFrame;
  };

  useEffect(() => {
    if (!activeClip) return;
    setFps(activeClip.defaultFps);
    setFrameIdx(0);
  }, [activeClip?.id, activeClip?.defaultFps]);

  useEffect(() => {
    if (!isPlaying || !activeClip) return;
    const id = window.setInterval(() => {
      setFrameIdx((prev) => prev + 1);
    }, Math.round(1000 / Math.max(1, fps)));
    return () => window.clearInterval(id);
  }, [isPlaying, fps, activeClip]);

  const lineup = [
    originalConfig,
    ...companionOriginals.map((c) => c.config),
    ...generals,
  ];
  const allActiveFrames = [
    ...(activeClip?.frames ?? []),
    ...companionOriginals.flatMap((c) => getClipForCompanion(c)?.frames ?? []),
  ];
  const maxBoxW =
    allActiveFrames.length > 0
      ? Math.max(...allActiveFrames.map((f) => f.w + Math.abs(f.offsetX ?? 0) * 2)) +
        frameMargin * 2 +
        6
      : 40;
  const maxBoxH =
    allActiveFrames.length > 0
      ? Math.max(...allActiveFrames.map((f) => f.h + Math.max(0, -(f.offsetY ?? 0)))) +
        frameMargin * 2 +
        6
      : 46;

  if (!activeClip) return null;

  return (
    <div className="space-y-6">
      {/* Animation Sequence Selector & Playback Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
          {animations.map((clip) => (
            <button
              key={clip.id}
              type="button"
              onClick={() => setClipId(clip.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                clip.id === activeClip.id
                  ? 'bg-slate-800 text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {clip.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setFrameIdx((i) => (i - 1 + activeClip.frames.length) % activeClip.frames.length);
              }}
              className="p-1.5 text-slate-300 hover:text-slate-50 rounded cursor-pointer"
              aria-label="Previous frame"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setFrameIdx((i) => (i + 1) % activeClip.frames.length);
              }}
              className="p-1.5 text-slate-300 hover:text-slate-50 rounded cursor-pointer"
              aria-label="Next frame"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5">
            <span className="whitespace-nowrap">Speed</span>
            <input
              type="range"
              min={2}
              max={16}
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              className="w-20"
            />
            <span className="font-mono tabular-nums text-slate-200 w-12 text-right">{fps} fps</span>
          </label>

          <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {([2, 4, 6] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScale(s)}
                className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded cursor-pointer ${
                  scale === s ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {pixelDensity === 2 ? `${s / 2}×` : `${s}×`}
              </button>
            ))}
          </div>

          <select
            value={backdrop}
            onChange={(e) => onBackdropChange(e.target.value as BackdropMode)}
            aria-label="Animation stage backdrop"
            className="px-3 py-1.5 text-xs font-medium bg-slate-900 border border-slate-800 rounded-lg text-slate-200"
          >
            <option value="arena">Arena Stone</option>
            <option value="checker-dark">Dark Checker</option>
            <option value="checker-light">Light Checker</option>
            <option value="slate">Deep Slate</option>
          </select>
        </div>
      </div>

      {/* Synchronized Motion Stage */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>{activeClip.description}</span>
          <span className="font-mono tabular-nums">
            Frame {safeFrameIdx + 1} / {activeClip.frames.length} ·{' '}
            {activeFrame.w * pixelDensity}×{activeFrame.h * pixelDensity} px
          </span>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
            isKnight ? 'xl:grid-cols-6' : isYellow ? 'xl:grid-cols-5' : 'xl:grid-cols-4'
          } gap-4`}
        >
          {lineup.map((gen) => {
            const styleLabel =
              headdressMeta.find((m) => m.id === gen.headdressStyle)?.label ?? gen.headdressStyle;
            const isFocus = gen.id === focusGeneralId;

            return (
              <div
                key={gen.id}
                onClick={() => setFocusGeneralId(gen.id)}
                className={`flex flex-col border rounded-xl overflow-hidden transition-colors cursor-pointer ${
                  isFocus
                    ? 'border-amber-500/60 bg-[#141C2B]'
                    : 'border-slate-800 bg-[#111722] hover:border-slate-700'
                }`}
              >
                <div
                  className={`flex items-center justify-center min-h-[240px] p-4 ${backdropClass(
                    backdrop
                  )} border-b border-slate-800/80`}
                >
                  <SpriteFrameCanvas
                    sheetCanvas={
                      companionById.get(gen.id)?.sheetCanvas ?? sheetCanvases[gen.id] ?? null
                    }
                    frame={getFrameForCharacter(gen.id)}
                    scale={scale}
                    pixelDensity={pixelDensity}
                    margin={frameMargin}
                    boxWidth={maxBoxW}
                    boxHeight={maxBoxH}
                  />
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 truncate">{gen.name}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {gen.isOriginal
                        ? isKnight
                          ? 'Original Reference'
                          : isYellow || companionById.has(gen.id)
                            ? `${gen.name} Reference`
                            : 'General Team 1 · No Outline'
                        : styleLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect(gen.id);
                    }}
                    className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-800 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sheet
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Filmstrip Scrubber */}
      <section className="border border-slate-800 bg-[#111722] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-slate-100">
            Sequence Filmstrip — {lineup.find((g) => g.id === focusGeneralId)?.name}
          </h2>
          <span className="text-xs text-slate-400">Click any frame to pause and inspect</span>
        </div>

        <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
          {filmstripClip.frames.map((frame, i) => {
            const isCurrent = i === frameIdx % filmstripClip.frames.length;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setFrameIdx(i);
                }}
                className={`flex flex-col items-center justify-between gap-2 p-3 rounded-lg border shrink-0 transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div className={`p-2 rounded ${backdropClass(backdrop)}`}>
                  <SpriteFrameCanvas
                    sheetCanvas={
                      focusedCompanion
                        ? focusedCompanion.sheetCanvas
                        : (sheetCanvases[focusGeneralId] ?? null)
                    }
                    frame={frame}
                    scale={pixelDensity === 2 ? 2 : 3}
                    pixelDensity={pixelDensity}
                    margin={frameMargin}
                    boxWidth={Math.max(maxBoxW, frame.w + 4)}
                    boxHeight={Math.max(maxBoxH, frame.h + 4)}
                  />
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  #{i + 1} · {frame.w * pixelDensity}×{frame.h * pixelDensity}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
