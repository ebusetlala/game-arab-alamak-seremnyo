import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface FirebaseErrorBoundaryProps {
  children: React.ReactNode;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  friendlyMessage: string;
}

export class FirebaseErrorBoundary extends React.Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  constructor(props: FirebaseErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      friendlyMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): FirebaseErrorBoundaryState {
    let friendlyMessage =
      'Terjadi gangguan saat menyinkronkan data peringkat dengan server.';

    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.includes('Quota exceeded')) {
          friendlyMessage =
            'Batas kuota baca/tulis harian database sementara tercapai. Kuota akan diperbarui kembali keesokan harinya.';
        } else if (
          parsed.error.includes('Missing or insufficient permissions')
        ) {
          friendlyMessage =
            'Akses ditolak oleh aturan keamanan database. Pastikan Anda masuk dengan akun Google terverifikasi.';
        } else if (parsed.error.includes('offline')) {
          friendlyMessage =
            'Koneksi ke server peringkat sedang offline. Periksa koneksi internet Anda lalu muat ulang.';
        }
      }
    } catch {
      // Gunakan pesan default jika error bukan JSON FirestoreErrorInfo
    }

    return {
      hasError: true,
      friendlyMessage,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary menangkap kesalahan:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#070B1E] px-4 text-[#F4EFE6]">
          <div className="w-full max-w-md rounded-2xl border border-rose-400/30 bg-[#101736] p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/15 text-rose-300">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-amber-100">
              Gangguan Koneksi Papan Skor
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {this.state.friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-[#070B1E] shadow-lg transition hover:brightness-105"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
