import { useEffect, useRef, useState } from 'react';
import { Columns2, Download, Grid3x3, SlidersHorizontal, ZoomIn, ZoomOut } from 'lucide-react';
import type {
  BackdropMode,
  CompanionOriginalSheet,
  GeneralConfig,
  SpriteBounds,
  SpriteClass,
} from '../engine/types';
import { downloadCanvasPng } from '../engine/spriteForge';
import { backdropClass } from './OverviewGallery';
import { SpriteFrameCanvas } from './SpriteFrameCanvas';

interface SheetInspectorProps {
  spriteClass: SpriteClass;
  originalConfig: GeneralConfig;
  companionOriginals?: CompanionOriginalSheet[];
  generals: GeneralConfig[];
  selectedId: string;
  onSelectId: (id: string) => void;
  sheetCanvases: Record<string, HTMLCanvasElement>;
  sprites: SpriteBounds[];
  pixelDensity: 1 | 2;
  headdressMeta: Array<{ id: GeneralConfig['headdressStyle']; label: string; summary: string }>;
  backdrop: BackdropMode;
  onBackdropChange: (b: BackdropMode) => void;
  onCustomize: (id: string) => void;
  onDownloadSingle: (id: string) => void;
}

export function SheetInspector({
  spriteClass,
  originalConfig,
  companionOriginals = [],
  generals,
  selectedId,
  onSelectId,
  sheetCanvases,
  sprites,
  pixelDensity,
  headdressMeta,
  backdrop,
  onBackdropChange,
  onCustomize,
  onDownloadSingle,
}: SheetInspectorProps) {
  const isKnight = spriteClass === 'knight';
  const frameMargin = isKnight ? 4 : 0;

  const [zoom, setZoom] = useState<number>(pixelDensity === 2 ? 1 : 2);
  const [fitToView, setFitToView] = useState<boolean>(false);
  const [showBounds, setShowBounds] = useState(false);
  const [splitCompare, setSplitCompare] = useState(false);
  const [splitPercent, setSplitPercent] = useState(50);
  const [selectedSpriteIdx, setSelectedSpriteIdx] = useState<number>(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setZoom(pixelDensity === 2 ? 1 : 2);
  }, [pixelDensity]);

  useEffect(() => {
    setSelectedSpriteIdx(1);
    setSplitCompare(false);
  }, [spriteClass, selectedId]);

  const companionById = new Map(companionOriginals.map((c) => [c.config.id, c]));
  const allGenerals = [
    originalConfig,
    ...companionOriginals.map((c) => c.config),
    ...generals,
  ];
  const activeGeneral = allGenerals.find((g) => g.id === selectedId) ?? allGenerals[0];
  const activeCompanion = companionById.get(activeGeneral.id);
  const activeSheet = activeCompanion
    ? activeCompanion.sheetCanvas
    : (sheetCanvases[activeGeneral.id] ?? null);
  const activeSprites = activeCompanion ? activeCompanion.sprites : sprites;
  const originalSheet = activeCompanion
    ? activeCompanion.sheetCanvas
    : (sheetCanvases[originalConfig.id] ?? null);

  const selectedSprite = activeSprites[selectedSpriteIdx] ?? activeSprites[0] ?? null;

  useEffect(() => {
    const el = canvasRef.current;
    if (!el || !activeSheet || !originalSheet) return;

    const w = activeSheet.width;
    const h = activeSheet.height;
    el.width = w * zoom;
    el.height = h * zoom;

    const ctx = el.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, el.width, el.height);
    ctx.imageSmoothingEnabled = false;

    if (splitCompare && !activeGeneral.isOriginal) {
      const splitPx = Math.round((splitPercent / 100) * el.width);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitPx, el.height);
      ctx.clip();
      ctx.drawImage(originalSheet, 0, 0, w * zoom, h * zoom);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(splitPx, 0, el.width - splitPx, el.height);
      ctx.clip();
      ctx.drawImage(activeSheet, 0, 0, w * zoom, h * zoom);
      ctx.restore();

      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(splitPx - 1, 0, 2, el.height);
    } else {
      ctx.drawImage(activeSheet, 0, 0, w * zoom, h * zoom);
    }

    const boxScale = zoom * pixelDensity;

    if (showBounds) {
      ctx.lineWidth = 1;
      for (const sp of activeSprites) {
        const isSel = sp.id === selectedSprite?.id;
        ctx.strokeStyle = isSel ? '#F59E0B' : 'rgba(148, 163, 184, 0.35)';
        ctx.strokeRect(
          sp.x * boxScale + 0.5,
          sp.y * boxScale + 0.5,
          sp.w * boxScale,
          sp.h * boxScale
        );
      }
    } else if (selectedSprite) {
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = Math.max(1, boxScale >= 3 ? 2 : 1);
      ctx.strokeRect(
        selectedSprite.x * boxScale - 1,
        selectedSprite.y * boxScale - 1,
        selectedSprite.w * boxScale + 2,
        selectedSprite.h * boxScale + 2
      );
    }
  }, [
    activeSheet,
    originalSheet,
    activeGeneral.isOriginal,
    zoom,
    pixelDensity,
    showBounds,
    splitCompare,
    splitPercent,
    activeSprites,
    selectedSprite,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * (el.width / (zoom * pixelDensity));
    const py = ((e.clientY - rect.top) / rect.height) * (el.height / (zoom * pixelDensity));

    let hit = activeSprites.find(
      (s) => px >= s.x - 2 && px <= s.x + s.w + 2 && py >= s.y - 3 && py <= s.y + s.h + 2
    );
    if (!hit) {
      let bestDist = 18;
      for (const s of activeSprites) {
        const cx = s.x + s.w / 2;
        const cy = s.y + s.h / 2;
        const d = Math.hypot(px - cx, py - cy);
        if (d < bestDist) {
          bestDist = d;
          hit = s;
        }
      }
    }
    if (hit) {
      setSelectedSpriteIdx(hit.id);
    }
  };

  const handleDownloadFrame = () => {
    if (!activeSheet || !selectedSprite) return;
    const d = pixelDensity;
    const pad = isKnight && !activeGeneral.isOriginal ? 4 : 0;
    const outlinePad = d === 2 && !activeGeneral.noDarkOutline ? 1 : 0;
    const sx = Math.max(0, (selectedSprite.x - pad) * d - outlinePad);
    const sy = Math.max(0, (selectedSprite.y - pad) * d - outlinePad);
    const targetRight = Math.min(
      activeSheet.width,
      (selectedSprite.x + selectedSprite.w + pad) * d + outlinePad
    );
    const targetBottom = Math.min(
      activeSheet.height,
      (selectedSprite.y + selectedSprite.h + Math.min(2, pad)) * d + outlinePad
    );
    const sw = Math.max(1, targetRight - sx);
    const sh = Math.max(1, targetBottom - sy);
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(activeSheet, sx, sy, sw, sh, 0, 0, sw, sh);
    const frameTag = selectedSprite.origNum ?? selectedSprite.id;
    const densityTag = d === 2 ? '_hd2x' : '';
    downloadCanvasPng(c, `${activeGeneral.id}_frame_${frameTag}${densityTag}.png`);
  };

  const styleLabel =
    headdressMeta.find((m) => m.id === activeGeneral.headdressStyle)?.label ??
    activeGeneral.headdressStyle;

  return (
    <div className="space-y-6">
      {/* Selector & Workbench Controls Bar */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit">
          {allGenerals.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectId(g.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                g.id === activeGeneral.id
                  ? 'bg-slate-800 text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: g.accentHex }}
                aria-hidden="true"
              />
              {g.isOriginal
                ? isKnight
                  ? `Original Ref · ${g.name}`
                  : spriteClass === 'yellow' || companionById.has(g.id)
                    ? g.name
                    : `${g.name} · Team 1`
                : g.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setFitToView((v) => !v)}
              className={`px-2 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                fitToView ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-slate-100'
              }`}
              title="Fit full sprite sheet inside viewport"
            >
              Fit
            </button>
            <button
              type="button"
              onClick={() => {
                setFitToView(false);
                setZoom((z) => Math.max(1, z - 1));
              }}
              className="p-1.5 text-slate-400 hover:text-slate-100 rounded cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono tabular-nums text-slate-200">{zoom}×</span>
            <button
              type="button"
              onClick={() => {
                setFitToView(false);
                setZoom((z) => Math.min(pixelDensity === 2 ? 3 : 4, z + 1));
              }}
              className="p-1.5 text-slate-400 hover:text-slate-100 rounded cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {!activeGeneral.isOriginal && (
            <button
              type="button"
              onClick={() => setSplitCompare((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                splitCompare
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-slate-100'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              Compare Original
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBounds((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBounds
                ? 'bg-slate-800 border-slate-600 text-slate-100'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-slate-100'
            }`}
          >
            <Grid3x3 className="w-3.5 h-3.5" />
            Sprite Bounds
          </button>

          <select
            value={backdrop}
            onChange={(e) => onBackdropChange(e.target.value as BackdropMode)}
            aria-label="Sheet backdrop"
            className="px-3 py-1.5 text-xs font-medium bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-slate-600"
          >
            <option value="checker-dark">Dark Checker</option>
            <option value="checker-light">Light Checker</option>
            <option value="slate">Deep Slate</option>
            <option value="arena">Arena Stone</option>
          </select>

          <button
            type="button"
            onClick={() => onDownloadSingle(activeGeneral.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Sheet PNG
          </button>
        </div>
      </div>

      {/* Main Split: Left Full Sheet Viewport + Right Frame Loupe Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="border border-slate-800 bg-[#111722] rounded-xl overflow-hidden">
          {splitCompare && !activeGeneral.isOriginal && (
            <div className="px-4 py-2.5 bg-[#0E131D] border-b border-slate-800 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400 whitespace-nowrap">
                Left: Original · Right: {activeGeneral.name}
              </span>
              <div className="flex items-center gap-3 flex-1 max-w-xs">
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Split comparison position"
                  className="w-full"
                />
                <span className="text-xs font-mono tabular-nums text-slate-300 w-9 text-right">
                  {splitPercent}%
                </span>
              </div>
            </div>
          )}

          <div className={`overflow-auto max-h-[72vh] p-6 ${backdropClass(backdrop)}`}>
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className={`pixelated block mx-auto cursor-crosshair shadow-sm ${
                fitToView ? 'max-w-full max-h-[65vh] w-auto h-auto' : ''
              }`}
              title="Click any sprite to inspect it at 4x magnification"
            />
          </div>

          <div className="px-4 py-2.5 bg-[#0E131D] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Click any sprite on the sheet to inspect pixel detail.</span>
            <span className="font-mono tabular-nums">
              {activeSheet?.width ?? 0} × {activeSheet?.height ?? 0} px · {activeSprites.length}{' '}
              sprites
            </span>
          </div>
        </div>

        {/* Right Side Panel: Pixel Loupe & Frame Metadata */}
        <aside className="border border-slate-800 bg-[#111722] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Pixel Loupe Comparison</h2>
              <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                {selectedSprite?.origNum !== undefined
                  ? `Orig #${selectedSprite.origNum}`
                  : `Frame #${selectedSprite?.id ?? 0}`}{' '}
                · {styleLabel}
              </p>
            </div>
            {!activeGeneral.isOriginal && (
              <button
                type="button"
                onClick={() => onCustomize(activeGeneral.id)}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                title="Customize this character"
                aria-label="Customize this character"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}
          </div>

          {selectedSprite && (
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="text-xs text-slate-400 block">Original</span>
                  <div
                    className={`flex items-center justify-center h-44 rounded-lg border border-slate-800 ${backdropClass(
                      backdrop
                    )} overflow-hidden`}
                  >
                    <SpriteFrameCanvas
                      sheetCanvas={originalSheet}
                      frame={selectedSprite}
                      scale={4}
                      pixelDensity={pixelDensity}
                      margin={frameMargin}
                      boxWidth={Math.max(34, selectedSprite.w + frameMargin * 2 + 2)}
                      boxHeight={Math.max(38, selectedSprite.h + frameMargin * 2 + 2)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs text-slate-200 font-medium block truncate">
                    {activeGeneral.name}
                  </span>
                  <div
                    className={`flex items-center justify-center h-44 rounded-lg border border-amber-500/40 ${backdropClass(
                      backdrop
                    )} overflow-hidden`}
                  >
                    <SpriteFrameCanvas
                      sheetCanvas={activeSheet}
                      frame={selectedSprite}
                      scale={4}
                      pixelDensity={pixelDensity}
                      margin={frameMargin}
                      boxWidth={Math.max(34, selectedSprite.w + frameMargin * 2 + 2)}
                      boxHeight={Math.max(38, selectedSprite.h + frameMargin * 2 + 2)}
                    />
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs border-t border-slate-800 pt-4">
                <div>
                  <dt className="text-slate-500">Atlas Origin</dt>
                  <dd className="text-slate-200 font-mono tabular-nums mt-0.5">
                    x:{selectedSprite.x * pixelDensity}, y:{selectedSprite.y * pixelDensity}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Frame Size</dt>
                  <dd className="text-slate-200 font-mono tabular-nums mt-0.5">
                    {selectedSprite.w * pixelDensity} × {selectedSprite.h * pixelDensity} px
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Opaque Pixels</dt>
                  <dd className="text-slate-200 font-mono tabular-nums mt-0.5">
                    {selectedSprite.area} px
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Frame Class</dt>
                  <dd className="text-slate-200 mt-0.5">
                    {selectedSprite.isPhaseGhost
                      ? isKnight
                        ? 'Shock Silhouette'
                        : 'Phase Silhouette'
                      : 'Full Sprite'}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSpriteIdx(
                      (i) => (i - 1 + activeSprites.length) % activeSprites.length
                    )
                  }
                  className="flex-1 py-2 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                >
                  Previous Sprite
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSpriteIdx((i) => (i + 1) % activeSprites.length)}
                  className="flex-1 py-2 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                >
                  Next Sprite
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadFrame}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Selected Frame PNG
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
