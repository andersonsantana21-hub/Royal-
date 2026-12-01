import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado na aplicação.',
    };
  }

  override render() {
    if (this.state.hasError) {
      let friendly = 'Ocorreu uma falha temporária ao carregar esta seção.';
      if (this.state.message.includes('permission') || this.state.message.includes('PERMISSION_DENIED')) {
        friendly = 'Você não possui permissão para acessar este recurso ou sua sessão expirou.';
      }
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-[#080808]">
          <div className="max-w-md w-full bg-[#111111] border border-[#252525] rounded-2xl p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-[#C9A24A] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Algo saiu do esperado</h2>
            <p className="text-sm text-[#A5A5A5] mb-6 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-semibold hover:bg-[#E5C77D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
