import React, { useEffect, useState } from 'react';
import { Film, ImagePlus, Palette, Plus, RotateCcw, Save, Trash2, Type } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import {
  DEFAULT_STORE_SETTINGS,
  deleteServiceAdmin,
  deleteTestimonialAdmin,
  fetchAllServicesAdmin,
  saveServiceAdmin,
  saveStoreSettingsAdmin,
  saveTestimonialAdmin,
  subscribeAdminTestimonials,
  uploadBrandingAsset,
} from '../../services/firestoreService';
import type { ServiceItem, StoreSettings, Testimonial } from '../../types';
import { RoyalLogo } from '../../components/RoyalLogo';
import { SafeImage } from '../../components/SafeImage';
import { VideoPlayer } from '../../components/VideoPlayer';
import { DEFAULT_THEME_COLORS, THEME_PRESETS, resolveVideoSource } from '../../utils/media';

export const AdminSettingsTab: React.FC = () => {
  const { settings, services } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [adminServices, setAdminServices] = useState<ServiceItem[]>(services);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Novo depoimento autorizado
  const [testName, setTestName] = useState('');
  const [testVehicle, setTestVehicle] = useState('');
  const [testQuote, setTestQuote] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    fetchAllServicesAdmin()
      .then((list) => {
        if (list.length > 0) setAdminServices(list);
      })
      .catch(() => {
        // fallback to context services
      });

    const unsubTest = subscribeAdminTestimonials(setTestimonials);
    return () => unsubTest();
  }, []);

  // Preview imediato das cores no painel enquanto o administrador experimenta antes de salvar
  const previewColors = (next: Partial<StoreSettings>) => {
    const updated = { ...form, ...next };
    setForm(updated);
    const root = document.documentElement;
    if (updated.panelAccentColor) {
      root.style.setProperty('--royal-accent', updated.panelAccentColor);
    }
    if (updated.panelAccentLightColor) {
      root.style.setProperty('--royal-accent-light', updated.panelAccentLightColor);
    }
    if (updated.panelBgColor) {
      root.style.setProperty('--royal-bg', updated.panelBgColor);
    }
    if (updated.panelSurfaceColor) {
      root.style.setProperty('--royal-surface', updated.panelSurfaceColor);
    }
  };

  const handleAssetUpload = async (
    field: 'logoUrl' | 'heroImageUrl' | 'heroVideoUrl' | 'aboutImageUrl',
    kind: 'image' | 'video',
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploadingAsset(field);
    setErrorMsg(null);
    setMsg(null);
    try {
      const url = await uploadBrandingAsset(files[0], kind);
      setForm((prev) => ({ ...prev, [field]: url }));
      setMsg(
        kind === 'image'
          ? 'Imagem carregada do armazenamento interno. Clique em "Salvar tudo no site" para publicar.'
          : 'Vídeo carregado do armazenamento interno. Clique em "Salvar tudo no site" para publicar.'
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Verifique se o Firebase Storage está habilitado ou informe uma URL.`
          : 'Erro ao carregar arquivo do dispositivo.'
      );
    } finally {
      setUploadingAsset(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErrorMsg(null);
    try {
      if (form.heroVideoUrl && resolveVideoSource(form.heroVideoUrl).kind === 'invalid') {
        setErrorMsg('A URL do vídeo principal é inválida. Utilize YouTube, Vimeo ou link direto MP4.');
        setSaving(false);
        return;
      }
      await saveStoreSettingsAdmin(form);
      setMsg('Identidade visual, cores, legendas, mídias e dados da loja salvos em tempo real!');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveService = async (srv: ServiceItem) => {
    await saveServiceAdmin(srv);
    setMsg(`Serviço "${srv.title}" salvo.`);
  };

  const handleAddService = async () => {
    const newSrv: ServiceItem = {
      id: `srv_${Date.now()}`,
      title: 'Novo Serviço',
      description: 'Descreva o atendimento oferecido pela Royal Car Manaus.',
      advantages: ['Atendimento consultivo'],
      order: adminServices.length + 1,
      active: true,
    };
    setAdminServices((prev) => [...prev, newSrv]);
    await saveServiceAdmin(newSrv);
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim() || !testQuote.trim()) return;
    await saveTestimonialAdmin(null, {
      customerName: testName.trim(),
      city: 'Manaus – AM',
      vehiclePurchased: testVehicle.trim() || undefined,
      quote: testQuote.trim(),
      approved: true,
    });
    setTestName('');
    setTestVehicle('');
    setTestQuote('');
    setMsg('Depoimento autorizado publicado na página inicial.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">Identidade visual, cores, legendas e loja</h2>
        <p className="text-xs text-[#A5A5A5] mt-1">
          Personalize logomarca, cor do painel, legendas, banner, vídeos e informações institucionais
          com aplicação imediata no site e no painel administrativo.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-royal-surface border border-royal-accent/60 text-xs text-royal-accent-light">
          {msg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-8">
        {/* 1. Logomarca e Cores do Painel */}
        <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#252525] pb-4">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-royal-accent" />
              <h3 className="text-base font-bold text-white">Logomarca e cores do painel</h3>
            </div>
            <button
              type="button"
              onClick={() =>
                previewColors({
                  panelAccentColor: DEFAULT_THEME_COLORS.accent,
                  panelAccentLightColor: DEFAULT_THEME_COLORS.accentLight,
                  panelBgColor: DEFAULT_THEME_COLORS.bg,
                  panelSurfaceColor: DEFAULT_THEME_COLORS.surface,
                })
              }
              className="inline-flex items-center gap-1.5 text-xs text-[#A5A5A5] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar cores originais
            </button>
          </div>

          {/* Logomarca */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-royal-bg border border-[#252525] rounded-xl p-4">
            <div className="lg:col-span-4 flex flex-col items-start gap-2">
              <span className="text-[11px] uppercase tracking-wider text-[#A5A5A5]">
                Prévia atual da logomarca
              </span>
              <div className="p-3 rounded-lg bg-royal-surface border border-[#252525]">
                <RoyalLogo logoUrl={form.logoUrl} />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light cursor-pointer">
                  <ImagePlus className="w-4 h-4" />
                  {uploadingAsset === 'logoUrl'
                    ? 'Enviando logo...'
                    : 'Mudar logomarca (armazenamento interno)'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingAsset === 'logoUrl'}
                    onChange={(e) => void handleAssetUpload('logoUrl', 'image', e.target.files)}
                    className="hidden"
                  />
                </label>

                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                    className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-[#A5A5A5] hover:text-white cursor-pointer"
                  >
                    Usar coroa R padrão
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#A5A5A5] mb-1">
                  Ou cole a URL da logomarca
                </label>
                <input
                  value={form.logoUrl || ''}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Paletas Prontas + Pickers */}
          <div className="space-y-4">
            <p className="text-xs font-semibold text-white">Paletas rápidas para o painel</p>
            <div className="flex flex-wrap gap-2.5">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    previewColors({
                      panelAccentColor: preset.accent,
                      panelAccentLightColor: preset.accentLight,
                      panelBgColor: preset.bg,
                      panelSurfaceColor: preset.surface,
                    })
                  }
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-royal-bg border border-[#252525] hover:border-royal-accent text-xs text-white cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: preset.accent }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="bg-royal-bg border border-[#252525] rounded-xl p-3 space-y-2">
                <label className="block text-xs text-[#A5A5A5]">Cor principal (botões/detalhes)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.panelAccentColor || DEFAULT_THEME_COLORS.accent}
                    onChange={(e) => previewColors({ panelAccentColor: e.target.value.toUpperCase() })}
                    className="w-9 h-9 rounded border border-[#252525] bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.panelAccentColor || DEFAULT_THEME_COLORS.accent}
                    onChange={(e) => previewColors({ panelAccentColor: e.target.value })}
                    className="flex-1 rounded-lg bg-royal-surface border border-[#252525] px-2.5 py-1.5 text-xs font-mono-tabular text-white"
                  />
                </div>
              </div>

              <div className="bg-royal-bg border border-[#252525] rounded-xl p-3 space-y-2">
                <label className="block text-xs text-[#A5A5A5]">Cor clara (realces e hover)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.panelAccentLightColor || DEFAULT_THEME_COLORS.accentLight}
                    onChange={(e) =>
                      previewColors({ panelAccentLightColor: e.target.value.toUpperCase() })
                    }
                    className="w-9 h-9 rounded border border-[#252525] bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.panelAccentLightColor || DEFAULT_THEME_COLORS.accentLight}
                    onChange={(e) => previewColors({ panelAccentLightColor: e.target.value })}
                    className="flex-1 rounded-lg bg-royal-surface border border-[#252525] px-2.5 py-1.5 text-xs font-mono-tabular text-white"
                  />
                </div>
              </div>

              <div className="bg-royal-bg border border-[#252525] rounded-xl p-3 space-y-2">
                <label className="block text-xs text-[#A5A5A5]">Cor do fundo principal</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.panelBgColor || DEFAULT_THEME_COLORS.bg}
                    onChange={(e) => previewColors({ panelBgColor: e.target.value.toUpperCase() })}
                    className="w-9 h-9 rounded border border-[#252525] bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.panelBgColor || DEFAULT_THEME_COLORS.bg}
                    onChange={(e) => previewColors({ panelBgColor: e.target.value })}
                    className="flex-1 rounded-lg bg-royal-surface border border-[#252525] px-2.5 py-1.5 text-xs font-mono-tabular text-white"
                  />
                </div>
              </div>

              <div className="bg-royal-bg border border-[#252525] rounded-xl p-3 space-y-2">
                <label className="block text-xs text-[#A5A5A5]">Cor dos painéis e cards</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.panelSurfaceColor || DEFAULT_THEME_COLORS.surface}
                    onChange={(e) =>
                      previewColors({ panelSurfaceColor: e.target.value.toUpperCase() })
                    }
                    className="w-9 h-9 rounded border border-[#252525] bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.panelSurfaceColor || DEFAULT_THEME_COLORS.surface}
                    onChange={(e) => previewColors({ panelSurfaceColor: e.target.value })}
                    className="flex-1 rounded-lg bg-royal-surface border border-[#252525] px-2.5 py-1.5 text-xs font-mono-tabular text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Legendas, Banners e Vídeos da Página Inicial */}
        <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-[#252525] pb-4">
            <Type className="w-5 h-5 text-royal-accent" />
            <h3 className="text-base font-bold text-white">
              Legendas do site, banner principal e mídia institucional
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">
                Legenda superior do banner (deixe vazio para usar nome/cidade/instagram)
              </label>
              <input
                value={form.heroBadge || ''}
                onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
                placeholder="Ex: Royal Car · Manaus, AM · @royalcar092"
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Título principal (Hero)</label>
              <input
                value={form.heroTitle || ''}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-[#A5A5A5] mb-1">Subtítulo do banner</label>
              <input
                value={form.heroSubtitle || ''}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Texto botão principal</label>
              <input
                value={form.heroPrimaryCta || ''}
                onChange={(e) => setForm({ ...form, heroPrimaryCta: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Texto botão secundário</label>
              <input
                value={form.heroSecondaryCta || ''}
                onChange={(e) => setForm({ ...form, heroSecondaryCta: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Legenda acima da vitrine</label>
              <input
                value={form.featuredBadge || ''}
                onChange={(e) => setForm({ ...form, featuredBadge: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Título da vitrine</label>
              <input
                value={form.featuredTitle || ''}
                onChange={(e) => setForm({ ...form, featuredTitle: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Título da chamada final</label>
              <input
                value={form.finalCtaTitle || ''}
                onChange={(e) => setForm({ ...form, finalCtaTitle: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Subtítulo da chamada final</label>
              <input
                value={form.finalCtaSubtitle || ''}
                onChange={(e) => setForm({ ...form, finalCtaSubtitle: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-[#A5A5A5] mb-1">Legenda institucional do rodapé</label>
              <input
                value={form.footerTagline || ''}
                onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Uploads de Banner, Vídeo da Loja e Imagem Quem Somos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-[#252525]">
            <div className="bg-royal-bg border border-[#252525] rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-white">Foto do Banner Principal</p>
              <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#252525]">
                <SafeImage
                  src={form.heroImageUrl || DEFAULT_STORE_SETTINGS.heroImageUrl}
                  alt="Banner Hero"
                  className="w-full h-full object-cover"
                />
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                {uploadingAsset === 'heroImageUrl' ? 'Enviando...' : 'Enviar foto do dispositivo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleAssetUpload('heroImageUrl', 'image', e.target.files)}
                  className="hidden"
                />
              </label>
              <input
                value={form.heroImageUrl || ''}
                onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
                placeholder="URL da foto do banner"
                className="w-full rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="bg-royal-bg border border-[#252525] rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-white">Foto Institucional (Quem Somos)</p>
              <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#252525]">
                <SafeImage
                  src={form.aboutImageUrl || DEFAULT_STORE_SETTINGS.aboutImageUrl}
                  alt="Quem Somos"
                  className="w-full h-full object-cover"
                />
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                {uploadingAsset === 'aboutImageUrl' ? 'Enviando...' : 'Enviar foto do dispositivo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleAssetUpload('aboutImageUrl', 'image', e.target.files)}
                  className="hidden"
                />
              </label>
              <input
                value={form.aboutImageUrl || ''}
                onChange={(e) => setForm({ ...form, aboutImageUrl: e.target.value })}
                placeholder="URL da foto Quem Somos"
                className="w-full rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="bg-royal-bg border border-[#252525] rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-royal-accent" />
                Vídeo Apresentação da Loja (opcional)
              </p>
              {form.heroVideoUrl ? (
                <VideoPlayer url={form.heroVideoUrl} title="Vídeo de apresentação" />
              ) : (
                <div className="aspect-[16/9] rounded-lg bg-royal-surface border border-dashed border-[#252525] flex items-center justify-center text-[11px] text-[#A5A5A5] p-3 text-center">
                  Envie um vídeo do seu celular/PC ou cole YouTube/Vimeo/MP4 para exibir na Home.
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light cursor-pointer">
                  <Film className="w-4 h-4" />
                  {uploadingAsset === 'heroVideoUrl' ? 'Enviando...' : 'Enviar vídeo interno'}
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={(e) => void handleAssetUpload('heroVideoUrl', 'video', e.target.files)}
                    className="hidden"
                  />
                </label>
                {form.heroVideoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, heroVideoUrl: '' })}
                    className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-red-400 cursor-pointer"
                  >
                    Remover vídeo
                  </button>
                )}
              </div>
              <input
                value={form.heroVideoUrl || ''}
                onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })}
                placeholder="URL do vídeo (YouTube, Vimeo ou MP4)"
                className="w-full rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </section>

        {/* 3. Dados comerciais e institucionais */}
        <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-5">
          <h3 className="text-base font-bold text-white border-b border-[#252525] pb-4">
            Dados comerciais, contato e institucionais
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Nome da loja *</label>
              <input
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">WhatsApp oficial (DDD + número)</label>
              <input
                placeholder="5592984901725"
                value={form.whatsapp || ''}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Telefone</label>
              <input
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Instagram</label>
              <input
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">E-mail comercial</label>
              <input
                type="email"
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Cidade / UF</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="col-span-2 rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  maxLength={2}
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
                  className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#A5A5A5] mb-1">Endereço completo</label>
              <input
                value={form.address || ''}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Horário de atendimento</label>
              <input
                value={form.businessHours || ''}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A5A5A5] mb-1">Título principal (Quem Somos)</label>
            <input
              value={form.aboutHeroTitle || ''}
              onChange={(e) => setForm({ ...form, aboutHeroTitle: e.target.value })}
              className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">História (Quem Somos)</label>
              <textarea
                rows={3}
                value={form.aboutHistory || ''}
                onChange={(e) => setForm({ ...form, aboutHistory: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Missão</label>
              <textarea
                rows={3}
                value={form.aboutMission || ''}
                onChange={(e) => setForm({ ...form, aboutMission: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Visão</label>
              <textarea
                rows={2}
                value={form.aboutVision || ''}
                onChange={(e) => setForm({ ...form, aboutVision: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Valores</label>
              <textarea
                rows={2}
                value={form.aboutValues || ''}
                onChange={(e) => setForm({ ...form, aboutValues: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Compromisso com clientes</label>
              <textarea
                rows={2}
                value={form.aboutCommitment || ''}
                onChange={(e) => setForm({ ...form, aboutCommitment: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Informações comerciais</label>
              <textarea
                rows={2}
                value={form.commercialInfo || ''}
                onChange={(e) => setForm({ ...form, commercialInfo: e.target.value })}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A5A5A5] mb-1">Política de Privacidade (LGPD)</label>
            <textarea
              rows={4}
              value={form.privacyPolicy || ''}
              onChange={(e) => setForm({ ...form, privacyPolicy: e.target.value })}
              className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Salvando no Firebase...' : 'Salvar tudo no site'}
          </button>
        </section>
      </form>

      {/* Serviços Editáveis */}
      <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Serviços da loja</h3>
          <button
            type="button"
            onClick={() => void handleAddService()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-royal-accent-light hover:border-royal-accent cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Adicionar serviço
          </button>
        </div>

        <div className="space-y-3">
          {adminServices.map((srv, idx) => (
            <div
              key={srv.id}
              className="bg-royal-bg border border-[#252525] rounded-xl p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={srv.title}
                  onChange={(e) => {
                    const next = [...adminServices];
                    next[idx] = { ...srv, title: e.target.value };
                    setAdminServices(next);
                  }}
                  className="rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
                />
                <input
                  value={srv.description}
                  onChange={(e) => {
                    const next = [...adminServices];
                    next[idx] = { ...srv, description: e.target.value };
                    setAdminServices(next);
                  }}
                  className="sm:col-span-2 rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-[#A5A5A5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={srv.active}
                    onChange={(e) => {
                      const next = [...adminServices];
                      next[idx] = { ...srv, active: e.target.checked };
                      setAdminServices(next);
                    }}
                    className="accent-royal-accent"
                  />
                  Ativo no site
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveService(srv)}
                    className="px-3 py-1.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
                  >
                    Salvar
                  </button>
                  <button
                    type="button"
                    aria-label={`Remover serviço ${srv.title}`}
                    onClick={async () => {
                      await deleteServiceAdmin(srv.id);
                      setAdminServices((prev) => prev.filter((s) => s.id !== srv.id));
                    }}
                    className="p-1.5 text-[#A5A5A5] hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Depoimento Autorizado */}
      <div className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-6">
        <form onSubmit={(e) => void handleAddTestimonial(e)} className="space-y-4">
          <h3 className="text-base font-bold text-white">Publicar depoimento autorizado de cliente</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Nome completo do cliente *"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Veículo negociado"
              value={testVehicle}
              onChange={(e) => setTestVehicle(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
          </div>
          <textarea
            required
            minLength={10}
            rows={2}
            placeholder="Depoimento autorizado pelo cliente *"
            value={testQuote}
            onChange={(e) => setTestQuote(e.target.value)}
            className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
          >
            Publicar depoimento
          </button>
        </form>

        {testimonials.length > 0 && (
          <div className="pt-4 border-t border-[#252525] space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A5A5A5]">
              Depoimentos publicados ({testimonials.length})
            </h4>
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-royal-bg border border-[#252525] text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {t.customerName} {t.vehiclePurchased ? `· ${t.vehiclePurchased}` : ''}
                  </p>
                  <p className="text-[#A5A5A5] truncate">{t.quote}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Excluir depoimento de ${t.customerName}`}
                  onClick={() => void deleteTestimonialAdmin(t.id)}
                  className="p-1.5 text-[#A5A5A5] hover:text-red-400 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
