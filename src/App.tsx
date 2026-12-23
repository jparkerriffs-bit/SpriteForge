import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Sparkles, Square } from 'lucide-react';
import {
  BLUE_SHAMAN_TEAM1_HD2X_URL,
  CURATED_ANIMATIONS,
  DEFAULT_FOUR_GENERALS,
  HEADDRESS_STYLE_META,
  HERO_SHOWCASE_FRAME,
  IVORY_SHAMAN_GENERAL,
  JOTUNN_GENERAL,
  LOKI_GENERAL,
  ODIN_GENERAL,
  ORNAMENT_STYLE_META,
  ORIGINAL_GENERAL,
  ORIGINAL_SPRITE_URL,
  STANDING_SHOWCASE_FRAME,
  THOR_GENERAL,
} from './engine/presets';
import {
  DEFAULT_FOUR_KNIGHTS,
  KNIGHT_ANIMATIONS,
  KNIGHT_ARMOR_STYLE_META,
  KNIGHT_FLAME_SHOWCASE_FRAME,
  KNIGHT_HELM_STYLE_META,
  KNIGHT_HERO_SHOWCASE_FRAME,
  KNIGHT_SIDE_SHOWCASE_FRAME,
  KNIGHT_STANDING_SHOWCASE_FRAME,
  ORIGINAL_KNIGHT,
  ORIGINAL_KNIGHT_SHEET_URL,
} from './engine/knightPresets';
import {
  DEFAULT_FOUR_YELLOWS,
  ORIGINAL_YELLOW,
  ORIGINAL_YELLOW_SHEET_URL,
  YELLOW_ANIMATIONS,
  YELLOW_GHOST_SHOWCASE_FRAME,
  YELLOW_HERO_SHOWCASE_FRAME,
  YELLOW_MASK_STYLE_META,
  YELLOW_ORNAMENT_STYLE_META,
  YELLOW_SIDE_SHOWCASE_FRAME,
  YELLOW_STANDING_SHOWCASE_FRAME,
} from './engine/yellowPresets';
import {
  ORIGINAL_RED,
  ORIGINAL_RED_SHEET_URL,
  RED_ANIMATIONS,
  RED_HERO_SHOWCASE_FRAME,
  RED_STANDING_SHOWCASE_FRAME,
} from './engine/redPresets';
import {
  analyzeSpriteSheet,
  buildCombinedMasterAtlas,
  downloadAtlasJson,
  downloadCanvasPng,
  imageDataToCanvas,
  renderGeneralSpriteSheet,
  type AnalyzedSpriteSheet,
} from './engine/spriteForge';
import {
  analyzeKnightSpriteSheet,
  renderKnightSpriteSheet,
  type AnalyzedKnightSheet,
} from './engine/knightForge';
import {
  analyzeYellowSpriteSheet,
  renderYellowSpriteSheet,
  type AnalyzedYellowSheet,
} from './engine/yellowForge';
import {
  analyzeRedSpriteSheet,
  renderRedSpriteSheet,
  type AnalyzedRedSheet,
} from './engine/redForge';
import { DEFAULT_HD_OPTIONS, renderHighDensity2xSheet } from './engine/hdPixelPass';
import type {
  BackdropMode,
  CompanionOriginalSheet,
  GeneralConfig,
  SpriteClass,
} from './engine/types';
import { AnimationLab } from './components/AnimationLab';
import { CustomizerWorkspace } from './components/CustomizerWorkspace';
import { OverviewGallery } from './components/OverviewGallery';
import { SheetInspector } from './components/SheetInspector';

type WorkspaceTab = 'overview' | 'inspector' | 'animation' | 'customize';
type RenderMode = 'hd2x' | 'classic1x';

const GENERAL_STORAGE_KEY = 'general_sprite_forge_configs_v11';
const YELLOW_STORAGE_KEY = 'yellow_sprite_forge_configs_v1';
const KNIGHT_STORAGE_KEY = 'knight_sprite_forge_configs_v2';

const DEFAULT_ALL_GENERALS: GeneralConfig[] = [
  ODIN_GENERAL,
  JOTUNN_GENERAL,
  LOKI_GENERAL,
  THOR_GENERAL,
  IVORY_SHAMAN_GENERAL,
  ...DEFAULT_FOUR_GENERALS,
];

const GENERAL_PREVIEW_POSES = [
  { label: 'Original Ref', frame: HERO_SHOWCASE_FRAME, useOriginal: true },
  { label: 'Front Cast', frame: HERO_SHOWCASE_FRAME },
  { label: 'Front Stance', frame: STANDING_SHOWCASE_FRAME },
  { label: 'Side Profile', frame: { x: 27, y: 388, w: 24, h: 30 } },
  { label: 'Phase Ghost', frame: { x: 227, y: 0, w: 25, h: 34 } },
];

const YELLOW_PREVIEW_POSES = [
  { label: 'Original Yellow', frame: YELLOW_HERO_SHOWCASE_FRAME, useOriginal: true },
  { label: 'Front Cast', frame: YELLOW_HERO_SHOWCASE_FRAME },
  { label: 'Front Stance', frame: YELLOW_STANDING_SHOWCASE_FRAME },
  { label: 'Side Profile', frame: YELLOW_SIDE_SHOWCASE_FRAME },
  { label: 'Phase Ghost', frame: YELLOW_GHOST_SHOWCASE_FRAME },
];

const KNIGHT_PREVIEW_POSES = [
  { label: 'Original Ref', frame: KNIGHT_HERO_SHOWCASE_FRAME, useOriginal: true },
  { label: 'Power Stance', frame: KNIGHT_HERO_SHOWCASE_FRAME },
  { label: 'Front Idle', frame: KNIGHT_STANDING_SHOWCASE_FRAME },
  { label: 'Side Stride', frame: KNIGHT_SIDE_SHOWCASE_FRAME },
  { label: 'Flame Strike', frame: KNIGHT_FLAME_SHOWCASE_FRAME },
];

interface CachedSheetEntry {
  config: GeneralConfig;
  renderKey: string;
  canvas: HTMLCanvasElement;
}

function loadSavedConfigs(key: string, defaults: GeneralConfig[]): GeneralConfig[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === defaults.length) {
      return (parsed as GeneralConfig[]).map((item) => {
        const def = defaults.find((d) => d.id === item.id);
        return {
          ...item,
          bodyBulk: item.bodyBulk ?? def?.bodyBulk ?? 0,
          capeEnabled: item.capeEnabled ?? def?.capeEnabled ?? false,
          noDarkOutline: item.noDarkOutline ?? def?.noDarkOutline ?? false,
        };
      });
    }
  } catch {
    // Ignore storage read errors
  }
  return defaults;
}

const RENDER_PREFS_KEY = 'sprite_forge_render_prefs_v1';

function loadRenderPrefs(): { renderMode: RenderMode; darkOutline: boolean } {
  try {
    const raw = localStorage.getItem(RENDER_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        renderMode: parsed.renderMode === 'classic1x' ? 'classic1x' : 'hd2x',
        darkOutline: typeof parsed.darkOutline === 'boolean' ? parsed.darkOutline : true,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { renderMode: 'hd2x', darkOutline: true };
}

export default function App() {
  const [spriteClass, setSpriteClass] = useState<SpriteClass>('general');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [renderMode, setRenderMode] = useState<RenderMode>(() => loadRenderPrefs().renderMode);
  const [darkOutline, setDarkOutline] = useState<boolean>(() => loadRenderPrefs().darkOutline);

  const [generals, setGenerals] = useState<GeneralConfig[]>(() =>
    loadSavedConfigs(GENERAL_STORAGE_KEY, DEFAULT_ALL_GENERALS)
  );
  const [yellows, setYellows] = useState<GeneralConfig[]>(() =>
    loadSavedConfigs(YELLOW_STORAGE_KEY, DEFAULT_FOUR_YELLOWS)
  );
  const [knights, setKnights] = useState<GeneralConfig[]>(() =>
    loadSavedConfigs(KNIGHT_STORAGE_KEY, DEFAULT_FOUR_KNIGHTS)
  );

  const [selectedGeneralId, setSelectedGeneralId] = useState<string>(ORIGINAL_GENERAL.id);
  const [selectedYellowId, setSelectedYellowId] = useState<string>(ORIGINAL_YELLOW.id);
  const [selectedKnightId, setSelectedKnightId] = useState<string>(ORIGINAL_KNIGHT.id);
  const [backdrop, setBackdrop] = useState<BackdropMode>('arena');

  const [analyzedGeneral, setAnalyzedGeneral] = useState<AnalyzedSpriteSheet | null>(null);
  const [blueShamanHdCanvas, setBlueShamanHdCanvas] = useState<HTMLCanvasElement | null>(null);
  const [analyzedYellow, setAnalyzedYellow] = useState<AnalyzedYellowSheet | null>(null);
  const [analyzedRed, setAnalyzedRed] = useState<AnalyzedRedSheet | null>(null);
  const [analyzedKnight, setAnalyzedKnight] = useState<AnalyzedKnightSheet | null>(null);
  const [generalLoadError, setGeneralLoadError] = useState<string | null>(null);
  const [yellowLoadError, setYellowLoadError] = useState<string | null>(null);
  const [knightLoadError, setKnightLoadError] = useState<string | null>(null);

  const generalCacheRef = useRef<Map<string, CachedSheetEntry>>(new Map());
  const yellowCacheRef = useRef<Map<string, CachedSheetEntry>>(new Map());
  const redCacheRef = useRef<Map<string, CachedSheetEntry>>(new Map());
  const knightCacheRef = useRef<Map<string, CachedSheetEntry>>(new Map());

  // Load and analyze the original BlueShaman (Generals) reference sheet
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const offscreen = document.createElement('canvas');
      offscreen.width = img.naturalWidth;
      offscreen.height = img.naturalHeight;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
      generalCacheRef.current.clear();
      setGeneralLoadError(null);
      setAnalyzedGeneral(analyzeSpriteSheet(imageData));
    };
    img.onerror = () => {
      if (!cancelled) setGeneralLoadError('Could not load the reference General sprite sheet.');
    };
    img.src = ORIGINAL_SPRITE_URL;
    return () => {
      cancelled = true;
    };
  }, []);

  // Load the user's exact outline-free HD 2x sprite sheet for Blue Shaman / General Team 1
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0);
      setBlueShamanHdCanvas(canvas);
    };
    img.src = BLUE_SHAMAN_TEAM1_HD2X_URL;
    return () => {
      cancelled = true;
    };
  }, []);

  // Load and analyze the packed Original Knight (476-frame) reference sheet
  useEffect(() => {
    let cancelled = false;
    const candidates = Array.from(
      new Set([ORIGINAL_KNIGHT_SHEET_URL, '/assets/knights/OriginalKnightSheet.png'])
    );
    let idx = 0;

    const tryLoad = () => {
      if (cancelled || idx >= candidates.length) return;
      const url = candidates[idx++];
      const img = new Image();
      if (/^https?:\/\//i.test(url)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (cancelled) return;
        try {
          const offscreen = document.createElement('canvas');
          offscreen.width = img.naturalWidth;
          offscreen.height = img.naturalHeight;
          const ctx = offscreen.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
          knightCacheRef.current.clear();
          setKnightLoadError(null);
          setAnalyzedKnight(analyzeKnightSpriteSheet(imageData));
        } catch {
          if (idx < candidates.length) tryLoad();
          else if (!cancelled) setKnightLoadError('Could not decode the reference Knight sprite sheet.');
        }
      };
      img.onerror = () => {
        if (idx < candidates.length) tryLoad();
        else if (!cancelled) setKnightLoadError('Could not load the reference Knight sprite sheet.');
      };
      img.src = url;
    };

    tryLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load and analyze the packed Original Yellow (265-frame) reference sheet
  useEffect(() => {
    let cancelled = false;
    const candidates = Array.from(
      new Set([ORIGINAL_YELLOW_SHEET_URL, '/assets/yellow/OriginalYellowSheet.png'])
    );
    let idx = 0;

    const tryLoad = () => {
      if (cancelled || idx >= candidates.length) return;
      const url = candidates[idx++];
      const img = new Image();
      if (/^https?:\/\//i.test(url)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (cancelled) return;
        try {
          const offscreen = document.createElement('canvas');
          offscreen.width = img.naturalWidth;
          offscreen.height = img.naturalHeight;
          const ctx = offscreen.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
          yellowCacheRef.current.clear();
          setYellowLoadError(null);
          setAnalyzedYellow(analyzeYellowSpriteSheet(imageData));
        } catch {
          if (idx < candidates.length) tryLoad();
          else if (!cancelled) {
            setYellowLoadError('Could not decode the Original Yellow sprite sheet.');
          }
        }
      };
      img.onerror = () => {
        if (idx < candidates.length) tryLoad();
        else if (!cancelled) {
          setYellowLoadError('Could not load the Original Yellow sprite sheet.');
        }
      };
      img.src = url;
    };

    tryLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load and analyze the packed Original Red (265-frame) reference sheet for the General Lineup
  useEffect(() => {
    let cancelled = false;
    const candidates = Array.from(
      new Set([ORIGINAL_RED_SHEET_URL, '/assets/red/OriginalRedSheet.png'])
    );
    let idx = 0;

    const tryLoad = () => {
      if (cancelled || idx >= candidates.length) return;
      const url = candidates[idx++];
      const img = new Image();
      if (/^https?:\/\//i.test(url)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (cancelled) return;
        try {
          const offscreen = document.createElement('canvas');
          offscreen.width = img.naturalWidth;
          offscreen.height = img.naturalHeight;
          const ctx = offscreen.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
          redCacheRef.current.clear();
          setAnalyzedRed(analyzeRedSpriteSheet(imageData));
        } catch {
          if (idx < candidates.length) tryLoad();
        }
      };
      img.onerror = () => {
        if (idx < candidates.length) tryLoad();
      };
      img.src = url;
    };

    tryLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist user customizations locally per class
  useEffect(() => {
    try {
      localStorage.setItem(GENERAL_STORAGE_KEY, JSON.stringify(generals));
    } catch {
      // Ignore quota errors
    }
  }, [generals]);

  useEffect(() => {
    try {
      localStorage.setItem(YELLOW_STORAGE_KEY, JSON.stringify(yellows));
    } catch {
      // Ignore quota errors
    }
  }, [yellows]);

  useEffect(() => {
    try {
      localStorage.setItem(KNIGHT_STORAGE_KEY, JSON.stringify(knights));
    } catch {
      // Ignore quota errors
    }
  }, [knights]);

  useEffect(() => {
    try {
      localStorage.setItem(RENDER_PREFS_KEY, JSON.stringify({ renderMode, darkOutline }));
    } catch {
      // Ignore quota errors
    }
  }, [renderMode, darkOutline]);

  const pixelDensity: 1 | 2 = renderMode === 'hd2x' ? 2 : 1;

  // Render General sprite sheets with per-character memoization (only re-renders changed configs)
  const generalCanvases = useMemo<Record<string, HTMLCanvasElement>>(() => {
    if (!analyzedGeneral || spriteClass !== 'general') return {};
    const cache = generalCacheRef.current;
    const map: Record<string, HTMLCanvasElement> = {};
    const allList = [ORIGINAL_GENERAL, ...generals];

    for (const cfg of allList) {
      // Blue Shaman / General Team 1 uses the exact outline-free HD 2x sheet directly
      if (cfg.id === ORIGINAL_GENERAL.id && renderMode === 'hd2x' && blueShamanHdCanvas) {
        map[cfg.id] = blueShamanHdCanvas;
        continue;
      }
      const effectiveDarkOutline = cfg.noDarkOutline ? false : darkOutline;
      const cfgRenderKey = `${renderMode}:${effectiveDarkOutline ? 1 : 0}`;
      const hit = cache.get(cfg.id);
      if (hit && hit.config === cfg && hit.renderKey === cfgRenderKey) {
        map[cfg.id] = hit.canvas;
        continue;
      }
      const hdOpts = { ...DEFAULT_HD_OPTIONS, darkOutline: effectiveDarkOutline };
      const img1x = renderGeneralSpriteSheet(analyzedGeneral, cfg);
      const finalImg =
        renderMode === 'hd2x'
          ? renderHighDensity2xSheet(img1x, analyzedGeneral.compMap, hdOpts)
          : img1x;
      const canvas = imageDataToCanvas(finalImg);
      cache.set(cfg.id, { config: cfg, renderKey: cfgRenderKey, canvas });
      map[cfg.id] = canvas;
    }
    return map;
  }, [analyzedGeneral, blueShamanHdCanvas, generals, spriteClass, renderMode, darkOutline]);

  // Always keep Original Yellow rendered so it appears in BOTH Generals lineup & Original Yellow tab
  const originalYellowCanvas = useMemo<HTMLCanvasElement | null>(() => {
    if (!analyzedYellow) return null;
    const cache = yellowCacheRef.current;
    const effectiveDarkOutline = ORIGINAL_YELLOW.noDarkOutline ? false : darkOutline;
    const cfgRenderKey = `${renderMode}:${effectiveDarkOutline ? 1 : 0}`;
    const hit = cache.get(ORIGINAL_YELLOW.id);
    if (hit && hit.config === ORIGINAL_YELLOW && hit.renderKey === cfgRenderKey) {
      return hit.canvas;
    }
    const hdOpts = { ...DEFAULT_HD_OPTIONS, darkOutline: effectiveDarkOutline };
    const img1x = renderYellowSpriteSheet(analyzedYellow, ORIGINAL_YELLOW);
    const finalImg =
      renderMode === 'hd2x'
        ? renderHighDensity2xSheet(img1x, analyzedYellow.spriteIds, hdOpts)
        : img1x;
    const canvas = imageDataToCanvas(finalImg);
    cache.set(ORIGINAL_YELLOW.id, { config: ORIGINAL_YELLOW, renderKey: cfgRenderKey, canvas });
    return canvas;
  }, [analyzedYellow, renderMode, darkOutline]);

  // Render Original Yellow & Sun-Mask variant sprite sheets with per-character memoization
  const yellowCanvases = useMemo<Record<string, HTMLCanvasElement>>(() => {
    if (!analyzedYellow || spriteClass !== 'yellow') return {};
    const cache = yellowCacheRef.current;
    const map: Record<string, HTMLCanvasElement> = {};
    if (originalYellowCanvas) {
      map[ORIGINAL_YELLOW.id] = originalYellowCanvas;
    }

    for (const cfg of yellows) {
      const effectiveDarkOutline = cfg.noDarkOutline ? false : darkOutline;
      const cfgRenderKey = `${renderMode}:${effectiveDarkOutline ? 1 : 0}`;
      const hit = cache.get(cfg.id);
      if (hit && hit.config === cfg && hit.renderKey === cfgRenderKey) {
        map[cfg.id] = hit.canvas;
        continue;
      }
      const hdOpts = { ...DEFAULT_HD_OPTIONS, darkOutline: effectiveDarkOutline };
      const img1x = renderYellowSpriteSheet(analyzedYellow, cfg);
      const finalImg =
        renderMode === 'hd2x'
          ? renderHighDensity2xSheet(img1x, analyzedYellow.spriteIds, hdOpts)
          : img1x;
      const canvas = imageDataToCanvas(finalImg);
      cache.set(cfg.id, { config: cfg, renderKey: cfgRenderKey, canvas });
      map[cfg.id] = canvas;
    }
    return map;
  }, [analyzedYellow, originalYellowCanvas, yellows, spriteClass, renderMode, darkOutline]);

  // Always keep Original Red rendered so it appears in the General Lineup
  const originalRedCanvas = useMemo<HTMLCanvasElement | null>(() => {
    if (!analyzedRed) return null;
    const cache = redCacheRef.current;
    const effectiveDarkOutline = ORIGINAL_RED.noDarkOutline ? false : darkOutline;
    const cfgRenderKey = `${renderMode}:${effectiveDarkOutline ? 1 : 0}`;
    const hit = cache.get(ORIGINAL_RED.id);
    if (hit && hit.config === ORIGINAL_RED && hit.renderKey === cfgRenderKey) {
      return hit.canvas;
    }
    const hdOpts = { ...DEFAULT_HD_OPTIONS, darkOutline: effectiveDarkOutline };
    const img1x = renderRedSpriteSheet(analyzedRed);
    const finalImg =
      renderMode === 'hd2x'
        ? renderHighDensity2xSheet(img1x, analyzedRed.spriteIds, hdOpts)
        : img1x;
    const canvas = imageDataToCanvas(finalImg);
    cache.set(ORIGINAL_RED.id, { config: ORIGINAL_RED, renderKey: cfgRenderKey, canvas });
    return canvas;
  }, [analyzedRed, renderMode, darkOutline]);

  // Bundle Original Yellow & Original Red as companion reference sheets inside the Generals lineup
  const generalCompanionOriginals = useMemo<CompanionOriginalSheet[]>(() => {
    if (spriteClass !== 'general') return [];
    const list: CompanionOriginalSheet[] = [];

    if (analyzedYellow && originalYellowCanvas) {
      const byId = new Map(YELLOW_ANIMATIONS.map((c) => [c.id, c]));
      const fallbackClip = YELLOW_ANIMATIONS[0];
      list.push({
        config: ORIGINAL_YELLOW,
        sheetCanvas: originalYellowCanvas,
        sprites: analyzedYellow.sprites,
        sheetWidth: analyzedYellow.width,
        sheetHeight: analyzedYellow.height,
        heroFrame: YELLOW_HERO_SHOWCASE_FRAME,
        standingFrame: YELLOW_STANDING_SHOWCASE_FRAME,
        animationsByClipId: {
          'cast-lightning': byId.get('yellow-cast') ?? fallbackClip,
          'front-march': byId.get('yellow-march') ?? fallbackClip,
          'staff-combo': byId.get('yellow-staff') ?? fallbackClip,
          'phase-warp': byId.get('yellow-phase') ?? fallbackClip,
          'side-stride': byId.get('yellow-side-march') ?? fallbackClip,
          knockdown: byId.get('yellow-fall') ?? fallbackClip,
        },
      });
    }

    if (analyzedRed && originalRedCanvas) {
      const byId = new Map(RED_ANIMATIONS.map((c) => [c.id, c]));
      const fallbackClip = RED_ANIMATIONS[0];
      list.push({
        config: ORIGINAL_RED,
        sheetCanvas: originalRedCanvas,
        sprites: analyzedRed.sprites,
        sheetWidth: analyzedRed.width,
        sheetHeight: analyzedRed.height,
        heroFrame: RED_HERO_SHOWCASE_FRAME,
        standingFrame: RED_STANDING_SHOWCASE_FRAME,
        animationsByClipId: {
          'cast-lightning': byId.get('red-cast') ?? fallbackClip,
          'front-march': byId.get('red-march') ?? fallbackClip,
          'staff-combo': byId.get('red-staff') ?? fallbackClip,
          'phase-warp': byId.get('red-phase') ?? fallbackClip,
          'side-stride': byId.get('red-side-march') ?? fallbackClip,
          knockdown: byId.get('red-fall') ?? fallbackClip,
        },
      });
    }

    return list;
  }, [spriteClass, analyzedYellow, originalYellowCanvas, analyzedRed, originalRedCanvas]);

  // Render Knight sprite sheets with per-character memoization
  const knightCanvases = useMemo<Record<string, HTMLCanvasElement>>(() => {
    if (!analyzedKnight || spriteClass !== 'knight') return {};
    const cache = knightCacheRef.current;
    const map: Record<string, HTMLCanvasElement> = {};
    const allList = [ORIGINAL_KNIGHT, ...knights];

    for (const cfg of allList) {
      const effectiveDarkOutline = cfg.noDarkOutline ? false : darkOutline;
      const cfgRenderKey = `${renderMode}:${effectiveDarkOutline ? 1 : 0}`;
      const hit = cache.get(cfg.id);
      if (hit && hit.config === cfg && hit.renderKey === cfgRenderKey) {
        map[cfg.id] = hit.canvas;
        continue;
      }
      const hdOpts = { ...DEFAULT_HD_OPTIONS, darkOutline: effectiveDarkOutline };
      const img1x = renderKnightSpriteSheet(analyzedKnight, cfg);
      const finalImg =
        renderMode === 'hd2x'
          ? renderHighDensity2xSheet(img1x, analyzedKnight.spriteIds, hdOpts)
          : img1x;
      const canvas = imageDataToCanvas(finalImg);
      cache.set(cfg.id, { config: cfg, renderKey: cfgRenderKey, canvas });
      map[cfg.id] = canvas;
    }
    return map;
  }, [analyzedKnight, knights, spriteClass, renderMode, darkOutline]);

  const isKnight = spriteClass === 'knight';
  const isYellow = spriteClass === 'yellow';
  const activeAnalyzed = isKnight
    ? analyzedKnight
    : isYellow
      ? analyzedYellow
      : analyzedGeneral;
  const activeLoadError = isKnight
    ? knightLoadError
    : isYellow
      ? yellowLoadError
      : generalLoadError;
  const activeOriginal = isKnight
    ? ORIGINAL_KNIGHT
    : isYellow
      ? ORIGINAL_YELLOW
      : ORIGINAL_GENERAL;
  const activeConfigs = isKnight ? knights : isYellow ? yellows : generals;
  const activeCanvases = isKnight
    ? knightCanvases
    : isYellow
      ? yellowCanvases
      : generalCanvases;
  const activeSelectedId = isKnight
    ? selectedKnightId
    : isYellow
      ? selectedYellowId
      : selectedGeneralId;

  const setActiveSelectedId = useCallback(
    (id: string) => {
      if (isKnight) setSelectedKnightId(id);
      else if (isYellow) setSelectedYellowId(id);
      else setSelectedGeneralId(id);
    },
    [isKnight, isYellow]
  );

  const handleUpdateConfig = useCallback(
    (id: string, next: GeneralConfig) => {
      if (isKnight) {
        setKnights((prev) => prev.map((k) => (k.id === id ? next : k)));
      } else if (isYellow) {
        setYellows((prev) => prev.map((y) => (y.id === id ? next : y)));
      } else {
        setGenerals((prev) => prev.map((g) => (g.id === id ? next : g)));
      }
    },
    [isKnight, isYellow]
  );

  const handleResetConfig = useCallback(
    (id: string) => {
      if (isKnight) {
        const preset = DEFAULT_FOUR_KNIGHTS.find((k) => k.id === id);
        if (preset) setKnights((prev) => prev.map((k) => (k.id === id ? preset : k)));
      } else if (isYellow) {
        const preset = DEFAULT_FOUR_YELLOWS.find((y) => y.id === id);
        if (preset) setYellows((prev) => prev.map((y) => (y.id === id ? preset : y)));
      } else {
        const preset = DEFAULT_ALL_GENERALS.find((g) => g.id === id);
        if (preset) setGenerals((prev) => prev.map((g) => (g.id === id ? preset : g)));
      }
    },
    [isKnight, isYellow]
  );

  const handleDownloadSingle = useCallback(
    (id: string) => {
      const canvas =
        id === ORIGINAL_YELLOW.id && originalYellowCanvas
          ? originalYellowCanvas
          : id === ORIGINAL_RED.id && originalRedCanvas
            ? originalRedCanvas
            : activeCanvases[id];
      if (!canvas) return;
      const item = [activeOriginal, ORIGINAL_YELLOW, ORIGINAL_RED, ...activeConfigs].find(
        (g) => g.id === id
      );
      const baseSlug =
        !isKnight && !isYellow && id === ORIGINAL_GENERAL.id
          ? 'blue_shaman_team1'
          : id === ORIGINAL_YELLOW.id
            ? 'original_yellow_shaman'
            : id === ORIGINAL_RED.id
              ? 'original_red_shaman'
              : (item?.name ?? id).toLowerCase().replace(/[^a-z0-9]+/g, '_');
      const densityTag = pixelDensity === 2 ? '_hd2x' : '';
      downloadCanvasPng(canvas, `${baseSlug}${densityTag}_spritesheet.png`);
    },
    [
      activeCanvases,
      activeOriginal,
      activeConfigs,
      isKnight,
      isYellow,
      originalYellowCanvas,
      originalRedCanvas,
      pixelDensity,
    ]
  );

  const handleDownloadMaster = useCallback(() => {
    const orderedCanvases: HTMLCanvasElement[] = [];
    if (!isKnight && !isYellow) {
      if (activeCanvases[activeOriginal.id]) {
        orderedCanvases.push(activeCanvases[activeOriginal.id]);
      }
      for (const comp of generalCompanionOriginals) {
        if (comp.sheetCanvas) orderedCanvases.push(comp.sheetCanvas);
      }
    }
    for (const g of activeConfigs) {
      if (activeCanvases[g.id]) orderedCanvases.push(activeCanvases[g.id]);
    }
    if (orderedCanvases.length === 0) return;
    const master = buildCombinedMasterAtlas(orderedCanvases, 16 * pixelDensity);
    const densityTag = pixelDensity === 2 ? '_hd2x' : '';
    downloadCanvasPng(
      master,
      isKnight
        ? `all_remade_knights${densityTag}_master.png`
        : isYellow
          ? `all_yellow_shamans${densityTag}_master.png`
          : `all_${orderedCanvases.length}_generals${densityTag}_master.png`
    );
  }, [activeConfigs, activeCanvases, activeOriginal.id, generalCompanionOriginals, isKnight, isYellow, pixelDensity]);

  const handleDownloadAtlasJson = useCallback(() => {
    if (!activeAnalyzed) return;
    const d = pixelDensity;
    const scaledSprites =
      d === 1
        ? activeAnalyzed.sprites
        : activeAnalyzed.sprites.map((s) => ({
            ...s,
            x: s.x * d,
            y: s.y * d,
            w: s.w * d,
            h: s.h * d,
          }));
    const densityTag = d === 2 ? '_hd2x' : '';
    downloadAtlasJson(
      scaledSprites,
      isKnight
        ? `knight_spritesheet${densityTag}_atlas.json`
        : isYellow
          ? `original_yellow_spritesheet${densityTag}_atlas.json`
          : `general_spritesheet${densityTag}_atlas.json`,
      activeAnalyzed.width * d,
      activeAnalyzed.height * d
    );
  }, [activeAnalyzed, isKnight, isYellow, pixelDensity]);

  const openInspector = useCallback(
    (id: string) => {
      setActiveSelectedId(id);
      setActiveTab('inspector');
    },
    [setActiveSelectedId]
  );

  const openCustomizer = useCallback(
    (id: string) => {
      if (id === ORIGINAL_YELLOW.id && !isYellow) {
        setSpriteClass('yellow');
        setSelectedYellowId(DEFAULT_FOUR_YELLOWS[0].id);
        setActiveTab('customize');
        return;
      }
      const fallback = isKnight
        ? DEFAULT_FOUR_KNIGHTS[0].id
        : isYellow
          ? DEFAULT_FOUR_YELLOWS[0].id
          : JOTUNN_GENERAL.id;
      setActiveSelectedId(id === activeOriginal.id ? fallback : id);
      setActiveTab('customize');
    },
    [isKnight, isYellow, activeOriginal.id, setActiveSelectedId]
  );

  const navLinks: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'inspector', label: 'Sheet Inspector' },
    { id: 'animation', label: 'Animation Lab' },
    { id: 'customize', label: 'Customize' },
  ];

  const outWidth = (activeAnalyzed?.width ?? (isKnight ? 693 : isYellow ? 590 : 475)) * pixelDensity;
  const outHeight =
    (activeAnalyzed?.height ?? (isKnight ? 762 : isYellow ? 737 : 506)) * pixelDensity;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0F17]/95 backdrop-blur border-b border-slate-800/90">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer font-[var(--font-display)]"
          >
            General Sprite Forge
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav aria-label="Workspace navigation" className="flex items-center gap-6 overflow-x-auto">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setActiveTab(link.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-slate-50 border-amber-500'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadMaster}
              disabled={!activeAnalyzed}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isKnight
                ? `Download All ${knights.length} Knight PNGs`
                : isYellow
                  ? `Download All ${yellows.length} Yellow PNGs`
                  : `Download All ${1 + 2 + generals.length} General PNGs`}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-6 space-y-6">
        {/* Clean Unit Class & High-Density Render Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setSpriteClass('general')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                spriteClass === 'general'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Generals ({1 + 2 + generals.length}) · 264 Frames
            </button>
            <button
              type="button"
              onClick={() => setSpriteClass('yellow')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                isYellow
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original Yellow · 265 Frames
            </button>
            <button
              type="button"
              onClick={() => setSpriteClass('knight')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                isKnight
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Knights · 476 Frames
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Explicit High-Density Pixel Art On/Off Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={renderMode === 'hd2x'}
              onClick={() => setRenderMode((m) => (m === 'hd2x' ? 'classic1x' : 'hd2x'))}
              className={`inline-flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                renderMode === 'hd2x'
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200 hover:bg-cyan-500/20'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600 hover:text-slate-100'
              }`}
            >
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  renderMode === 'hd2x' ? 'text-cyan-400' : 'text-slate-500'
                }`}
              />
              <span>High-Density Pixel Art</span>
              <span
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  renderMode === 'hd2x' ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-slate-950 transition-transform ${
                    renderMode === 'hd2x' ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wide">
                {renderMode === 'hd2x' ? 'On' : 'Off'}
              </span>
            </button>

            {/* 1px Dark Outer Silhouette Toggle (when High-Density is enabled) */}
            {renderMode === 'hd2x' && (
              <button
                type="button"
                onClick={() => setDarkOutline((v) => !v)}
                aria-pressed={darkOutline}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  darkOutline
                    ? 'bg-slate-800 border-slate-600 text-slate-100'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Square className="w-3 h-3" />
                1px Outline: {darkOutline ? 'On' : 'Off'}
              </button>
            )}

            <div className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
              {outWidth} × {outHeight} · {renderMode === 'hd2x' ? 'HD 2×' : 'Classic 1×'}
            </div>
          </div>
        </div>

        {activeLoadError ? (
          <div className="border border-red-900/60 bg-red-950/30 rounded-xl p-6 text-sm text-red-200">
            {activeLoadError}
          </div>
        ) : !activeAnalyzed ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-8 w-80 bg-slate-800/80 rounded" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-64 bg-slate-900 border border-slate-800 rounded-xl" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewGallery
                spriteClass={spriteClass}
                originalConfig={activeOriginal}
                companionOriginals={generalCompanionOriginals}
                generals={activeConfigs}
                sheetCanvases={activeCanvases}
                spriteCount={activeAnalyzed.sprites.length}
                sheetWidth={activeAnalyzed.width}
                sheetHeight={activeAnalyzed.height}
                pixelDensity={pixelDensity}
                animations={
                  isKnight
                    ? KNIGHT_ANIMATIONS
                    : isYellow
                      ? YELLOW_ANIMATIONS
                      : CURATED_ANIMATIONS
                }
                heroFrame={
                  isKnight
                    ? KNIGHT_HERO_SHOWCASE_FRAME
                    : isYellow
                      ? YELLOW_HERO_SHOWCASE_FRAME
                      : HERO_SHOWCASE_FRAME
                }
                standingFrame={
                  isKnight
                    ? KNIGHT_STANDING_SHOWCASE_FRAME
                    : isYellow
                      ? YELLOW_STANDING_SHOWCASE_FRAME
                      : STANDING_SHOWCASE_FRAME
                }
                headdressMeta={
                  isKnight
                    ? KNIGHT_HELM_STYLE_META
                    : isYellow
                      ? YELLOW_MASK_STYLE_META
                      : HEADDRESS_STYLE_META
                }
                backdrop={backdrop}
                onBackdropChange={setBackdrop}
                onInspect={openInspector}
                onCustomize={openCustomizer}
                onDownloadSingle={handleDownloadSingle}
                onDownloadMaster={handleDownloadMaster}
                onDownloadAtlasJson={handleDownloadAtlasJson}
              />
            )}

            {activeTab === 'inspector' && (
              <SheetInspector
                spriteClass={spriteClass}
                originalConfig={activeOriginal}
                companionOriginals={generalCompanionOriginals}
                generals={activeConfigs}
                selectedId={activeSelectedId}
                onSelectId={setActiveSelectedId}
                sheetCanvases={activeCanvases}
                sprites={activeAnalyzed.sprites}
                pixelDensity={pixelDensity}
                headdressMeta={
                  isKnight
                    ? KNIGHT_HELM_STYLE_META
                    : isYellow
                      ? YELLOW_MASK_STYLE_META
                      : HEADDRESS_STYLE_META
                }
                backdrop={backdrop}
                onBackdropChange={setBackdrop}
                onCustomize={openCustomizer}
                onDownloadSingle={handleDownloadSingle}
              />
            )}

            {activeTab === 'animation' && (
              <AnimationLab
                spriteClass={spriteClass}
                originalConfig={activeOriginal}
                companionOriginals={generalCompanionOriginals}
                generals={activeConfigs}
                sheetCanvases={activeCanvases}
                pixelDensity={pixelDensity}
                animations={
                  isKnight
                    ? KNIGHT_ANIMATIONS
                    : isYellow
                      ? YELLOW_ANIMATIONS
                      : CURATED_ANIMATIONS
                }
                headdressMeta={
                  isKnight
                    ? KNIGHT_HELM_STYLE_META
                    : isYellow
                      ? YELLOW_MASK_STYLE_META
                      : HEADDRESS_STYLE_META
                }
                backdrop={backdrop}
                onBackdropChange={setBackdrop}
                onInspect={openInspector}
              />
            )}

            {activeTab === 'customize' && (
              <CustomizerWorkspace
                spriteClass={spriteClass}
                generals={activeConfigs}
                selectedId={
                  activeSelectedId === activeOriginal.id ||
                  activeSelectedId === ORIGINAL_YELLOW.id ||
                  activeSelectedId === ORIGINAL_RED.id
                    ? activeConfigs[0]?.id ?? activeSelectedId
                    : activeSelectedId
                }
                onSelectId={setActiveSelectedId}
                sheetCanvases={activeCanvases}
                originalSheet={activeCanvases[activeOriginal.id] ?? null}
                spriteCount={activeAnalyzed.sprites.length}
                sheetWidth={activeAnalyzed.width}
                sheetHeight={activeAnalyzed.height}
                pixelDensity={pixelDensity}
                headdressMeta={
                  isKnight
                    ? KNIGHT_HELM_STYLE_META
                    : isYellow
                      ? YELLOW_MASK_STYLE_META
                      : HEADDRESS_STYLE_META
                }
                ornamentMeta={
                  isKnight
                    ? KNIGHT_ARMOR_STYLE_META
                    : isYellow
                      ? YELLOW_ORNAMENT_STYLE_META
                      : ORNAMENT_STYLE_META
                }
                previewPoses={
                  isKnight
                    ? KNIGHT_PREVIEW_POSES
                    : isYellow
                      ? YELLOW_PREVIEW_POSES
                      : GENERAL_PREVIEW_POSES
                }
                backdrop={backdrop}
                onUpdateGeneral={handleUpdateConfig}
                onResetGeneral={handleResetConfig}
                onDownloadSingle={handleDownloadSingle}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
