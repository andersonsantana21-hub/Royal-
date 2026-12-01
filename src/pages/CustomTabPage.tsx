import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { SafeImage } from '../components/SafeImage';
import { VideoPlayer } from '../components/VideoPlayer';
import { sanitizeExternalUrl } from '../utils/validators';

export const CustomTabPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { customTabs, settings } = useStore();

  const tab = customTabs.find((t) => t.active && t.slug === slug);

  if (!tab) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <h1 className="text-2xl font-bold text-white">Página não encontrada</h1>
        <p className="text-sm text-[#A5A5A5]">
          Esta aba não está mais disponível ou foi desativada pela equipe da {settings.storeName}.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold hover:bg-royal-accent-light"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para a página inicial
        </Link>
      </div>
    );
  }

  const safeCta = sanitizeExternalUrl(tab.ctaUrl);
  const isInternalCta = Boolean(tab.ctaUrl && tab.ctaUrl.trim().startsWith('/'));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-3 border-b border-[#252525] pb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A5A5A5] hover:text-royal-accent-light"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Início
        </Link>
        <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
          {settings.storeName} · {settings.city} – {settings.state}
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight">{tab.title}</h1>
        {tab.subtitle && (
          <p className="text-base sm:text-lg text-[#A5A5A5] max-w-3xl leading-relaxed">
            {tab.subtitle}
          </p>
        )}
      </div>

      {/* Conteúdo Principal */}
      <article className="bg-royal-surface border border-[#252525] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="text-sm sm:text-base text-white/90 leading-relaxed whitespace-pre-line">
          {tab.content}
        </div>

        {tab.ctaLabel && (safeCta || isInternalCta) && (
          <div className="pt-2">
            {isInternalCta ? (
              <Link
                to={tab.ctaUrl!.trim()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold hover:bg-royal-accent-light transition-colors"
              >
                {tab.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <a
                href={safeCta!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold hover:bg-royal-accent-light transition-colors"
              >
                {tab.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </a>
            )}
          </div>
        )}
      </article>

      {/* Galeria de Fotos */}
      {tab.photos && tab.photos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Galeria de imagens</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tab.photos.map((photo, idx) => (
              <div
                key={`${photo}-${idx}`}
                className="aspect-[4/3] rounded-xl overflow-hidden bg-royal-surface border border-[#252525]"
              >
                <SafeImage
                  src={photo}
                  alt={`${tab.title} - Imagem ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Galeria de Vídeos */}
      {tab.videos && tab.videos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Vídeos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tab.videos.map((videoUrl, idx) => (
              <VideoPlayer
                key={`${videoUrl}-${idx}`}
                url={videoUrl}
                title={`${tab.title} - Vídeo ${idx + 1}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
