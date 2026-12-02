import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { CoverProps } from '../../engine/covers/registry';
import { ClassicCover } from '../../engine/covers/ClassicCover';
import { isStaleChunkError, reloadForStaleChunk } from '../../lib/staleChunk';

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Terjadi kesalahan tidak terduga.',
    };
  }

  componentDidCatch(error: unknown) {
    // Tab lama setelah deploy: chunk lama sudah dihapus → muat ulang ke versi terbaru.
    if (isStaleChunkError(error)) reloadForStaleChunk();
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-[#FAF7F2] text-stone-900 flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white border border-stone-200/80 rounded-3xl p-8 text-center shadow-sm space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-medium text-stone-900">
                Maaf, terjadi kendala tampilan
              </h1>
              <p className="text-sm text-stone-600 leading-relaxed">
                Halaman mengalami gangguan teknis saat memuat komponen. Data undangan Anda di
                perangkat tetap aman.
              </p>
              {this.state.errorMessage && (
                <p className="text-xs font-mono text-stone-600 bg-stone-100 rounded-xl p-2.5 truncate">
                  {this.state.errorMessage}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-800 text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-amber-900 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Coba Muat Ulang
              </button>
              <a
                href="/"
                onClick={this.handleReset}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-stone-300 text-stone-800 text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-stone-100 transition-colors"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                Ke Beranda
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface Cover3DErrorBoundaryProps {
  fallbackProps: CoverProps;
  children: React.ReactNode;
}

interface Cover3DErrorBoundaryState {
  hasError: boolean;
}

/**
 * Error Boundary khusus sampul 3D:
 * Apabila komponen sampul 3D (WebGL / Three.js / sensor) gagal dimuat atau melempar runtime error,
 * otomatis jatuh dengan mulus ke varian sampul 2D "classic" tanpa merusak halaman undangan.
 */
export class Cover3DErrorBoundary extends React.Component<
  Cover3DErrorBoundaryProps,
  Cover3DErrorBoundaryState
> {
  constructor(props: Cover3DErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): Cover3DErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <ClassicCover {...this.props.fallbackProps} />;
    }

    return this.props.children;
  }
}
