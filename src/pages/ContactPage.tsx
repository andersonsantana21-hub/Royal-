import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { createLead } from '../services/firestoreService';
import { buildWhatsAppUrl, generateProposalProtocol } from '../utils/formatters';
import { validateLeadForm } from '../utils/validators';

const CHANNELS = [
  {
    key: 'vender',
    title: 'Quero vender meu carro',
    desc: 'Solicite avaliação rápida e negociação segura em Manaus.',
    template: 'Olá, Royal Car! Quero vender meu carro e gostaria de solicitar uma avaliação.',
  },
  {
    key: 'anunciar',
    title: 'Quero anunciar meu veículo',
    desc: 'Intermediação profissional para venda do seu automóvel.',
    template: 'Olá, Royal Car! Quero anunciar meu veículo por meio de intermediação.',
  },
  {
    key: 'repasse',
    title: 'Quero fazer um repasse',
    desc: 'Condições comerciais diretas para oportunidades de repasse.',
    template: 'Olá, Royal Car! Tenho interesse em negociar repasse de veículos.',
  },
];

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const { settings, effectiveWhatsapp } = useStore();

  const initialAssunto = searchParams.get('assunto') || 'Atendimento geral';

  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [subject, setSubject] = useState(initialAssunto);
  const [notes, setNotes] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [protocol, setProtocol] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadForm({ name, email, phone, lgpdConsent });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const code = generateProposalProtocol();
      const leadType =
        subject.toLowerCase().includes('vend') || subject.toLowerCase().includes('repass')
          ? 'venda_repasse'
          : 'contato';
      await createLead({
        protocol: code,
        userId: user?.uid ?? null,
        type: leadType,
        name,
        email,
        phone,
        notes: `Assunto: ${subject}\n${notes}`.trim(),
        origin: `Fale Conosco (${subject})`,
        lgpdPurpose: `Atendimento via Fale Conosco (${code})`,
      });
      setProtocol(code);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-3 border-b border-[#252525] pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
          Canais de Atendimento
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold text-white">Fale conosco</h1>
        <p className="text-sm sm:text-base text-[#A5A5A5]">
          Escolha o canal comercial adequado ou envie sua mensagem diretamente para nossa equipe em
          Manaus.
        </p>
      </div>

      {/* Canais dedicados */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CHANNELS.map((ch) => {
          const url = buildWhatsAppUrl(effectiveWhatsapp, ch.template);
          return (
            <div
              key={ch.key}
              className="bg-[#111111] border border-[#252525] rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="text-lg font-bold text-white">{ch.title}</h2>
                <p className="text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">{ch.desc}</p>
              </div>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#C9A24A] text-[#080808] text-xs font-bold hover:bg-[#E5C77D]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Iniciar no WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setSubject(ch.title)}
                  className="py-2.5 px-4 rounded-lg border border-[#252525] text-xs font-semibold text-[#E5C77D] hover:border-[#C9A24A] cursor-pointer"
                >
                  Selecionar no formulário
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5 bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-5">
          <h2 className="text-xl font-bold text-white">Informações da loja</h2>
          <div className="space-y-4 text-sm text-[#A5A5A5]">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C9A24A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">
                  {settings.city} – {settings.state}, Brasil
                </p>
                <p className="text-xs mt-0.5">
                  {settings.address || 'Endereço editável no Painel Administrativo.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#C9A24A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Horário de atendimento</p>
                <p className="text-xs mt-0.5">{settings.businessHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Instagram className="w-5 h-5 text-[#C9A24A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Instagram oficial</p>
                <p className="text-xs mt-0.5">{settings.instagram}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-[#111111] border border-[#252525] rounded-2xl p-6 sm:p-8">
          {protocol ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-5 rounded-xl bg-[#080808] border border-[#C9A24A]/50">
                <CheckCircle2 className="w-6 h-6 text-[#C9A24A] shrink-0" />
                <div>
                  <h3 className="text-base font-bold text-white">Contato registrado com sucesso</h3>
                  <p className="text-sm text-[#A5A5A5] mt-1">
                    Protocolo: <span className="font-mono-tabular text-[#E5C77D]">{protocol}</span>.
                    Nossa equipe responderá em breve.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProtocol(null)}
                className="px-4 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-white cursor-pointer"
              >
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
              <h2 className="text-xl font-bold text-white">Enviar mensagem</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="cnt-name" className="block text-xs text-[#A5A5A5] mb-1">
                    Nome completo *
                  </label>
                  <input
                    id="cnt-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white"
                  />
                  {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="cnt-email" className="block text-xs text-[#A5A5A5] mb-1">
                    E-mail *
                  </label>
                  <input
                    id="cnt-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white"
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="cnt-phone" className="block text-xs text-[#A5A5A5] mb-1">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white"
                  />
                  {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cnt-subj" className="block text-xs text-[#A5A5A5] mb-1">
                    Assunto
                  </label>
                  <input
                    id="cnt-subj"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cnt-notes" className="block text-xs text-[#A5A5A5] mb-1">
                    Mensagem / Detalhes do veículo
                  </label>
                  <textarea
                    id="cnt-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#A5A5A5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={lgpdConsent}
                  onChange={(e) => setLgpdConsent(e.target.checked)}
                  className="mt-0.5 accent-[#C9A24A]"
                />
                <span>
                  Concordo com o tratamento dos meus dados conforme a{' '}
                  <Link to="/privacidade" className="text-[#E5C77D] underline">
                    Política de Privacidade (LGPD)
                  </Link>
                  . *
                </span>
              </label>
              {errors.lgpdConsent && (
                <p className="text-xs text-red-400">{errors.lgpdConsent}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold hover:bg-[#E5C77D] cursor-pointer"
              >
                {submitting ? 'ENVIANDO...' : 'ENVIAR MENSAGEM'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
