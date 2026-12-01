import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Film,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteVehicleAdmin,
  getVehiclePrivateMeta,
  saveVehicleAdmin,
  updateVehicleStatusAdmin,
  uploadVehiclePhoto,
  uploadVehicleVideo,
} from '../../services/firestoreService';
import type { BodyType, FuelType, TransmissionType, Vehicle, VehicleStatus } from '../../types';
import {
  formatCurrencyBRL,
  formatMileage,
  VEHICLE_STATUS_LABELS,
} from '../../utils/formatters';
import { SafeImage } from '../../components/SafeImage';
import { VideoPlayer } from '../../components/VideoPlayer';
import { resolveVideoSource } from '../../utils/media';

const STUDIO_SAMPLES = [
  { label: 'Foto Estúdio SUV', url: '/src/assets/images/vehicle_studio_suv_1796027694159.jpg' },
  { label: 'Foto Estúdio Sedan', url: '/src/assets/images/vehicle_studio_sedan_1796027694209.jpg' },
  { label: 'Foto Estúdio Picape', url: '/src/assets/images/vehicle_studio_pickup_1796027693601.jpg' },
  { label: 'Foto Estúdio Hatch', url: '/src/assets/images/vehicle_studio_hatch_1796027694140.jpg' },
];

interface AdminVehiclesTabProps {
  vehicles: Vehicle[];
}

export const AdminVehiclesTab: React.FC<AdminVehiclesTabProps> = ({ vehicles }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Filtros de renovação de estoque
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VehicleStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form states
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [version, setVersion] = useState('');
  const [bodyType, setBodyType] = useState<BodyType>('SUV');
  const [yearFab, setYearFab] = useState('2024');
  const [yearModel, setYearModel] = useState('2024');
  const [plate, setPlate] = useState('');
  const [internalCode, setInternalCode] = useState('');

  const [mileage, setMileage] = useState('0');
  const [engine, setEngine] = useState('');
  const [power, setPower] = useState('');
  const [transmission, setTransmission] = useState<TransmissionType>('Automático');
  const [fuel, setFuel] = useState<FuelType>('Flex');
  const [color, setColor] = useState('');
  const [doors, setDoors] = useState('4');
  const [optionalsText, setOptionalsText] = useState('');
  const [description, setDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const [price, setPrice] = useState('');
  const [promoPrice, setPromoPrice] = useState('');
  const [isPromo, setIsPromo] = useState(false);
  const [negotiationTerms, setNegotiationTerms] = useState('');
  const [status, setStatus] = useState<VehicleStatus>('disponivel');
  const [featured, setFeatured] = useState(false);

  const [photos, setPhotos] = useState<string[]>([]);
  const [mainPhotoIndex, setMainPhotoIndex] = useState(0);
  const [photoUrlInput, setPhotoUrlInput] = useState('');

  const [videos, setVideos] = useState<string[]>([]);
  const [videoUrlInput, setVideoUrlInput] = useState('');

  const [saving, setSaving] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideos, setUploadingVideos] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredVehicles = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (!term) return true;
      const text = `${v.brand} ${v.model} ${v.version || ''} ${v.internalCode || ''}`.toLowerCase();
      return text.includes(term);
    });
  }, [vehicles, searchQuery, statusFilter]);

  const resetForm = () => {
    setEditingId(null);
    setBrand('');
    setModel('');
    setVersion('');
    setBodyType('SUV');
    setYearFab('2024');
    setYearModel('2024');
    setPlate('');
    setInternalCode('');
    setMileage('0');
    setEngine('');
    setPower('');
    setTransmission('Automático');
    setFuel('Flex');
    setColor('');
    setDoors('4');
    setOptionalsText('');
    setDescription('');
    setAdditionalInfo('');
    setPrice('');
    setPromoPrice('');
    setIsPromo(false);
    setNegotiationTerms('');
    setStatus('disponivel');
    setFeatured(false);
    setPhotos([]);
    setMainPhotoIndex(0);
    setPhotoUrlInput('');
    setVideos([]);
    setVideoUrlInput('');
    setErrorMsg(null);
  };

  const openEdit = async (v: Vehicle) => {
    setEditingId(v.id);
    setBrand(v.brand);
    setModel(v.model);
    setVersion(v.version || '');
    setBodyType(v.bodyType || 'SUV');
    setYearFab(String(v.yearFab));
    setYearModel(String(v.yearModel));
    setInternalCode(v.internalCode || '');
    setMileage(String(v.mileage));
    setEngine(v.engine || '');
    setPower(v.power || '');
    setTransmission(v.transmission);
    setFuel(v.fuel);
    setColor(v.color);
    setDoors(String(v.doors ?? 4));
    setOptionalsText((v.optionals || []).join(', '));
    setDescription(v.description || '');
    setAdditionalInfo(v.additionalInfo || '');
    setPrice(String(v.price));
    setPromoPrice(v.promoPrice ? String(v.promoPrice) : '');
    setIsPromo(Boolean(v.isPromo));
    setNegotiationTerms(v.negotiationTerms || '');
    setStatus(v.status);
    setFeatured(Boolean(v.featured));
    setPhotos(v.photos || []);
    setVideos(v.videos || []);
    setMainPhotoIndex(v.mainPhotoIndex ?? 0);
    setShowForm(true);
    setErrorMsg(null);

    try {
      const priv = await getVehiclePrivateMeta(v.id);
      setPlate(priv?.plate || '');
    } catch {
      setPlate('');
    }
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    setErrorMsg(null);
    const targetId = editingId || `draft_${Date.now()}`;
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadVehiclePhoto(targetId, file);
        uploadedUrls.push(url);
      }
      setPhotos((prev) => [...prev, ...uploadedUrls].slice(0, 15));
      setFeedback(`${uploadedUrls.length} foto(s) enviada(s) do armazenamento interno.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Verifique se o Firebase Storage está ativo no projeto ou utilize URLs diretas.`
          : 'Erro ao enviar imagens do armazenamento interno.'
      );
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleVideoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingVideos(true);
    setErrorMsg(null);
    const targetId = editingId || `draft_${Date.now()}`;
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadVehicleVideo(targetId, file);
        uploadedUrls.push(url);
      }
      setVideos((prev) => [...prev, ...uploadedUrls].slice(0, 6));
      setFeedback(`${uploadedUrls.length} vídeo(s) enviado(s) do armazenamento interno.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Caso o Firebase Storage não esteja habilitado, você também pode colar um link do YouTube, Vimeo ou MP4.`
          : 'Erro ao enviar vídeos.'
      );
    } finally {
      setUploadingVideos(false);
    }
  };

  const handleAddVideoUrl = () => {
    const candidate = videoUrlInput.trim();
    if (!candidate) return;
    const resolved = resolveVideoSource(candidate);
    if (resolved.kind === 'invalid') {
      setErrorMsg('URL de vídeo inválida. Informe um link HTTPS do YouTube, Vimeo ou arquivo MP4.');
      return;
    }
    setErrorMsg(null);
    setVideos((prev) => [...prev, candidate].slice(0, 6));
    setVideoUrlInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);

    if (!brand.trim() || !model.trim() || !color.trim() || !price || Number(price) <= 0) {
      setErrorMsg('Preencha marca, modelo, cor e preço válido.');
      return;
    }

    setSaving(true);
    try {
      const optionals = optionalsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await saveVehicleAdmin(
        editingId,
        {
          brand,
          model,
          version,
          bodyType,
          yearFab: Number(yearFab),
          yearModel: Number(yearModel),
          mileage: Number(mileage) || 0,
          engine,
          power,
          transmission,
          fuel,
          color,
          doors: Number(doors) || 4,
          optionals,
          description,
          additionalInfo,
          negotiationTerms,
          price: Number(price),
          promoPrice: promoPrice ? Number(promoPrice) : null,
          isPromo,
          featured,
          internalCode,
          status,
          photos,
          videos,
          mainPhotoIndex,
        },
        { plate }
      );
      setFeedback(
        editingId ? 'Veículo atualizado com sucesso.' : 'Veículo cadastrado no estoque.'
      );
      setShowForm(false);
      resetForm();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar veículo.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedDemo = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const samples = [
        {
          brand: 'Land Rover',
          model: 'Range Rover Velar',
          version: 'R-Dynamic S P250',
          bodyType: 'SUV' as BodyType,
          yearFab: 2023,
          yearModel: 2024,
          mileage: 14500,
          engine: '2.0 Turbo',
          power: '250 cv',
          transmission: 'Automático' as TransmissionType,
          fuel: 'Gasolina' as FuelType,
          color: 'Preto Santorini',
          doors: 4,
          optionals: ['Teto solar panorâmico', 'Tração AWD', 'Painel digital', 'Câmera 360°'],
          description: 'Veículo de demonstração para validação do catálogo Royal Car Manaus.',
          price: 469000,
          featured: true,
          isPromo: false,
          status: 'disponivel' as VehicleStatus,
          photos: ['/src/assets/images/vehicle_studio_suv_1796027694159.jpg'],
          videos: [],
          mainPhotoIndex: 0,
        },
        {
          brand: 'BMW',
          model: '530e',
          version: 'M Sport Híbrido',
          bodyType: 'Sedan' as BodyType,
          yearFab: 2023,
          yearModel: 2024,
          mileage: 18200,
          engine: '2.0 TwinPower Híbrido',
          power: '292 cv',
          transmission: 'Automático' as TransmissionType,
          fuel: 'Híbrido' as FuelType,
          color: 'Branco Pérola',
          doors: 4,
          optionals: ['Pacote M Sport', 'Head-up display', 'Bancos elétricos', 'Assistente de faixa'],
          description: 'Veículo de demonstração para validação do catálogo Royal Car Manaus.',
          price: 389000,
          promoPrice: 374000,
          featured: true,
          isPromo: true,
          status: 'disponivel' as VehicleStatus,
          photos: ['/src/assets/images/vehicle_studio_sedan_1796027694209.jpg'],
          videos: [],
          mainPhotoIndex: 0,
        },
        {
          brand: 'Toyota',
          model: 'Hilux',
          version: 'SRX Plus 4x4',
          bodyType: 'Picape' as BodyType,
          yearFab: 2024,
          yearModel: 2024,
          mileage: 9800,
          engine: '2.8 Turbodiesel',
          power: '204 cv',
          transmission: 'Automático' as TransmissionType,
          fuel: 'Diesel' as FuelType,
          color: 'Cinza Granito',
          doors: 4,
          optionals: ['Tração 4x4', 'Som JBL', 'Toyota Safety Sense', 'Capota marítima'],
          description: 'Veículo de demonstração para validação do catálogo Royal Car Manaus.',
          price: 318000,
          featured: true,
          isPromo: false,
          status: 'disponivel' as VehicleStatus,
          photos: ['/src/assets/images/vehicle_studio_pickup_1796027693601.jpg'],
          videos: [],
          mainPhotoIndex: 0,
        },
        {
          brand: 'Toyota',
          model: 'Corolla Hatch',
          version: 'GR-S Concept Demo',
          bodyType: 'Hatch' as BodyType,
          yearFab: 2023,
          yearModel: 2023,
          mileage: 21400,
          engine: '2.0 Dynamic Force',
          power: '177 cv',
          transmission: 'CVT' as TransmissionType,
          fuel: 'Flex' as FuelType,
          color: 'Champagne Metálico',
          doors: 4,
          optionals: ['Ar digital dual zone', '7 airbags', 'Multimídia', 'Rodas aro 17'],
          description: 'Veículo de demonstração para validação do catálogo Royal Car Manaus.',
          price: 142000,
          promoPrice: 136900,
          featured: false,
          isPromo: true,
          status: 'disponivel' as VehicleStatus,
          photos: ['/src/assets/images/vehicle_studio_hatch_1796027694140.jpg'],
          videos: [],
          mainPhotoIndex: 0,
        },
      ];

      for (const s of samples) {
        await saveVehicleAdmin(null, s, { plate: 'DEMO-092' });
      }
      setFeedback('4 veículos de demonstração inseridos no estoque.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Gestão e renovação de estoque</h2>
          <p className="text-xs text-[#A5A5A5] mt-1">
            Cadastre novos carros, envie fotos e vídeos do seu dispositivo, marque como vendido ou
            disponível e atualize todas as informações em tempo real.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {vehicles.length === 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSeedDemo()}
              className="px-4 py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-royal-accent-light hover:border-royal-accent cursor-pointer"
            >
              Inserir veículos de teste (demo)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Cadastrar novo carro
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-royal-surface border border-royal-accent/50 text-xs text-royal-accent-light flex items-center justify-between gap-3">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#A5A5A5] hover:text-white cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#252525] pb-4">
            <h3 className="text-lg font-bold text-white">
              {editingId ? 'Editar todas as informações do veículo' : 'Novo veículo no estoque'}
            </h3>
            <button
              type="button"
              aria-label="Cancelar edição"
              onClick={() => setShowForm(false)}
              className="p-1.5 text-[#A5A5A5] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Identificação */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent">
              Identificação
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                placeholder="Marca *"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                required
                placeholder="Modelo *"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Versão"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value as BodyType)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              >
                {['SUV', 'Sedan', 'Picape', 'Hatch', 'Esportivo', 'Utilitario'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                placeholder="Ano fab. *"
                value={yearFab}
                onChange={(e) => setYearFab(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                required
                placeholder="Ano/modelo *"
                value={yearModel}
                onChange={(e) => setYearModel(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Placa (privada - só Admin)"
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Código interno"
                value={internalCode}
                onChange={(e) => setInternalCode(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Características */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent">
              Características técnicas
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="number"
                required
                placeholder="Quilometragem (km) *"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Motor (ex: 2.0 Turbo)"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Potência (ex: 250 cv)"
                value={power}
                onChange={(e) => setPower(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as TransmissionType)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              >
                {['Automático', 'CVT', 'Manual', 'Automatizado'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={fuel}
                onChange={(e) => setFuel(e.target.value as FuelType)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              >
                {['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Cor *"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={2}
                max={6}
                placeholder="Nº portas"
                value={doors}
                onChange={(e) => setDoors(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                placeholder="Opcionais (separados por vírgula)"
                value={optionalsText}
                onChange={(e) => setOptionalsText(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea
                rows={3}
                placeholder="Descrição comercial"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={3}
                placeholder="Informações adicionais (revisões, histórico, manual, chave reserva)"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Comercial */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent">
              Comercial e disponibilidade
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="number"
                required
                placeholder="Preço de venda (R$) *"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                placeholder="Preço promocional (R$)"
                value={promoPrice}
                onChange={(e) => setPromoPrice(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              >
                <option value="disponivel">Disponível (Publicado)</option>
                <option value="reservado">Reservado</option>
                <option value="vendido">Vendido</option>
                <option value="rascunho">Rascunho (Despublicado)</option>
              </select>
              <input
                placeholder="Condições de negociação"
                value={negotiationTerms}
                onChange={(e) => setNegotiationTerms(e.target.value)}
                className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPromo}
                  onChange={(e) => setIsPromo(e.target.checked)}
                  className="accent-royal-accent"
                />
                Exibir como Oferta Especial
              </label>
              <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-royal-accent"
                />
                Destacar na página inicial
              </label>
            </div>
          </div>

          {/* Fotografias */}
          <div className="space-y-3 border-t border-[#252525] pt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent">
              Fotografias ({photos.length}/15)
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-royal-bg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light hover:border-royal-accent cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                {uploadingPhotos ? 'Enviando fotos...' : 'Carregar fotos do armazenamento interno'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingPhotos}
                  onChange={(e) => void handlePhotoUpload(e.target.files)}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <input
                  type="url"
                  placeholder="Ou cole a URL da foto..."
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  className="flex-1 rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (photoUrlInput.trim()) {
                      setPhotos((p) => [...p, photoUrlInput.trim()].slice(0, 15));
                      setPhotoUrlInput('');
                    }
                  }}
                  className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-royal-accent-light hover:border-royal-accent cursor-pointer"
                >
                  Adicionar URL
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {STUDIO_SAMPLES.map((s) => (
                <button
                  key={s.url}
                  type="button"
                  onClick={() => setPhotos((p) => [...p, s.url].slice(0, 15))}
                  className="text-[11px] px-2.5 py-1 rounded border border-[#252525] text-[#A5A5A5] hover:text-white cursor-pointer"
                >
                  + {s.label}
                </button>
              ))}
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                {photos.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className={`relative rounded-lg overflow-hidden border ${
                      idx === mainPhotoIndex ? 'border-royal-accent' : 'border-[#252525]'
                    }`}
                  >
                    <SafeImage
                      src={url}
                      alt={`Foto ${idx + 1}`}
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div className="flex items-center justify-between p-1.5 bg-royal-bg text-[10px]">
                      <button
                        type="button"
                        onClick={() => setMainPhotoIndex(idx)}
                        className={`cursor-pointer ${
                          idx === mainPhotoIndex
                            ? 'text-royal-accent font-bold'
                            : 'text-[#A5A5A5]'
                        }`}
                      >
                        {idx === mainPhotoIndex ? 'Principal' : 'Definir capa'}
                      </button>
                      <button
                        type="button"
                        aria-label="Excluir foto"
                        onClick={() => {
                          setPhotos((prev) => prev.filter((_, i) => i !== idx));
                          setMainPhotoIndex(0);
                        }}
                        className="text-red-400 cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Vídeos */}
          <div className="space-y-3 border-t border-[#252525] pt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              Vídeos do veículo ({videos.length}/6)
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-royal-bg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light hover:border-royal-accent cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploadingVideos
                  ? 'Enviando vídeo...'
                  : 'Carregar vídeo do armazenamento interno'}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  multiple
                  disabled={uploadingVideos}
                  onChange={(e) => void handleVideoUpload(e.target.files)}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <input
                  type="url"
                  placeholder="Ou cole link do YouTube, Vimeo ou MP4..."
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  className="flex-1 rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleAddVideoUrl}
                  className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-royal-accent-light hover:border-royal-accent cursor-pointer"
                >
                  Adicionar vídeo
                </button>
              </div>
            </div>

            {videos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {videos.map((vUrl, idx) => (
                  <div
                    key={`${vUrl}-${idx}`}
                    className="rounded-xl overflow-hidden border border-[#252525] bg-royal-bg p-2.5 space-y-2"
                  >
                    <VideoPlayer url={vUrl} title={`Vídeo ${idx + 1}`} />
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#A5A5A5] truncate">{vUrl}</span>
                      <button
                        type="button"
                        onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
                      >
                        Remover vídeo
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#252525]">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPhotos || uploadingVideos}
              className="px-6 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar veículo'}
            </button>
          </div>
        </form>
      )}

      {/* Barra de Filtro & Renovação de Estoque */}
      <div className="bg-royal-surface border border-[#252525] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#A5A5A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar veículo no estoque (marca, modelo ou código)..."
            className="w-full rounded-lg bg-royal-bg border border-[#252525] pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'all', label: `Todos (${vehicles.length})` },
              { key: 'disponivel', label: 'Disponíveis' },
              { key: 'reservado', label: 'Reservados' },
              { key: 'vendido', label: 'Vendidos' },
              { key: 'rascunho', label: 'Rascunhos' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setStatusFilter(item.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                statusFilter === item.key
                  ? 'bg-royal-accent text-royal-bg border-royal-accent'
                  : 'bg-royal-bg text-[#A5A5A5] border-[#252525] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Veículos */}
      {filteredVehicles.length === 0 ? (
        <div className="rounded-2xl bg-royal-surface border border-[#252525] p-10 text-center text-sm text-[#A5A5A5]">
          {vehicles.length === 0
            ? 'Nenhum veículo cadastrado ainda. Clique em "Cadastrar novo carro" para iniciar seu estoque.'
            : 'Nenhum veículo encontrado com o filtro atual.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVehicles.map((v) => (
            <div
              key={v.id}
              className="bg-royal-surface border border-[#252525] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-24 h-18 rounded-lg overflow-hidden bg-royal-bg shrink-0">
                  <SafeImage
                    src={v.photos?.[v.mainPhotoIndex ?? 0] ?? v.photos?.[0]}
                    alt={`${v.brand} ${v.model}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-royal-accent">
                    {VEHICLE_STATUS_LABELS[v.status]}
                    {v.featured ? ' · Destaque' : ''}
                    {v.isPromo ? ' · Promoção' : ''}
                    {v.videos && v.videos.length > 0 ? ` · ${v.videos.length} vídeo(s)` : ''}
                  </p>
                  <h3 className="text-base font-bold text-white">
                    {v.brand} {v.model} {v.version ?? ''}
                  </h3>
                  <p className="text-xs text-[#A5A5A5] font-mono-tabular">
                    {v.yearFab}/{v.yearModel} · {formatMileage(v.mileage)} ·{' '}
                    {formatCurrencyBRL(v.price)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {v.status !== 'disponivel' ? (
                  <button
                    type="button"
                    onClick={() => {
                      void updateVehicleStatusAdmin(v.id, 'disponivel');
                      setFeedback(`${v.brand} ${v.model} marcado como Disponível.`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-700/60 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-950/40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Disponível
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      void updateVehicleStatusAdmin(v.id, 'vendido');
                      setFeedback(`${v.brand} ${v.model} marcado como Vendido.`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#252525] text-[11px] font-semibold text-[#A5A5A5] hover:text-white hover:border-royal-accent cursor-pointer"
                  >
                    Marcar Vendido
                  </button>
                )}

                <select
                  aria-label={`Alterar status de ${v.brand} ${v.model}`}
                  value={v.status}
                  onChange={(e) =>
                    void updateVehicleStatusAdmin(v.id, e.target.value as VehicleStatus)
                  }
                  className="rounded-lg bg-royal-bg border border-[#252525] px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="disponivel">Disponível</option>
                  <option value="reservado">Reservado</option>
                  <option value="vendido">Vendido</option>
                  <option value="rascunho">Rascunho</option>
                </select>

                <button
                  type="button"
                  onClick={() => void updateVehicleStatusAdmin(v.id, v.status, !v.featured)}
                  aria-label="Alternar destaque"
                  className={`p-2 rounded-lg border text-xs cursor-pointer ${
                    v.featured
                      ? 'border-royal-accent text-royal-accent'
                      : 'border-[#252525] text-[#A5A5A5]'
                  }`}
                >
                  <Star className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => void openEdit(v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#252525] text-xs font-medium text-white hover:border-royal-accent cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>

                {confirmDeleteId === v.id ? (
                  <div className="inline-flex items-center gap-1.5 bg-red-950/60 border border-red-700 rounded-lg px-2 py-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteVehicleAdmin(v.id);
                        setConfirmDeleteId(null);
                        setFeedback(`${v.brand} ${v.model} removido do estoque.`);
                      }}
                      className="text-[11px] font-bold text-red-300 hover:text-white cursor-pointer"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-[11px] text-[#A5A5A5] hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Excluir ${v.brand} ${v.model}`}
                    onClick={() => setConfirmDeleteId(v.id)}
                    className="p-2 rounded-lg border border-[#252525] text-[#A5A5A5] hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
