import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import type { Vehicle, VehicleFilterState } from '../types';
import {
  DEFAULT_FILTERS,
  extractFilterOptions,
  filterPublicVehicles,
} from '../utils/filters';
import { VehicleCard } from '../components/VehicleCard';
import { InterestProposalModal } from '../components/InterestProposalModal';

export const InventoryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { vehicles, loadingVehicles, vehiclesError } = useStore();

  const [filters, setFilters] = useState<VehicleFilterState>(() => ({
    ...DEFAULT_FILTERS,
    promoOnly: searchParams.get('promo') === '1',
  }));
  const [showFilters, setShowFilters] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const options = useMemo(() => extractFilterOptions(vehicles), [vehicles]);
  const filteredVehicles = useMemo(
    () => filterPublicVehicles(vehicles, filters),
    [vehicles, filters]
  );

  const updateField = <K extends keyof VehicleFilterState>(
    key: K,
    value: VehicleFilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#252525] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
            Estoque Royal Car Manaus
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-1">
            Veículos disponíveis
          </h1>
          <p className="text-sm text-[#A5A5A5] mt-2">
            Exibindo exclusivamente veículos disponíveis para negociação imediata.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono-tabular text-[#A5A5A5]">
            {filteredVehicles.length} veículo(s)
          </span>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-[#C9A24A] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#C9A24A]" />
            {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
          </button>
        </div>
      </div>

      {/* Pesquisa e Filtros */}
      <div className="bg-[#111111] border border-[#252525] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A5A5A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => updateField('search', e.target.value)}
              placeholder="Pesquisar por marca, modelo, versão ou cor..."
              aria-label="Pesquisar veículo por nome"
              className="w-full rounded-lg bg-[#080808] border border-[#252525] pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
            />
          </div>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              updateField('sortBy', e.target.value as VehicleFilterState['sortBy'])
            }
            aria-label="Ordenar veículos"
            className="rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
          >
            <option value="recent">Mais recentes</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
            <option value="mileage_asc">Menor quilometragem</option>
            <option value="year_desc">Ano mais novo</option>
          </select>

          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-[#A5A5A5] hover:text-white hover:border-[#C9A24A] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2 border-t border-[#252525]">
            <select
              aria-label="Filtrar por marca"
              value={filters.brand}
              onChange={(e) => updateField('brand', e.target.value)}
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            >
              <option value="">Todas as marcas</option>
              {options.brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <input
              type="text"
              aria-label="Filtrar por modelo"
              value={filters.model}
              onChange={(e) => updateField('model', e.target.value)}
              placeholder="Modelo"
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            />

            <select
              aria-label="Filtrar por tipo de veículo"
              value={filters.bodyType}
              onChange={(e) => updateField('bodyType', e.target.value)}
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            >
              <option value="">Todos os tipos</option>
              {['SUV', 'Sedan', 'Picape', 'Hatch', 'Esportivo', 'Utilitario'].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por combustível"
              value={filters.fuel}
              onChange={(e) => updateField('fuel', e.target.value)}
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            >
              <option value="">Todos combustíveis</option>
              {['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico'].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por câmbio"
              value={filters.transmission}
              onChange={(e) => updateField('transmission', e.target.value)}
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            >
              <option value="">Todos câmbios</option>
              {['Automático', 'CVT', 'Manual', 'Automatizado'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="number"
              aria-label="Ano mínimo"
              value={filters.yearMin}
              onChange={(e) => updateField('yearMin', e.target.value)}
              placeholder="Ano mín."
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            />

            <input
              type="number"
              aria-label="Preço mínimo"
              value={filters.priceMin}
              onChange={(e) => updateField('priceMin', e.target.value)}
              placeholder="Preço mín. (R$)"
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            />

            <input
              type="number"
              aria-label="Preço máximo"
              value={filters.priceMax}
              onChange={(e) => updateField('priceMax', e.target.value)}
              placeholder="Preço máx. (R$)"
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            />

            <input
              type="number"
              aria-label="Quilometragem máxima"
              value={filters.maxMileage}
              onChange={(e) => updateField('maxMileage', e.target.value)}
              placeholder="KM máxima"
              className="h-9 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
            />

            <label className="h-9 flex items-center gap-2 rounded-lg bg-[#080808] border border-[#252525] px-3 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={filters.promoOnly}
                onChange={(e) => updateField('promoOnly', e.target.checked)}
                className="accent-[#C9A24A]"
              />
              <span>Somente promoções</span>
            </label>
          </div>
        )}
      </div>

      {/* Lista / Estados */}
      {vehiclesError && (
        <div className="rounded-xl bg-red-950/40 border border-red-800 p-5 text-sm text-red-200">
          {vehiclesError}
        </div>
      )}

      {loadingVehicles ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-[420px] rounded-xl bg-[#111111] border border-[#252525] animate-pulse"
            />
          ))}
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="rounded-2xl bg-[#111111] border border-[#252525] p-12 text-center space-y-4">
          <h2 className="text-xl font-semibold text-white">
            Nenhum veículo disponível encontrado
          </h2>
          <p className="text-sm text-[#A5A5A5] max-w-lg mx-auto leading-relaxed">
            Não encontramos veículos disponíveis com os filtros selecionados ou o estoque ainda
            está sendo atualizado pela loja. Fale com nossa equipe para encomenda ou atendimento
            personalizado.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="px-5 py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-[#C9A24A] cursor-pointer"
            >
              Limpar filtros
            </button>
            <Link
              to="/fale-conosco?assunto=busca"
              className="px-5 py-2.5 rounded-lg bg-[#C9A24A] text-[#080808] text-xs font-bold hover:bg-[#E5C77D]"
            >
              Solicitar busca personalizada
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} onInterest={setSelectedVehicle} />
          ))}
        </div>
      )}

      <InterestProposalModal
        vehicle={selectedVehicle}
        open={Boolean(selectedVehicle)}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
};
