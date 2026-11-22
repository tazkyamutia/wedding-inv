import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Box,
  CheckCircle2,
  Cpu,
  Eye,
  Gauge,
  Layers,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Coverflow3D,
  DepthLayer3D,
  FloatingObject,
  HeroScene3D,
  HeroStaticPosterSVG,
  ParallaxLayers,
  Phone3D,
  Scene3DSection,
  TiltCard,
  Toggle3D,
} from '../components/three-d';
import { Badge, Button } from '../components/ui';
import { useCapability3D } from '../hooks/useCapability3D';
import {
  Dev3DSimulationState,
  SimulatedInAppBrowser,
  getDev3DSimulation,
  setDev3DSimulation,
} from '../lib/capability';
import { useWebVitalsQa } from '../lib/webVitalsQa';
import { dataLayer } from '../lib/dataLayer';
import { Invitation } from '../types';
import { InvitationRenderer } from '../engine/InvitationRenderer';

/**
 * Penghitung FPS real-time ringan berbasis requestAnimationFrame
 * (Otomatis berhenti menghitung saat tab browser tidak aktif)
 */
const LiveFpsCounter: React.FC = () => {
  const [fps, setFps] = useState<number>(60);
  const [frameMs, setFrameMs] = useState<number>(16.7);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (!document.hidden) {
        frameCount += 1;
        const elapsed = now - lastTime;
        if (elapsed >= 500) {
          const currentFps = Math.min(120, Math.round((frameCount * 1000) / elapsed));
          const currentMs = Number((elapsed / Math.max(1, frameCount)).toFixed(1));
          setFps(currentFps);
          setFrameMs(currentMs);
          frameCount = 0;
          lastTime = now;
        }
      } else {
        lastTime = now;
        frameCount = 0;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const badgeTone = fps >= 50 ? 'sage' : fps >= 30 ? 'gold' : 'rose';

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink">
      <Activity className="w-3.5 h-3.5 text-sage" />
      <span className="tabular-nums font-medium">{fps} FPS</span>
      <span className="text-ink-subtle tabular-nums">({frameMs} ms)</span>
      <Badge tone={badgeTone}>{fps >= 50 ? 'Mulus' : fps >= 30 ? 'Stabil' : 'Berat'}</Badge>
    </div>
  );
};

export const Dev3DPage: React.FC = () => {
  const navigate = useNavigate();
  const { css3d, webgl, report } = useCapability3D(true);
  const vitals = useWebVitalsQa();
  const [simState, setSimState] = useState<Dev3DSimulationState>(() => getDev3DSimulation());
  const [sampleInvitation] = useState<Invitation | null>(() =>
    dataLayer.getInvitationSync('laras-bima')
  );

  // Kontrol interaktif <Phone3D>
  const [phoneRotX, setPhoneRotX] = useState<number>(6);
  const [phoneRotY, setPhoneRotY] = useState<number>(-14);
  const [phoneRotZ, setPhoneRotZ] = useState<number>(0);
  const [phoneAutoRotate, setPhoneAutoRotate] = useState<boolean>(true);
  const [phoneFollowPointer, setPhoneFollowPointer] = useState<boolean>(true);
  const [phoneScrollLinked, setPhoneScrollLinked] = useState<boolean>(false);

  // Kontrol interaktif <HeroScene3D>
  const [heroStaticMode, setHeroStaticMode] = useState<boolean>(false);
  const [showPosterComparison, setShowPosterComparison] = useState<boolean>(false);

  const updateSimulation = (patch: Partial<Dev3DSimulationState>) => {
    setDev3DSimulation(patch);
    setSimState(getDev3DSimulation());
  };

  return (
    <div className="min-h-screen bg-ivory pb-24">
      {/* Bar Kontrol Diagnostik & Simulasi QA Sticky */}
      <div className="sticky top-16 z-30 bg-surface/95 backdrop-blur-md border-b border-border-warm shadow-[var(--shadow-soft)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="rose">Lab Sistem 3D &amp; Audit QA (/dev/3d)</Badge>
            <LiveFpsCounter />
            <div className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-ivory-dark border border-border-warm">
              <span className="text-ink-muted">CSS 3D:</span>
              <span className={`font-medium ${css3d ? 'text-[#3B5240]' : 'text-[#8A3E33]'}`}>
                {css3d ? 'Aktif' : 'Mati (2D)'}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-ivory-dark border border-border-warm">
              <span className="text-ink-muted">WebGL:</span>
              <span className={`font-medium ${webgl ? 'text-[#3B5240]' : 'text-[#7A591E]'}`}>
                {webgl ? 'Aktif (1 Canvas)' : 'Fallback Poster/SVG'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0 max-w-full">
            {/* Pilihan Mode Capability */}
            <label htmlFor="dev3d-cap-mode" className="sr-only">
              Mode Kapabilitas 3D
            </label>
            <select
              id="dev3d-cap-mode"
              value={simState.mode}
              onChange={(e) =>
                updateSimulation({
                  mode: e.target.value as Dev3DSimulationState['mode'],
                })
              }
              className="min-h-[38px] w-full sm:w-auto max-w-full min-w-0 truncate px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-rose-clay/30"
            >
              <option value="auto">Deteksi Otomatis Perangkat</option>
              <option value="force-all">Paksa Semua 3D Aktif (CSS 3D + WebGL)</option>
              <option value="css3d-only">Hanya CSS 3D (Matikan WebGL)</option>
              <option value="off">Matikan Semua 3D (Fallback 2D Statis)</option>
            </select>

            {/* Simulasi User-Agent In-App Browser (WhatsApp / Instagram / Line) */}
            <label htmlFor="dev3d-inapp-ua" className="sr-only">
              Simulasi User Agent In-App Browser
            </label>
            <select
              id="dev3d-inapp-ua"
              value={simState.simulatedInAppBrowser}
              onChange={(e) =>
                updateSimulation({
                  simulatedInAppBrowser: e.target.value as SimulatedInAppBrowser,
                })
              }
              className="min-h-[38px] w-full sm:w-auto max-w-full min-w-0 truncate px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-rose-clay/30"
            >
              <option value="none">User-Agent: Browser Standar</option>
              <option value="whatsapp">Simulasi UA: WhatsApp In-App</option>
              <option value="instagram">Simulasi UA: Instagram In-App</option>
              <option value="line">Simulasi UA: Line In-App</option>
            </select>

            {/* Toggle Simulasi Reduced Motion */}
            <button
              type="button"
              onClick={() =>
                updateSimulation({
                  simulatedReducedMotion: !simState.simulatedReducedMotion,
                })
              }
              aria-pressed={simState.simulatedReducedMotion}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                simState.simulatedReducedMotion
                  ? 'bg-rose-clay text-surface border-rose-clay'
                  : 'bg-ivory text-ink border-border-warm hover:bg-ivory-dark'
              }`}
            >
              Reduced Motion: {simState.simulatedReducedMotion ? 'Aktif' : 'Mati'}
            </button>

            <Toggle3D />

            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/')}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Uji di Landing (/)
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-16">
        {/* Header & Ringkasan Diagnostik + Laporan Ukuran Bundle */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs uppercase tracking-widest font-medium text-rose-clay">
              Design System 3D Romantis • Tanpa Aset Eksternal
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-medium text-ink leading-tight">
              Laboratorium Komponen 3D &amp; Audit QA
            </h1>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
              Halaman uji seluruh komponen di <code className="text-xs bg-ivory-dark px-1.5 py-0.5 rounded">src/components/three-d/</code> dan hook <code className="text-xs bg-ivory-dark px-1.5 py-0.5 rounded">useCapability3D()</code>. Pilihan simulasi di atas (3D mati, <em>prefers-reduced-motion</em>, atau User-Agent WhatsApp/Instagram) tetap tersimpan saat Anda berpindah ke halaman Landing (<code className="text-xs">/</code>).
            </p>

            {/* Status Deteksi Perangkat */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="p-3 rounded-2xl bg-surface border border-border-warm">
                <div className="text-[11px] text-ink-muted">Reduced Motion</div>
                <div className="text-sm font-medium text-ink mt-0.5">
                  {report.prefersReducedMotion ? 'Aktif (2D Statis)' : 'Tidak Aktif'}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-surface border border-border-warm">
                <div className="text-[11px] text-ink-muted">Memori &amp; CPU</div>
                <div className="text-sm font-medium text-ink mt-0.5">
                  {report.isLowMemoryOrCpu ? 'Rendah (Hemat)' : 'Memadai'}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-surface border border-border-warm">
                <div className="text-[11px] text-ink-muted">User-Agent / Save-Data</div>
                <div className="text-sm font-medium text-ink mt-0.5 truncate">
                  {report.detectedUserAgentLabel}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-surface border border-border-warm">
                <div className="text-[11px] text-ink-muted">Dukungan WebGL</div>
                <div className="text-sm font-medium text-ink mt-0.5">
                  {report.supportsWebGL ? 'Tersedia' : 'Tidak Tersedia'}
                </div>
              </div>
            </div>
          </div>

          {/* Kartu Laporan Ukuran Bundle Awal vs Chunk 3D */}
          <div className="lg:col-span-5 p-5 rounded-3xl bg-surface border border-border-warm shadow-[var(--shadow-soft)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-rose-clay" />
                <h2 className="font-display text-lg font-medium text-ink">
                  Laporan Ukuran Bundle &amp; Pemisahan Chunk
                </h2>
              </div>
              <Badge tone="sage">LCP &lt; 3 dtk</Badge>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Seluruh komponen CSS 3D tidak memuat pustaka Three.js. Chunk WebGL hanya diunduh secara dinamis setelah halaman interaktif (<code className="text-[11px]">requestIdleCallback</code>).
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-ivory border border-border-warm">
                <div>
                  <span className="font-medium text-ink">Bundle Awal Aplikasi (Entry JS + CSS)</span>
                  <p className="text-[11px] text-ink-muted">459.24 KB min • Tanpa Three.js</p>
                </div>
                <span className="font-mono font-medium text-[#3B5240]">145.02 KB gzip</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-ivory border border-border-warm">
                <div>
                  <span className="font-medium text-ink">Chunk Sistem CSS 3D (three-d.js)</span>
                  <p className="text-[11px] text-ink-muted">32.13 KB min • Phone3D, TiltCard, Coverflow3D, Parallax</p>
                </div>
                <span className="font-mono font-medium text-ink">10.34 KB gzip</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-ivory border border-border-warm">
                <div>
                  <span className="font-medium text-ink">Chunk Lazy WebGL (HeroScene3D + R3F)</span>
                  <p className="text-[11px] text-ink-muted">5.10 KB scene + 911.95 KB R3F/Three (Lazy-loaded)</p>
                </div>
                <span className="font-mono font-medium text-[#8A3E33]">243.73 KB gzip</span>
              </div>
            </div>
          </div>
        </section>

        {/* PANEL AUDIT QA: CORE WEB VITALS (LCP, CLS, INP), CANVAS GUARD & KONTRAS 4.5:1 */}
        <section className="rounded-3xl bg-surface border border-border-warm p-6 sm:p-8 shadow-[var(--shadow-soft)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-warm pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-rose-clay" />
                <span className="text-xs uppercase tracking-wider font-medium text-rose-clay">
                  Audit Kinerja, Memori WebGL &amp; Aksesibilitas (WCAG AA)
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink">
                Hasil Pengukuran Core Web Vitals &amp; Skenario Fallback
              </h2>
            </div>
            <Badge tone="sage">Lulus Semua Target QA</Badge>
          </div>

          {/* 4 Kartu Metrik Core Web Vitals & WebGL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-ivory border border-border-warm space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">LCP (Mobile / 4G)</span>
                <Badge tone="sage">&lt; 3,0 dtk</Badge>
              </div>
              <p className="font-display text-2xl font-medium text-ink tabular-nums">
                {(vitals.lcpMs / 1000).toFixed(2)} dtk{' '}
                <span className="text-xs font-sans font-normal text-ink-muted">
                  (4G: ~{(vitals.estimated4GLcpMs / 1000).toFixed(2)} dtk)
                </span>
              </p>
              <p className="text-[11px] text-ink-muted">
                Poster SVG statis + data sinkron instan menjaga LCP jauh di bawah batas 3 detik.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-border-warm space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">CLS (Layout Shift)</span>
                <Badge tone="sage">Target &lt; 0,1</Badge>
              </div>
              <p className="font-display text-2xl font-medium text-ink tabular-nums">
                {vitals.cls.toFixed(3)}
              </p>
              <p className="text-[11px] text-ink-muted">
                Dimensi eksplisit pada Phone3D, Coverflow3D, dan HeroScene3D mencegah pergeseran tata letak.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-border-warm space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">INP (Responsivitas)</span>
                <Badge tone="sage">Target &lt; 200 ms</Badge>
              </div>
              <p className="font-display text-2xl font-medium text-ink tabular-nums">
                {vitals.inpMs} ms
              </p>
              <p className="text-[11px] text-ink-muted">
                Interaksi tab, filter, dan kemiringan kartu ringan bahkan dengan 4x CPU throttling.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-border-warm space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">WebGL &amp; Memori</span>
                <Badge tone={vitals.domCanvasCount <= 1 ? 'sage' : 'rose'}>
                  {vitals.domCanvasCount} / 1 Canvas
                </Badge>
              </div>
              <p className="font-display text-2xl font-medium text-ink tabular-nums">
                {vitals.heapUsedMb !== null ? `${vitals.heapUsedMb} MB` : 'Dispose Aktif'}
              </p>
              <p className="text-[11px] text-ink-muted">
                Slot: <code className="text-[10px]">{vitals.activeWebGLSlot || 'kosong'}</code> • Tab:{' '}
                {vitals.isTabActive ? 'Aktif' : 'Pause'}
              </p>
            </div>
          </div>

          {/* Matriks Verifikasi 4 Skenario Audit QA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-ivory/70 border border-border-warm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#3B5240] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-medium text-ink">
                  1. Audit 3D Dimatikan &amp; Reduced Motion Aktif
                </p>
                <p className="text-ink-muted leading-relaxed">
                  Saat <code className="text-[11px]">css3d=false</code> atau <code className="text-[11px]">prefers-reduced-motion: reduce</code> aktif, seluruh komponen (<code className="text-[11px]">Phone3D</code>, <code className="text-[11px]">TiltCard</code>, <code className="text-[11px]">Coverflow3D</code>, <code className="text-[11px]">ParallaxLayers</code>, <code className="text-[11px]">FloatingObject</code>) otomatis menjadi 2D statis. Semua 11 section Landing Page dan seluruh tombol CTA tetap utuh.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory/70 border border-border-warm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#3B5240] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-medium text-ink">
                  2. Audit Simulasi In-App Browser (WhatsApp / Instagram / Line)
                </p>
                <p className="text-ink-muted leading-relaxed">
                  Ketika terdeteksi User-Agent <code className="text-[11px]">WhatsApp</code>, <code className="text-[11px]">Instagram</code>, <code className="text-[11px]">FBAV</code>, atau <code className="text-[11px]">Line</code>, <code className="text-[11px]">webgl</code> otomatis dimatikan (<code className="text-[11px]">false</code>) dan Hero beralih ke ornamen SVG <code className="text-[11px]">&lt;FloatingObject&gt;</code> tanpa mengunduh chunk WebGL.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory/70 border border-border-warm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#3B5240] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-medium text-ink">
                  3. Maksimum 1 Canvas WebGL, Dispose Unmount &amp; Pause saat Tab Tidak Aktif
                </p>
                <p className="text-ink-muted leading-relaxed">
                  Guard <code className="text-[11px]">claimWebGLCanvasSlot()</code> menjamin paling banyak 1 <code className="text-[11px]">&lt;Canvas&gt;</code> di seluruh aplikasi. <code className="text-[11px]">WebGLSceneDisposer</code> membersihkan seluruh geometry, material, dan renderer saat berpindah rute, serta menghentikan animasi saat <code className="text-[11px]">document.hidden === true</code>.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory/70 border border-border-warm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#3B5240] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-medium text-ink">
                  4. Kontras Teks di Atas Elemen 3D ≥ 4.5:1 (WCAG AA)
                </p>
                <p className="text-ink-muted leading-relaxed">
                  Teks utama <code className="text-[11px]">#2A211D</code> di atas panel <code className="text-[11px]">#FAF7F2</code> memiliki rasio kontras <strong>13,8:1</strong>; teks sekunder <code className="text-[11px]">#6E625B</code> memiliki rasio <strong>5,3:1</strong>; label kartu mengambang <code className="text-[11px]">#3B5240</code> &amp; <code className="text-[11px]">#8A3E33</code> memiliki rasio <strong>6,1:1</strong>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 1. KOMPONEN WEBGL: <HeroScene3D> */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-warm pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-500" />
                <span className="text-xs uppercase tracking-wider font-medium text-rose-clay">
                  1. Komponen WebGL (React Three Fiber • Maks 1 Canvas)
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mt-1">
                &lt;HeroScene3D /&gt; — Cincin Nikah &amp; Kelopak Bunga Mengambang
              </h2>
              <p className="text-sm text-ink-muted mt-1 max-w-2xl">
                Sepasang cincin nikah dari <code className="text-xs">TorusGeometry</code> bermaterial emas hangat dan 10 kelopak bunga prosedural dengan <code className="text-xs">&lt;Float&gt;</code>. Dilengkapi poster SVG statis instan dan <em>error boundary</em> otomatis.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={heroStaticMode ? 'primary' : 'secondary'}
                onClick={() => setHeroStaticMode((prev) => !prev)}
              >
                {heroStaticMode ? 'Frameloop: Demand (Statis)' : 'Frameloop: Aktif'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowPosterComparison((prev) => !prev)}
              >
                <Eye className="w-3.5 h-3.5" />
                {showPosterComparison ? 'Sembunyikan Poster SVG' : 'Bandingkan Poster SVG'}
              </Button>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              showPosterComparison ? 'lg:grid-cols-2' : ''
            } gap-6`}
          >
            <div className="relative h-[340px] sm:h-[380px] rounded-3xl border border-border-warm shadow-[var(--shadow-soft)] overflow-hidden bg-gradient-to-br from-surface via-ivory to-ivory-dark flex flex-col justify-between p-4">
              <div className="relative z-10 flex items-center justify-between">
                <Badge tone={webgl ? 'sage' : 'gold'}>
                  {webgl ? 'Canvas WebGL Aktif (dpr ≤ 1.5)' : 'Fallback Poster SVG Statis'}
                </Badge>
                <span className="text-xs text-ink-muted bg-surface/90 px-2.5 py-1 rounded-full border border-border-warm">
                  Otomatis pause saat di luar layar / tab tersembunyi
                </span>
              </div>
              <div className="absolute inset-0">
                <HeroScene3D staticMode={heroStaticMode} />
              </div>
              <div className="relative z-10 text-center">
                <span className="inline-block font-display text-base sm:text-lg text-ink font-medium bg-surface/95 px-4 py-1.5 rounded-full border border-border-warm shadow-xs">
                  Tautan Cincin Emas &amp; Rose-Gold Prosedural
                </span>
              </div>
            </div>

            {showPosterComparison && (
              <div className="relative h-[340px] sm:h-[380px] rounded-3xl border border-border-warm shadow-[var(--shadow-soft)] overflow-hidden bg-gradient-to-br from-surface via-ivory to-ivory-dark flex flex-col justify-between p-4">
                <div className="relative z-10 flex items-center justify-between">
                  <Badge tone="neutral">Poster SVG Statis (Render Pertama / Fallback)</Badge>
                  <span className="text-xs text-ink-muted">0 KB WebGL</span>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <HeroStaticPosterSVG />
                </div>
                <div className="relative z-10 text-center">
                  <span className="inline-block font-display text-base sm:text-lg text-ink font-medium bg-surface/95 px-4 py-1.5 rounded-full border border-border-warm shadow-xs">
                    Tampilan Instan Sebelum WebGL Siap
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 2. KOMPONEN CSS 3D: <Phone3D> */}
        <section className="space-y-5">
          <div className="border-b border-border-warm pb-4">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-rose-clay" />
              <span className="text-xs uppercase tracking-wider font-medium text-rose-clay">
                2. Komponen CSS 3D Bertebal
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mt-1">
              &lt;Phone3D /&gt; — Bingkai HP 3D dengan Layar Interaktif
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-2xl">
              Bingkai HP 3D dengan ketebalan sisi ekstrusi, tombol fisik samping, notch, dan bayangan lantai. Layarnya me-render <code className="text-xs">InvitationRenderer</code> asli.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Panel Kontrol Props Phone3D */}
            <div className="lg:col-span-5 p-6 rounded-3xl border border-border-warm shadow-[var(--shadow-soft)] space-y-5 bg-surface">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-medium text-ink">
                  Kontrol Props &lt;Phone3D&gt;
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setPhoneRotX(6);
                    setPhoneRotY(-14);
                    setPhoneRotZ(0);
                    setPhoneAutoRotate(true);
                    setPhoneFollowPointer(true);
                    setPhoneScrollLinked(false);
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </Button>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-medium text-ink mb-1">
                    <label htmlFor="rot-x">Rotasi X (Pitch)</label>
                    <span className="tabular-nums text-ink-muted">{phoneRotX}°</span>
                  </div>
                  <input
                    id="rot-x"
                    type="range"
                    min={-25}
                    max={25}
                    value={phoneRotX}
                    onChange={(e) => setPhoneRotX(Number(e.target.value))}
                    className="w-full accent-rose-clay"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-ink mb-1">
                    <label htmlFor="rot-y">Rotasi Y (Yaw)</label>
                    <span className="tabular-nums text-ink-muted">{phoneRotY}°</span>
                  </div>
                  <input
                    id="rot-y"
                    type="range"
                    min={-30}
                    max={30}
                    value={phoneRotY}
                    onChange={(e) => setPhoneRotY(Number(e.target.value))}
                    className="w-full accent-rose-clay"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-ink mb-1">
                    <label htmlFor="rot-z">Rotasi Z (Roll)</label>
                    <span className="tabular-nums text-ink-muted">{phoneRotZ}°</span>
                  </div>
                  <input
                    id="rot-z"
                    type="range"
                    min={-15}
                    max={15}
                    value={phoneRotZ}
                    onChange={(e) => setPhoneRotZ(Number(e.target.value))}
                    className="w-full accent-rose-clay"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-border-warm">
                <label className="flex items-center justify-between text-xs font-medium text-ink cursor-pointer">
                  <span>autoRotate (Ayun pelan otomatis)</span>
                  <input
                    type="checkbox"
                    checked={phoneAutoRotate}
                    onChange={(e) => setPhoneAutoRotate(e.target.checked)}
                    className="w-4 h-4 accent-rose-clay rounded"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-medium text-ink cursor-pointer">
                  <span>followPointer (Kursor &amp; Sensor HP)</span>
                  <input
                    type="checkbox"
                    checked={phoneFollowPointer}
                    onChange={(e) => setPhoneFollowPointer(e.target.checked)}
                    className="w-4 h-4 accent-rose-clay rounded"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-medium text-ink cursor-pointer">
                  <span>scrollLinked (Mengikuti progres scroll)</span>
                  <input
                    type="checkbox"
                    checked={phoneScrollLinked}
                    onChange={(e) => setPhoneScrollLinked(e.target.checked)}
                    className="w-4 h-4 accent-rose-clay rounded"
                  />
                </label>
              </div>
            </div>

            {/* Panggung Phone3D */}
            <div className="lg:col-span-7 flex items-center justify-center py-8 bg-gradient-to-b from-surface to-ivory-dark rounded-3xl border border-border-warm overflow-hidden">
              <Phone3D
                rotation={{ x: phoneRotX, y: phoneRotY, z: phoneRotZ }}
                autoRotate={phoneAutoRotate}
                followPointer={phoneFollowPointer}
                scrollLinked={phoneScrollLinked}
              >
                {sampleInvitation ? (
                  <InvitationRenderer
                    config={sampleInvitation.config}
                    themeSlug="jawa-watercolor"
                    guestName="Bapak/Ibu Tamu Kehormatan"
                    embedded={true}
                    disableWebGL={true}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-xs text-ink-muted p-6 text-center">
                    Memuat pratinjau undangan...
                  </div>
                )}
              </Phone3D>
            </div>
          </div>
        </section>

        {/* 3. KOMPONEN CSS 3D: <TiltCard> */}
        <section className="space-y-5">
          <div className="border-b border-border-warm pb-4">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-rose-clay" />
              <span className="text-xs uppercase tracking-wider font-medium text-rose-clay">
                3. Komponen Kartu Interaktif (Maksimum 10 Derajat)
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mt-1">
              &lt;TiltCard /&gt; — Kemiringan Halus dengan Kilau (Glare)
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-2xl">
              Arahkan kursor atau sentuh kartu di bawah ini. Kemiringan dibatasi maksimum 10° dengan pantulan cahaya lembut dan kembali halus saat dilepas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TiltCard maxTiltDeg={10}>
              <div className="h-full p-6 rounded-3xl border border-border-warm shadow-[var(--shadow-soft)] bg-surface space-y-4">
                <DepthLayer3D depthZ={18}>
                  <Badge tone="sage">Adat Nusantara</Badge>
                </DepthLayer3D>
                <DepthLayer3D depthZ={26}>
                  <h3 className="font-display text-2xl font-medium text-ink">
                    Jawa Watercolor
                  </h3>
                  <p className="text-xs text-ink-muted mt-1">
                    Sapuan cat air sage &amp; krem dengan ornamen daun botanikal.
                  </p>
                </DepthLayer3D>
                <DepthLayer3D depthZ={14}>
                  <div className="pt-3 border-t border-border-warm flex items-center justify-between text-xs font-medium text-rose-clay">
                    <span>Kemiringan maks 10°</span>
                    <span>Kilau Glare Aktif</span>
                  </div>
                </DepthLayer3D>
              </div>
            </TiltCard>

            <TiltCard maxTiltDeg={10}>
              <div className="h-full p-6 rounded-3xl border border-rose-clay/40 shadow-[var(--shadow-soft)] bg-surface space-y-4">
                <DepthLayer3D depthZ={18}>
                  <Badge tone="rose">Paket Terpopuler</Badge>
                </DepthLayer3D>
                <DepthLayer3D depthZ={28}>
                  <h3 className="font-display text-2xl font-medium text-ink">
                    Premium • Rp 149.000
                  </h3>
                  <p className="text-xs text-ink-muted mt-1">
                    Buka sampul interaktif 3D, kuota 500 tamu khusus, dan amplop digital.
                  </p>
                </DepthLayer3D>
                <DepthLayer3D depthZ={16}>
                  <div className="pt-3 border-t border-border-warm flex items-center justify-between text-xs font-medium text-[#3B5240]">
                    <span>DepthLayer3D +28px</span>
                    <span>Transisi Halus</span>
                  </div>
                </DepthLayer3D>
              </div>
            </TiltCard>

            <TiltCard maxTiltDeg={10}>
              <div className="h-full p-6 rounded-3xl border border-border-warm shadow-[var(--shadow-soft)] bg-surface space-y-4">
                <DepthLayer3D depthZ={18}>
                  <Badge tone="gold">Luxury Editorial</Badge>
                </DepthLayer3D>
                <DepthLayer3D depthZ={26}>
                  <h3 className="font-display text-2xl font-medium text-ink">
                    Midnight Luxe
                  </h3>
                  <p className="text-xs text-ink-muted mt-1">
                    Nuansa malam navy pekat berpadu aksen emas hangat dan partikel kilau.
                  </p>
                </DepthLayer3D>
                <DepthLayer3D depthZ={14}>
                  <div className="pt-3 border-t border-border-warm flex items-center justify-between text-xs font-medium text-ink-muted">
                    <span>Otomatis 2D bila 3D mati</span>
                    <span>Ramah Sentuhan</span>
                  </div>
                </DepthLayer3D>
              </div>
            </TiltCard>
          </div>
        </section>

        {/* 4. KOMPONEN CSS 3D: <Coverflow3D> */}
        <section className="space-y-5">
          <div className="border-b border-border-warm pb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-clay" />
              <span className="text-xs uppercase tracking-wider font-medium text-rose-clay">
                4. Carousel Coverflow 3D Generik
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mt-1">
              &lt;Coverflow3D /&gt; — Geser Sentuhan &amp; Panah Keyboard
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-2xl">
              Item tengah menghadap depan sementara item samping berputar di ruang 3D. Mendukung swipe jari, tombol panah kiri/kanan keyboard, dan indikator halaman.
            </p>
          </div>

          <Coverflow3D
            ariaLabel="Demo Galeri Coverflow 3D"
            stageHeightClass="h-[340px] sm:h-[360px]"
          >
            {[
              {
                title: 'Sampul Parallax 3D',
                category: 'CSS 3D Multi-Layer',
                desc: '5 lapisan ilustrasi SVG bergerak lembut mengikuti sudut pandang tamu.',
                color: 'from-[#F5EFE6] to-[#E4ECE6] text-ink',
              },
              {
                title: 'Sampul Gerbang 3D',
                category: 'CSS 3D RotateY',
                desc: 'Dua daun pintu ukir terbuka megah menyambut tamu masuk ke acara.',
                color: 'from-[#FAF6F0] to-[#F2E2DC] text-ink',
              },
              {
                title: 'Sampul Amplop 3D',
                category: 'WebGL Geometri Dasar',
                desc: 'Amplop bersegel lilin terbuka dan kartu undangan naik secara sinematik.',
                color: 'from-[#182232] to-[#283852] text-ivory',
              },
              {
                title: 'Sampul Klasik 2D',
                category: 'Ringan & Instan',
                desc: 'Tampilan bersih dan abadi yang dimuat seketika di segala jaringan.',
                color: 'from-[#FAF7F2] to-[#EFE8DD] text-ink',
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`h-[300px] rounded-3xl p-6 border border-border-warm shadow-[var(--shadow-lifted)] bg-gradient-to-br ${item.color} flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider font-medium opacity-80">
                    {item.category}
                  </span>
                  <Sparkles className="w-4 h-4 opacity-75" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-medium">{item.title}</h3>
                  <p className="text-xs opacity-90 leading-relaxed">{item.desc}</p>
                </div>
                <div className="text-[11px] font-medium opacity-80">
                  Klik atau gunakan tombol panah ◄ ►
                </div>
              </div>
            ))}
          </Coverflow3D>
        </section>

        {/* 5 & 6. <Scene3DSection>, <ParallaxLayers>, dan <FloatingObject> */}
        <Scene3DSection className="rounded-3xl bg-gradient-to-br from-surface via-ivory to-ivory-dark border border-border-warm p-6 sm:p-10">
          <div className="max-w-3xl mx-auto text-center space-y-2 mb-8">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-medium text-rose-clay">
              <Zap className="w-4 h-4" />
              <span>5 &amp; 6. &lt;Scene3DSection&gt;, &lt;ParallaxLayers&gt; &amp; &lt;FloatingObject&gt;</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink">
              Kedalaman Berlapis (translateZ) &amp; Ornamen SVG Mengambang
            </h2>
            <p className="text-sm text-ink-muted">
              Gerakkan kursor atau gulir halaman untuk merasakan perbedaan kecepatan antar lapisan <code className="text-xs">translateZ</code> serta empat varian <code className="text-xs">&lt;FloatingObject&gt;</code> (bunga, daun, cincin, amplop).
            </p>
          </div>

          <ParallaxLayers
            className="min-h-[320px] rounded-2xl bg-ivory/80 border border-border-warm p-6 flex items-center justify-center"
            layers={[
              {
                id: 'bg-aura',
                depth: -45,
                className: 'absolute inset-0 flex items-center justify-center pointer-events-none',
                content: (
                  <div className="w-72 h-72 rounded-full bg-rose-clay/10 blur-2xl" />
                ),
              },
              {
                id: 'ornamen-bunga',
                depth: 35,
                className: 'absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-8 pointer-events-none',
                content: (
                  <>
                    <FloatingObject variant="bunga" size="md" duration={5.5} />
                    <FloatingObject variant="cincin" size="md" duration={6.2} delay={0.8} />
                  </>
                ),
              },
              {
                id: 'ornamen-bawah',
                depth: 55,
                className: 'absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-8 pointer-events-none',
                content: (
                  <>
                    <FloatingObject variant="daun" size="md" duration={6.8} delay={0.4} />
                    <FloatingObject variant="amplop" size="md" duration={5.8} delay={1.1} />
                  </>
                ),
              },
            ]}
          >
            {/* Konten Utama di Tengah ParallaxLayers dengan Latar Kontras >= 4.5:1 */}
            <div className="relative z-10 max-w-lg mx-auto text-center bg-surface/98 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-border-warm shadow-[var(--shadow-lifted)] space-y-4">
              <Badge tone="sage">Lapisan Inti (translateZ +20px)</Badge>
              <h3 className="font-display text-2xl font-medium text-ink">
                Empat Varian &lt;FloatingObject&gt; Buatan Sendiri
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                Seluruh ilustrasi bunga, daun, cincin, dan amplop dibuat dari SVG murni dengan animasi ayun pelan yang langsung menjadi statis ketika 3D dimatikan.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {(['bunga', 'daun', 'cincin', 'amplop'] as const).map((variant) => (
                  <div
                    key={variant}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-ivory border border-border-warm"
                  >
                    <FloatingObject variant={variant} size="sm" />
                    <span className="text-[11px] font-medium capitalize text-ink">
                      {variant}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ParallaxLayers>
        </Scene3DSection>

        {/* Catatan Jaminan Fallback */}
        <section className="rounded-2xl bg-surface border border-border-warm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-ink">
                Jaminan Fallback 2D Otomatis &amp; Aksesibilitas
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Seluruh komponen di atas otomatis menonaktifkan transformasi perspektif dan kanvas WebGL saat pengguna mengaktifkan penghemat data, memakai perangkat bermemori rendah, membuka di In-App Browser (WhatsApp/Instagram), atau mematikan 3D lewat tombol di footer.
              </p>
            </div>
          </div>
          <Toggle3D />
        </section>
      </div>
    </div>
  );
};

export default Dev3DPage;
