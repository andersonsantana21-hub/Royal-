import React, { useEffect, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  Film,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteCustomTabAdmin,
  saveCustomTabAdmin,
  subscribeAdminCustomTabs,
  uploadCustomTabMedia,
} from '../../services/firestoreService';
import type { CustomTab } from '../../types';
import { resolveVideoSource, slugifyTabTitle } from '../../utils/media';
import { SafeImage } from '../../components/SafeImage';
import { VideoPlayer } from '../../components/VideoPlayer';

export const AdminCustomTabsTab: React.FC = () => {
  const [tabs, setTabs] = useState<CustomTab[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [order, setOrder] = useState('1');
  const [showInMenu, setShowInMenu] = useState(true);
  const [active, setActive] = useState(true);

  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [videos, setVideos] = useState<string[]>([]);
  const [videoUrlInput, setVideoUrlInput] = useState('');

  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState<'image' | 'video' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeAdminCustomTabs(setTabs);
    return () => unsub();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setSubtitle('');
    setContent('');
    setCtaLabel('');
    setCtaUrl('');
    setOrder(String(tabs.length + 1));
    setShowInMenu(true);
    setActive(true);
    setPhotos([]);
    setPhotoUrlInput('');
    setVideos([]);
    setVideoUrlInput('');
    setErrorMsg(null);
  };

  const openEdit = (t: CustomTab) => {
    setEditingId(t.id);
    setTitle(t.title);
    setSlug(t.slug);
    setSubtitle(t.subtitle || '');
    setContent(t.content);
    setCtaLabel(t.ctaLabel || '');
    setCtaUrl(t.ctaUrl || '');
    setOrder(String(t.order ?? 1));
    setShowInMenu(t.showInMenu);
    setActive(t.active);
    setPhotos(t.photos || []);
    setVideos(t.videos || []);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleUploadMedia = async (kind: 'image' | 'video', files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingMedia(kind);
    setErrorMsg(null);
    const targetId = editingId || `tab_${Date.now()}`;
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadCustomTabMedia(targetId, file, kind);
        urls.push(url);
      }
      if (kind === 'image') {
        setPhotos((prev) => [...prev, ...urls].slice(0, 10));
      } else {
        setVideos((prev) => [...prev, ...urls].slice(0, 4));
      }
      setFeedback('Mídia carregada do armazenamento interno.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar arquivo.');
    } finally {
      setUploadingMedia(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);

    if (!title.trim() || title.trim().length < 2) {
      setErrorMsg('Informe um título com pelo menos 2 caracteres.');
      return;
    }

    const cleanSlug = slugifyTabTitle(slug || title);
    if (!cleanSlug || cleanSlug.length < 2) {
      setErrorMsg('Informe um identificador (slug) válido.');
      return;
    }

    setSaving(true);
    try {
      await saveCustomTabAdmin(editingId, {
        title: title.trim(),
        slug: cleanSlug,
        subtitle: subtitle.trim(),
        content: content.trim() || subtitle.trim() || title.trim(),
        photos,
        videos,
        ctaLabel: ctaLabel.trim(),
        ctaUrl: ctaUrl.trim(),
        showInMenu,
        order: Number(order) || 1,
        active,
      });
      setFeedback(`Aba "${title.trim()}" salva e publicada no site!`);
      setShowForm(false);
      resetForm();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar aba personalizada.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Novas abas e páginas informativas</h2>
          <p className="text-xs text-[#A5A5A5] mt-1">
            Crie novas abas no menu principal do site com textos, galeria de fotos e vídeos
            personalizados.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Criar nova aba
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-royal-surface border border-royal-accent/50 text-xs text-royal-accent-light">
          {feedback}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#252525] pb-4">
            <h3 className="text-lg font-bold text-white">
              {editingId ? 'Editar aba personalizada' : 'Nova aba no site'}
            </h3>
            <button
              type="button"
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Nome da aba no menu *</label>
              <input
                required
                placeholder="Ex: Blindados, Pós-Venda, Garantia"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!editingId) {
                    setSlug(slugifyTabTitle(val));
                  }
                }}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">
                Endereço da página (/pagina/...) *
              </label>
              <input
                required
                placeholder="ex: garantia-estendida"
                value={slug}
                onChange={(e) => setSlug(slugifyTabTitle(e.target.value))}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs font-mono-tabular text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Ordem de exibição</label>
              <input
                type="number"
                min={0}
                max={100}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs text-[#A5A5A5] mb-1">Subtítulo / Legenda</label>
              <input
                placeholder="Resumo exibido abaixo do título na página"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs text-[#A5A5A5] mb-1">Conteúdo informativo *</label>
              <textarea
                required
                rows={6}
                placeholder="Escreva todas as informações, benefícios, regras ou detalhes da nova aba..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Texto do botão (opcional)</label>
              <input
                placeholder="Ex: Falar com consultor"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-[#A5A5A5] mb-1">
                Destino do botão (ex: /fale-conosco ou https://...)
              </label>
              <input
                placeholder="/fale-conosco"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={showInMenu}
                onChange={(e) => setShowInMenu(e.target.checked)}
                className="accent-royal-accent"
              />
              Exibir no menu superior do site
            </label>
            <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="accent-royal-accent"
              />
              Página ativa (pública)
            </label>
          </div>

          {/* Fotos da aba */}
          <div className="space-y-3 border-t border-[#252525] pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent">
              Fotos da página ({photos.length}/10)
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-royal-bg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                {uploadingMedia === 'image' ? 'Enviando...' : 'Adicionar fotos do armazenamento interno'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingMedia !== null}
                  onChange={(e) => void handleUploadMedia('image', e.target.files)}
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
                      setPhotos((p) => [...p, photoUrlInput.trim()].slice(0, 10));
                      setPhotoUrlInput('');
                    }
                  }}
                  className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-royal-accent-light cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {photos.map((pUrl, idx) => (
                  <div
                    key={`${pUrl}-${idx}`}
                    className="rounded-lg overflow-hidden border border-[#252525] bg-royal-bg"
                  >
                    <SafeImage
                      src={pUrl}
                      alt={`Foto ${idx + 1}`}
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      className="w-full py-1 text-[10px] text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Vídeos da aba */}
          <div className="space-y-3 border-t border-[#252525] pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal-accent">
              Vídeos da página ({videos.length}/4)
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-royal-bg border border-royal-accent/50 text-xs font-semibold text-royal-accent-light cursor-pointer">
                <Film className="w-4 h-4" />
                {uploadingMedia === 'video' ? 'Enviando...' : 'Adicionar vídeo do armazenamento interno'}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  multiple
                  disabled={uploadingMedia !== null}
                  onChange={(e) => void handleUploadMedia('video', e.target.files)}
                  className="hidden"
                />
              </label>
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <input
                  type="url"
                  placeholder="Ou cole URL (YouTube, Vimeo ou MP4)..."
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  className="flex-1 rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const candidate = videoUrlInput.trim();
                    if (!candidate) return;
                    if (resolveVideoSource(candidate).kind === 'invalid') {
                      setErrorMsg('Informe um link válido do YouTube, Vimeo ou MP4.');
                      return;
                    }
                    setVideos((p) => [...p, candidate].slice(0, 4));
                    setVideoUrlInput('');
                  }}
                  className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-royal-accent-light cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {videos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {videos.map((vUrl, idx) => (
                  <div
                    key={`${vUrl}-${idx}`}
                    className="p-2.5 rounded-xl bg-royal-bg border border-[#252525] space-y-2"
                  >
                    <VideoPlayer url={vUrl} title={`Vídeo da aba ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      Remover vídeo
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#252525]">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-[#252525] text-xs text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Salvar aba'}
            </button>
          </div>
        </form>
      )}

      {/* Lista de abas personalizadas */}
      {tabs.length === 0 ? (
        <div className="rounded-2xl bg-royal-surface border border-[#252525] p-10 text-center text-sm text-[#A5A5A5]">
          Nenhuma aba adicional criada ainda. Clique em "Criar nova aba" para adicionar páginas de
          garantia, blindados, consórcio, feirões ou informativos no menu do site.
        </div>
      ) : (
        <div className="space-y-3">
          {tabs.map((t) => (
            <div
              key={t.id}
              className="bg-royal-surface border border-[#252525] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span
                    className={`font-semibold ${
                      t.active ? 'text-royal-accent' : 'text-[#A5A5A5]'
                    }`}
                  >
                    {t.active ? 'Ativa no site' : 'Oculta'}
                  </span>
                  <span className="text-[#A5A5A5]">· Ordem #{t.order}</span>
                  {t.showInMenu && <span className="text-[#A5A5A5]">· Visível no menu</span>}
                  <span className="font-mono-tabular text-[#A5A5A5]">/pagina/{t.slug}</span>
                </div>
                <h3 className="text-base font-bold text-white">{t.title}</h3>
                {t.subtitle && <p className="text-xs text-[#A5A5A5]">{t.subtitle}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {t.active && (
                  <a
                    href={`/pagina/${t.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#252525] text-xs text-royal-accent-light hover:border-royal-accent"
                  >
                    Abrir
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#252525] text-xs font-medium text-white hover:border-royal-accent cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>

                {confirmDeleteId === t.id ? (
                  <div className="inline-flex items-center gap-1.5 bg-red-950/60 border border-red-700 rounded-lg px-2 py-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCustomTabAdmin(t.id);
                        setConfirmDeleteId(null);
                        setFeedback(`Aba "${t.title}" excluída.`);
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
                    aria-label={`Excluir aba ${t.title}`}
                    onClick={() => setConfirmDeleteId(t.id)}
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
