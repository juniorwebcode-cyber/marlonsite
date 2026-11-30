import React from 'react';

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
    return { hasError: true, message: error.message || 'Erro inesperado na interface.' };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAF9] text-[#14171C] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-stone-200 p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">
              Aviso do Sistema
            </p>
            <h1 className="font-display text-3xl font-semibold mb-3">
              Não foi possível concluir a renderização.
            </h1>
            <p className="text-sm text-stone-600 mb-6 leading-relaxed">
              Ocorreu uma instabilidade temporária ao carregar esta visualização. Recarregue a página para tentar novamente.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#14171C] text-white text-sm font-medium hover:bg-stone-800 transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
