import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  Check,
  Film,
  Heart,
  Maximize2,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import {
  getPublicVehicleById,
  subscribeUserFavorites,
  toggleFavorite,
} from '../services/firestoreService';
import type { Favorite, Vehicle } from '../types';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  formatMileage,
  getEffectivePrice,
  getVehicleDisplayName,
  VEHICLE_STATUS_LABELS,
} from '../utils/formatters';
import { SafeImage } from '../components/SafeImage';
import { VideoPlayer } from '../components/VideoPlayer';
import { InterestProposalModal } from '../components/InterestProposalModal';

export const VehicleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { effectiveWhatsapp } = useStore();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPublicVehicleById(id)
      .then((res) => {
        setVehicle(res);
        if (res && typeof res.mainPhotoIndex === 'number') {
          setActiveIndex(res.mainPhotoIndex);
        }
      })
      .catch(() => {
        setVehicle(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }
    const unsub = subscribeUserFavorites(user.uid, setFavorites);
    return () => unsub();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-[520px] rounded-2xl bg-[#111111] border border-[#252525] animate-pulse" />
      </div>
    );
  }

  if (!vehicle || vehicle.status !== 'disponivel') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <h1 className="text-2xl font-bold text-white">Veículo indisponível no momento</h1>
        <p className="text-sm text-[#A5A5A5]">
          Este anúncio não está disponível no catálogo ativo (pode ter sido reservado, vendido ou
          removido). Confira as opções disponíveis em nosso estoque.
        </p>
        <Link
          to="/estoque"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao estoque
        </Link>
      </div>
    );
  }

  const vehicleName = getVehicleDisplayName(vehicle);
  const effectivePrice = getEffectivePrice(vehicle);
  const photos = vehicle.photos?.length ? vehicle.photos : [''];
  const currentPhoto = photos[activeIndex] ?? photos[0];
  const isFav = favorites.some((f) => f.vehicleId === vehicle.id);

  const consultorUrl = buildWhatsAppUrl(
    effectiveWhatsapp,
    `Olá, Royal Car Manaus! Gostaria de conversar com um consultor sobre o veículo ${vehicleName} (${vehicle.yearFab}/${vehicle.yearModel}) anunciado por ${formatCurrencyBRL(effectivePrice)}.`
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${vehicleName} – Royal Car Manaus`,
          text: `Confira este veículo na Royal Car Manaus: ${vehicleName} por ${formatCurrencyBRL(effectivePrice)}`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 3000);
    } catch {
      // ignore
    }
  };

  const handleToggleFav = async () => {
    if (!user) {
      navigate('/cadastre-se');
      return;
    }
    await toggleFavorite(user.uid, vehicle.id, vehicleName, isFav);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/estoque"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A5A5A5] hover:text-[#E5C77D]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao estoque
        </Link>

        <button
          type="button"
          onClick={() => void handleToggleFav()}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            isFav
              ? 'border-[#C9A24A] bg-[#C9A24A]/15 text-[#E5C77D]'
              : 'border-[#252525] text-[#A5A5A5] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-[#C9A24A]' : ''}`} />
          {isFav ? 'Salvo nos favoritos' : 'Salvar favorito'}
        </button>
      </div>

      {/* Layout Principal PDP: Galeria + Módulo Comercial Contíguo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Galeria */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#111111] border border-[#252525]">
            <SafeImage src={currentPhoto} alt={vehicleName} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Ampliar fotografia do veículo"
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-black/75 border border-[#252525] text-xs font-medium text-white hover:border-[#C9A24A] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Ampliar foto
            </button>
          </div>

          {photos.length > 1 && (
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
              {photos.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  className={`aspect-[4/3] rounded-lg overflow-hidden border transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? 'border-[#C9A24A]'
                      : 'border-[#252525] opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={photo}
                    alt={`${vehicleName} - Foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Módulo Comercial */}
        <aside className="lg:col-span-5 bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2 border-b border-[#252525] pb-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
              {vehicle.brand} · {VEHICLE_STATUS_LABELS[vehicle.status]}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              {vehicleName}
            </h1>
            <div className="pt-2">
              {vehicle.isPromo &&
                typeof vehicle.promoPrice === 'number' &&
                vehicle.promoPrice < vehicle.price && (
                  <p className="text-sm text-[#A5A5A5] line-through font-mono-tabular">
                    {formatCurrencyBRL(vehicle.price)}
                  </p>
                )}
              <p className="text-3xl font-bold text-[#E5C77D] font-mono-tabular">
                {formatCurrencyBRL(effectivePrice)}
              </p>
            </div>
          </div>

          {/* Ficha Técnica Rápida */}
          <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
            <div>
              <dt className="text-[#A5A5A5]">Ano Fab./Modelo</dt>
              <dd className="text-white font-semibold font-mono-tabular mt-0.5">
                {vehicle.yearFab}/{vehicle.yearModel}
              </dd>
            </div>
            <div>
              <dt className="text-[#A5A5A5]">Quilometragem</dt>
              <dd className="text-white font-semibold font-mono-tabular mt-0.5">
                {formatMileage(vehicle.mileage)}
              </dd>
            </div>
            <div>
              <dt className="text-[#A5A5A5]">Motorização</dt>
              <dd className="text-white font-semibold mt-0.5">
                {vehicle.engine || 'Não informada'}
                {vehicle.power ? ` (${vehicle.power})` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-[#A5A5A5]">Câmbio</dt>
              <dd className="text-white font-semibold mt-0.5">{vehicle.transmission}</dd>
            </div>
            <div>
              <dt className="text-[#A5A5A5]">Combustível</dt>
              <dd className="text-white font-semibold mt-0.5">{vehicle.fuel}</dd>
            </div>
            <div>
              <dt className="text-[#A5A5A5]">Cor / Portas</dt>
              <dd className="text-white font-semibold mt-0.5">
                {vehicle.color} · {vehicle.doors ?? 4} portas
              </dd>
            </div>
          </dl>

          {/* 4 Botões Obrigatórios */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => setProposalOpen(true)}
              className="w-full py-3.5 px-5 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold hover:bg-[#E5C77D] transition-colors cursor-pointer"
            >
              TENHO INTERESSE
            </button>

            <Link
              to={`/financiamento?valor=${effectivePrice}&veiculo=${encodeURIComponent(vehicleName)}`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg border border-[#252525] text-white text-xs font-semibold hover:border-[#C9A24A] transition-colors"
            >
              <Calculator className="w-4 h-4 text-[#C9A24A]" />
              SIMULAR FINANCIAMENTO
            </Link>

            {consultorUrl ? (
              <a
                href={consultorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg border border-[#252525] text-white text-xs font-semibold hover:border-[#C9A24A] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C9A24A]" />
                FALAR COM UM CONSULTOR
              </a>
            ) : (
              <Link
                to="/fale-conosco"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg border border-[#252525] text-white text-xs font-semibold hover:border-[#C9A24A] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C9A24A]" />
                FALAR COM UM CONSULTOR
              </Link>
            )}

            <button
              type="button"
              onClick={() => void handleShare()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg text-[#A5A5A5] text-xs font-semibold hover:text-white transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              {shareCopied ? 'Link copiado para compartilhar!' : 'COMPARTILHAR VEÍCULO'}
            </button>
          </div>
        </aside>
      </div>

      {/* Descrição, Opcionais e Informações Adicionais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {vehicle.description && (
            <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-bold text-white">Descrição comercial</h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed whitespace-pre-line">
                {vehicle.description}
              </p>
            </section>
          )}

          {vehicle.additionalInfo && (
            <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-bold text-white">Informações adicionais</h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed whitespace-pre-line">
                {vehicle.additionalInfo}
              </p>
            </section>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {vehicle.optionals && vehicle.optionals.length > 0 && (
            <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">Opcionais e itens de série</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-white/90">
                {vehicle.optionals.map((opt) => (
                  <li key={opt} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C9A24A] shrink-0" />
                    <span>{opt}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {vehicle.negotiationTerms && (
            <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-2">
              <h2 className="text-base font-bold text-white">Condições de negociação</h2>
              <p className="text-xs text-[#A5A5A5] leading-relaxed">{vehicle.negotiationTerms}</p>
            </section>
          )}
        </div>
      </div>

      {/* Vídeos do veículo */}
      {vehicle.videos && vehicle.videos.length > 0 && (
        <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-royal-accent" />
            Vídeos do veículo
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {vehicle.videos.map((vUrl, idx) => (
              <VideoPlayer
                key={`${vUrl}-${idx}`}
                url={vUrl}
                title={`${vehicleName} - Vídeo ${idx + 1}`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Modal de Zoom */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada"
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Fechar ampliação"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-full bg-[#111111] border border-[#252525] text-white hover:border-[#C9A24A] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-5xl w-full max-h-[88vh] flex items-center justify-center">
            <SafeImage
              src={currentPhoto}
              alt={vehicleName}
              className="max-h-[85vh] w-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      <InterestProposalModal
        vehicle={vehicle}
        open={proposalOpen}
        onClose={() => setProposalOpen(false)}
      />
    </div>
  );
};
