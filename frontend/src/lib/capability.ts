import { storage } from './storage';

export type DevOverrideMode = 'auto' | 'force-all' | 'css3d-only' | 'off';
export type SimulatedInAppBrowser = 'none' | 'whatsapp' | 'instagram' | 'line';

export interface Dev3DSimulationState {
  mode: DevOverrideMode;
  simulatedReducedMotion: boolean;
  simulatedInAppBrowser: SimulatedInAppBrowser;
}

export interface Capability3DReport {
  /** Apakah efek CSS 3D diizinkan (false bila reduced-motion aktif atau pengguna mematikan 3D) */
  css3d: boolean;
  /** Apakah efek WebGL / Three.js diizinkan (false bila Save-Data, RAM/CPU <= 2, In-App Browser, atau WebGL tidak tersedia) */
  webgl: boolean;
  /** Alias kompatibilitas untuk engine undangan */
  allowed: boolean;
  reason?: string;
  supportsWebGL: boolean;
  isLowMemoryOrCpu: boolean;
  isSaveData: boolean;
  isInAppBrowser: boolean;
  detectedUserAgentLabel: string;
  prefersReducedMotion: boolean;
  userDisabled3D: boolean;
  devOverrideMode?: DevOverrideMode;
  devSimulatedReducedMotion?: boolean;
  devSimulatedInAppBrowser?: SimulatedInAppBrowser;
}

const USER_DISABLE_3D_KEY = 'prefer_disable_3d';
const DEV_SIM_SESSION_KEY = 'undangin:dev_3d_sim_v1';

const DEFAULT_SIM_STATE: Dev3DSimulationState = {
  mode: 'auto',
  simulatedReducedMotion: false,
  simulatedInAppBrowser: 'none',
};

function loadSimState(): Dev3DSimulationState {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return { ...DEFAULT_SIM_STATE };
  }
  try {
    const raw = window.sessionStorage.getItem(DEV_SIM_SESSION_KEY);
    if (!raw) return { ...DEFAULT_SIM_STATE };
    const parsed = JSON.parse(raw) as Partial<Dev3DSimulationState>;
    return {
      mode: parsed.mode || 'auto',
      simulatedReducedMotion: Boolean(parsed.simulatedReducedMotion),
      simulatedInAppBrowser: parsed.simulatedInAppBrowser || 'none',
    };
  } catch {
    return { ...DEFAULT_SIM_STATE };
  }
}

let devSimState: Dev3DSimulationState = loadSimState();

export function setDev3DSimulation(params: Partial<Dev3DSimulationState>): void {
  devSimState = {
    ...devSimState,
    ...params,
  };
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(DEV_SIM_SESSION_KEY, JSON.stringify(devSimState));
    } catch {
      // ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent('undangin:3d-pref-change'));
  }
}

export function getDev3DSimulation(): Dev3DSimulationState {
  return { ...devSimState };
}

// Singleton guard so at most 1 WebGL canvas is mounted on a page at any time
let activeWebGLCanvasId: string | null = null;

export function claimWebGLCanvasSlot(id: string): boolean {
  if (activeWebGLCanvasId === null || activeWebGLCanvasId === id) {
    activeWebGLCanvasId = id;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('undangin:webgl-slot-change'));
    }
    return true;
  }
  return false;
}

export function releaseWebGLCanvasSlot(id: string): void {
  if (activeWebGLCanvasId === id) {
    activeWebGLCanvasId = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('undangin:webgl-slot-change'));
    }
  }
}

export function getActiveWebGLCanvasSlot(): string | null {
  return activeWebGLCanvasId;
}

export function getUserDisabled3D(): boolean {
  return storage.get<boolean>(USER_DISABLE_3D_KEY, false);
}

export function setUserDisabled3D(disabled: boolean): void {
  storage.set<boolean>(USER_DISABLE_3D_KEY, disabled);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('undangin:3d-pref-change', { detail: disabled }));
  }
}

// Cache hasil deteksi WebGL agar tidak membuat konteks berulang kali
let cachedWebGLSupport: boolean | null = null;

function checkWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
    if (gl && 'getExtension' in gl) {
      (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

/**
 * Mengevaluasi kelayakan CSS 3D dan WebGL berdasarkan aturan spesifikasi:
 * - css3d = false bila prefers-reduced-motion aktif atau pengguna mematikan 3D lewat tombol.
 * - webgl = false bila Save-Data aktif, deviceMemory <= 2, hardwareConcurrency <= 2,
 *   WebGL tidak tersedia, atau user-agent adalah in-app browser (WhatsApp, Instagram, FBAV, Line).
 */
export function evaluateCapability3D(): Capability3DReport {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      css3d: false,
      webgl: false,
      allowed: false,
      reason: 'SSR / Non-browser',
      supportsWebGL: false,
      isLowMemoryOrCpu: false,
      isSaveData: false,
      isInAppBrowser: false,
      detectedUserAgentLabel: 'SSR',
      prefersReducedMotion: false,
      userDisabled3D: false,
      devOverrideMode: devSimState.mode,
      devSimulatedReducedMotion: devSimState.simulatedReducedMotion,
      devSimulatedInAppBrowser: devSimState.simulatedInAppBrowser,
    };
  }

  const osReducedMotion =
    !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefersReducedMotion = osReducedMotion || devSimState.simulatedReducedMotion;

  const navWithExtras = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  const isSaveData = Boolean(navWithExtras.connection?.saveData);
  const deviceMemory = navWithExtras.deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const isLowMemoryOrCpu = deviceMemory <= 2 || cores <= 2;

  const realUa = navigator.userAgent || '';
  const simulatedUaMap: Record<SimulatedInAppBrowser, string> = {
    none: '',
    whatsapp: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) Mobile/15E148 WhatsApp/2.24.18',
    instagram: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Instagram 312.0.0.0.42 Android',
    line: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) Mobile Line/14.2.0',
  };
  const effectiveUa =
    devSimState.simulatedInAppBrowser !== 'none'
      ? simulatedUaMap[devSimState.simulatedInAppBrowser]
      : realUa;

  const isInAppBrowser = /WhatsApp|Instagram|FBAV|FBAN|Line\//i.test(effectiveUa);
  const detectedUserAgentLabel =
    devSimState.simulatedInAppBrowser !== 'none'
      ? `Simulasi ${devSimState.simulatedInAppBrowser.toUpperCase()} In-App`
      : isInAppBrowser
      ? 'In-App Browser Terdeteksi'
      : 'Browser Standar';

  const supportsWebGL = checkWebGLSupport();
  const userDisabled3D = getUserDisabled3D();

  let css3d = !prefersReducedMotion && !userDisabled3D;
  let webgl =
    css3d &&
    !isSaveData &&
    !isLowMemoryOrCpu &&
    !isInAppBrowser &&
    supportsWebGL;

  // Terapkan override simulasi bila sedang diuji
  if (devSimState.mode === 'force-all') {
    css3d = !devSimState.simulatedReducedMotion;
    webgl = !devSimState.simulatedReducedMotion && !isInAppBrowser && supportsWebGL;
  } else if (devSimState.mode === 'css3d-only') {
    css3d = !devSimState.simulatedReducedMotion;
    webgl = false;
  } else if (devSimState.mode === 'off') {
    css3d = false;
    webgl = false;
  }

  let reason: string | undefined;
  if (prefersReducedMotion) reason = 'Mode kurangi gerakan (prefers-reduced-motion) aktif';
  else if (devSimState.mode === 'off') reason = 'Simulasi 3D dimatikan';
  else if (userDisabled3D) reason = 'Efek 3D dimatikan oleh pengguna';
  else if (isInAppBrowser)
    reason = `Browser dalam aplikasi (${detectedUserAgentLabel}) — WebGL dimatikan otomatis, CSS 3D/Poster aktif`;
  else if (devSimState.mode === 'css3d-only')
    reason = 'Mode simulasi: Hanya CSS 3D (WebGL dimatikan)';
  else if (isSaveData) reason = 'Mode penghemat data (Save-Data) aktif';
  else if (isLowMemoryOrCpu) reason = 'Perangkat hemat daya (RAM <= 2GB atau CPU <= 2 core)';
  else if (!supportsWebGL) reason = 'WebGL tidak tersedia di perangkat ini';

  return {
    css3d,
    webgl,
    allowed: css3d,
    reason,
    supportsWebGL,
    isLowMemoryOrCpu,
    isSaveData,
    isInAppBrowser,
    detectedUserAgentLabel,
    prefersReducedMotion,
    userDisabled3D,
    devOverrideMode: devSimState.mode,
    devSimulatedReducedMotion: devSimState.simulatedReducedMotion,
    devSimulatedInAppBrowser: devSimState.simulatedInAppBrowser,
  };
}
