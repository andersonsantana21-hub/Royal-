import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Film } from 'lucide-react';
import type { Vehicle } from '../types';
import {
  formatCurrencyBRL,
  formatMileage,
  getEffectivePrice,
  VEHICLE_STATUS_LABELS,
} from '../utils/formatters';
import { SafeImage } from './SafeImage';

interface VehicleCardProps {
  vehicle: Vehicle;
  onInterest: (vehicle: Vehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onInterest }) => {
  const mainPhoto =
    vehicle.photos?.[vehicle.mainPhotoIndex ?? 0] ?? vehicle.photos?.[0] ?? null;
  const effectivePrice = getEffectivePrice(vehicle);
  const hasPromo =
    Boolean(vehicle.isPromo) &&
    typeof vehicle.promoPrice === 'number' &&
    vehicle.promoPrice > 0 &&
    vehicle.promoPrice < vehicle.price;
  const hasVideos = Boolean(vehicle.videos && vehicle.videos.length > 0);

  return (
    <article className="group flex flex-col bg-royal-surface border border-[#252525] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-royal-accent/50">
      <Link to={`/veiculo/${vehicle.id}`} className="block relative aspect-[4/3] bg-royal-bg overflow-hidden">
        <SafeImage
          src={mainPhoto}
          alt={`${vehicle.brand} ${vehicle.model} ${vehicle.version ?? ''}`.trim()}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {hasVideos && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/75 border border-royal-accent/40 text-[11px] font-semibold text-royal-accent-light">
            <Film className="w-3 h-3" />
            Vídeo
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
          <span className="font-medium tracking-wide text-royal-accent-light">
            {VEHICLE_STATUS_LABELS[vehicle.status]}
            {hasPromo ? ' · Oferta Especial' : ''}
          </span>
          <span className="font-mono-tabular text-white/85">
            {vehicle.yearFab}/{vehicle.yearModel}
          </span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#A5A5A5]">
            {vehicle.brand}
          </p>
          <Link to={`/veiculo/${vehicle.id}`} className="block mt-1">
            <h3 className="text-lg font-semibold text-white group-hover:text-royal-accent-light transition-colors leading-snug">
              {vehicle.model}{' '}
              {vehicle.version ? (
                <span className="font-normal text-[#A5A5A5] text-base">{vehicle.version}</span>
              ) : null}
            </h3>
          </Link>

          <p className="mt-2.5 text-xs text-[#A5A5A5] leading-relaxed tabular-nums">
            {formatMileage(vehicle.mileage)} · {vehicle.engine || 'Motor padrão'} · {vehicle.transmission} ·{' '}
            {vehicle.fuel} · {vehicle.color}
          </p>
        </div>

        <div className="pt-3 border-t border-[#252525]">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              {hasPromo && (
                <p className="text-xs text-[#A5A5A5] line-through font-mono-tabular">
                  {formatCurrencyBRL(vehicle.price)}
                </p>
              )}
              <p className="text-2xl font-bold text-white font-mono-tabular">
                {formatCurrencyBRL(effectivePrice)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`/veiculo/${vehicle.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-royal-accent hover:text-royal-accent-light transition-colors whitespace-nowrap"
            >
              VER DETALHES
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => onInterest(vehicle)}
              className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-semibold hover:bg-royal-accent-light transition-colors whitespace-nowrap cursor-pointer"
            >
              TENHO INTERESSE
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
