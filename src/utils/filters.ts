import type { Vehicle, VehicleFilterState } from '../types';
import { getEffectivePrice } from './formatters';

export const DEFAULT_FILTERS: VehicleFilterState = {
  search: '',
  brand: '',
  model: '',
  yearMin: '',
  yearMax: '',
  priceMin: '',
  priceMax: '',
  bodyType: '',
  fuel: '',
  transmission: '',
  maxMileage: '',
  promoOnly: false,
  sortBy: 'recent',
};

export function filterPublicVehicles(
  vehicles: Vehicle[],
  filters: VehicleFilterState
): Vehicle[] {
  const searchTerm = filters.search.trim().toLowerCase();
  const minYear = filters.yearMin ? Number(filters.yearMin) : null;
  const maxYear = filters.yearMax ? Number(filters.yearMax) : null;
  const minPrice = filters.priceMin ? Number(filters.priceMin) : null;
  const maxPrice = filters.priceMax ? Number(filters.priceMax) : null;
  const maxKm = filters.maxMileage ? Number(filters.maxMileage) : null;

  const filtered = vehicles.filter((v) => {
    // Regra crítica: somente veículos efetivamente marcados como disponíveis aparecem no catálogo público
    if (v.status !== 'disponivel') return false;

    if (searchTerm) {
      const haystack = `${v.brand} ${v.model} ${v.version ?? ''} ${v.color} ${v.yearModel}`.toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }

    if (filters.brand && v.brand.toLowerCase() !== filters.brand.toLowerCase()) {
      return false;
    }

    if (filters.model && !v.model.toLowerCase().includes(filters.model.toLowerCase())) {
      return false;
    }

    if (minYear !== null && Number.isFinite(minYear) && v.yearModel < minYear) {
      return false;
    }

    if (maxYear !== null && Number.isFinite(maxYear) && v.yearModel > maxYear) {
      return false;
    }

    const effectivePrice = getEffectivePrice(v);
    if (minPrice !== null && Number.isFinite(minPrice) && effectivePrice < minPrice) {
      return false;
    }

    if (maxPrice !== null && Number.isFinite(maxPrice) && effectivePrice > maxPrice) {
      return false;
    }

    if (filters.bodyType && (v.bodyType ?? '') !== filters.bodyType) {
      return false;
    }

    if (filters.fuel && v.fuel !== filters.fuel) {
      return false;
    }

    if (filters.transmission && v.transmission !== filters.transmission) {
      return false;
    }

    if (maxKm !== null && Number.isFinite(maxKm) && v.mileage > maxKm) {
      return false;
    }

    if (filters.promoOnly) {
      const hasPromo = Boolean(
        v.isPromo && typeof v.promoPrice === 'number' && v.promoPrice > 0 && v.promoPrice < v.price
      );
      if (!hasPromo) return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case 'price_asc':
        return getEffectivePrice(a) - getEffectivePrice(b);
      case 'price_desc':
        return getEffectivePrice(b) - getEffectivePrice(a);
      case 'mileage_asc':
        return a.mileage - b.mileage;
      case 'year_desc':
        return b.yearModel - a.yearModel;
      case 'recent':
      default:
        return 0;
    }
  });
}

export function extractFilterOptions(vehicles: Vehicle[]) {
  const available = vehicles.filter((v) => v.status === 'disponivel');
  const brands = Array.from(new Set(available.map((v) => v.brand).filter(Boolean))).sort();
  const bodyTypes = Array.from(new Set(available.map((v) => v.bodyType).filter(Boolean))) as string[];
  const fuels = Array.from(new Set(available.map((v) => v.fuel).filter(Boolean))).sort();
  const transmissions = Array.from(new Set(available.map((v) => v.transmission).filter(Boolean))).sort();
  const years = Array.from(new Set(available.map((v) => v.yearModel))).sort((a, b) => b - a);
  return { brands, bodyTypes, fuels, transmissions, years };
}
