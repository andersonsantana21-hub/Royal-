import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'full' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'full'
            ? 'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-semibold hover:bg-[#E5C77D] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#C9A24A]/60 text-[#E5C77D] text-xs font-semibold hover:bg-[#C9A24A]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        INSTALAR APLICATIVO
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'full'
              ? 'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#C9A24A]/60 text-[#E5C77D] text-sm font-semibold hover:bg-[#C9A24A]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
              : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#252525] text-[#E5C77D] text-xs font-medium hover:border-[#C9A24A] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          <Download className="w-4 h-4" />
          INSTALAR APLICATIVO
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-2xl bg-[#111111] border border-[#252525] p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 id="ios-install-title" className="text-lg font-semibold text-white">
                  Instalar no iPhone / iPad
                </h3>
                <button
                  type="button"
                  aria-label="Fechar guia de instalação"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 text-[#A5A5A5] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-3 text-sm text-[#A5A5A5] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-[#C9A24A] font-semibold">1.</span>
                  <span>
                    Toque no botão <strong className="text-white inline-flex items-center gap-1">Compartilhar <Share className="w-3.5 h-3.5" /></strong> na barra do navegador Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#C9A24A] font-semibold">2.</span>
                  <span>
                    Role para baixo e escolha <strong className="text-white">Adicionar à Tela de Início</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#C9A24A] font-semibold">3.</span>
                  <span>Confirme em <strong className="text-white">Adicionar</strong> para acessar a Royal Car como aplicativo.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[#C9A24A] py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#E5C77D] transition-colors cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#111111] border border-[#C9A24A]/60 px-3.5 py-2 text-xs font-medium text-[#E5C77D] shadow-xl"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Modo offline — exibindo recursos em cache.</span>
    </div>
  );
};
