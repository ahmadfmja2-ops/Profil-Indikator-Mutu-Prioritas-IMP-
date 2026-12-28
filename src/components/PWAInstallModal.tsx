import React from 'react';
import { Download, Monitor, Share2, Smartphone, X, CheckCircle2 } from 'lucide-react';

interface PWAInstallModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  open,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
}) => {
  if (!open) return null;

  const handleInstallClick = async () => {
    const ok = await onInstall();
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#DDE3EA] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDE3EA] px-6 py-4">
          <h2 id="install-modal-title" className="text-lg font-bold text-[#112A46]">
            Instal Aplikasi Gratis (Offline)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#475569] transition-colors hover:bg-[#F4F6F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
            aria-label="Tutup jendela instalasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5 text-sm text-[#334155]">
          {isInstalled ? (
            <div className="flex items-start gap-3 rounded-md border border-[#BBF7D0] bg-[#E3F5E9] p-4 text-[#14532D]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Aplikasi sudah terinstal di perangkat ini.</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Anda dapat membukanya langsung dari layar utama atau daftar aplikasi tanpa koneksi internet.
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="leading-relaxed text-[#475569]">
                Aplikasi ini gratis 100%, tidak memerlukan login atau langganan, dan seluruh data tersimpan aman langsung di perangkat Anda sehingga dapat digunakan secara offline kapan saja.
              </p>

              {isInstallable && (
                <div className="rounded-md border border-[#DDE3EA] bg-[#F4F6F9] p-4">
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#112A46] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#193B61] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E] focus-visible:ring-offset-2"
                  >
                    <Download className="h-4 w-4" />
                    Pasang Sekarang ke Perangkat
                  </button>
                  <p className="mt-2 text-center text-xs text-[#64748B]">
                    Tersedia langsung untuk Android, Windows, macOS, dan ChromeOS.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div className="border-t border-[#DDE3EA] pt-4">
                  <div className="flex items-center gap-2 font-semibold text-[#112A46]">
                    <Smartphone className="h-4 w-4 text-[#0F6E6E]" />
                    <span>Android (Google Chrome / Edge)</span>
                  </div>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-[#475569]">
                    <li>Buka halaman aplikasi di tab baru browser Chrome (bukan di dalam preview).</li>
                    <li>Ketuk ikon menu titik tiga (⋮) di pojok kanan atas.</li>
                    <li>Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</li>
                  </ol>
                </div>

                <div className={`border-t border-[#DDE3EA] pt-4 ${isIOS ? 'rounded-md border border-[#0F6E6E]/40 bg-[#F0F9F9] p-3' : ''}`}>
                  <div className="flex items-center gap-2 font-semibold text-[#112A46]">
                    <Share2 className="h-4 w-4 text-[#0F6E6E]" />
                    <span>iPhone / iPad (Safari)</span>
                  </div>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-[#475569]">
                    <li>Buka aplikasi menggunakan browser Safari.</li>
                    <li>Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.</li>
                    <li>Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong> (Add to Home Screen).</li>
                  </ol>
                </div>

                <div className="border-t border-[#DDE3EA] pt-4">
                  <div className="flex items-center gap-2 font-semibold text-[#112A46]">
                    <Monitor className="h-4 w-4 text-[#0F6E6E]" />
                    <span>Laptop / Komputer (Chrome / Edge)</span>
                  </div>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-[#475569]">
                    <li>Buka aplikasi di browser Chrome atau Microsoft Edge pada tab penuh.</li>
                    <li>Klik ikon <strong>Instal</strong> di sisi kanan bilah alamat (address bar), atau menu browser → <strong>Instal Mutu CS RS</strong>.</li>
                    <li>Aplikasi akan muncul sebagai jendela terpisah di desktop dan Start Menu / Dock.</li>
                  </ol>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-[#DDE3EA] px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#DDE3EA] bg-white px-4 py-2 text-xs font-semibold text-[#112A46] transition-colors hover:bg-[#F4F6F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
