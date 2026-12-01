import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import type { Vehicle } from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { InterestProposalModal } from '../components/InterestProposalModal';
import { SafeImage } from '../components/SafeImage';
import { VideoPlayer } from '../components/VideoPlayer';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { buildWhatsAppUrl } from '../utils/formatters';

const FAQ_ITEMS = [
  {
    q: 'Como funciona o envio de proposta pelo site?',
    a: 'Ao escolher um veículo disponível e clicar em "Tenho Interesse", você preenche seus dados e forma de pagamento pretendida. O sistema gera um protocolo exclusivo, registra sua solicitação com segurança e prepara a mensagem para envio direto ao WhatsApp da Royal Car.',
  },
  {
    q: 'A simulação de financiamento online aprova crédito automaticamente?',
    a: 'Não. A calculadora disponível na aba Financiamento tem caráter estritamente ilustrativo. Condições reais, taxas e aprovação dependem da análise bancária vigente e do perfil cadastrado junto ao consultor.',
  },
  {
    q: 'Posso vender ou deixar meu veículo para repasse ou intermediação?',
    a: 'Sim. Trabalhamos com compra, venda, repasse e intermediação automotiva em Manaus. Você pode solicitar uma avaliação pela aba Fale Conosco ou Nossos Serviços.',
  },
  {
    q: 'Como sei que um veículo anunciado realmente está disponível?',
    a: 'Nosso estoque público exibe apenas veículos com status ativo de disponibilidade no sistema. Veículos vendidos ou reservados são removidos automaticamente da vitrine disponível.',
  },
];

export const HomePage: React.FC = () => {
  const { vehicles, loadingVehicles, settings, testimonials, effectiveWhatsapp } = useStore();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredVehicles = useMemo(
    () => vehicles.filter((v) => v.featured).slice(0, 3),
    [vehicles]
  );
  const promoVehicles = useMemo(
    () =>
      vehicles
        .filter((v) => v.isPromo && typeof v.promoPrice === 'number' && v.promoPrice < v.price)
        .slice(0, 3),
    [vehicles]
  );
  const recentVehicles = useMemo(() => vehicles.slice(0, 6), [vehicles]);

  const consultorUrl = buildWhatsAppUrl(
    effectiveWhatsapp,
    'Olá, Royal Car Manaus! Gostaria de falar com um consultor sobre os veículos disponíveis.'
  );

  const heroBadgeText =
    settings.heroBadge?.trim() ||
    `${settings.storeName} · ${settings.city}, ${settings.state} · ${settings.instagram}`;

  return (
    <div>
      {/* 1. Banner Principal */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center border-b border-[#252525] overflow-hidden">
        <SafeImage
          src={settings.heroImageUrl || '/src/assets/images/hero_royal_showroom_1796027692259.jpg'}
          alt={`Showroom ${settings.storeName} Manaus`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-royal-bg via-royal-bg/88 to-royal-bg/60" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20 w-full">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-royal-accent">
              {heroBadgeText}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] tracking-tight">
              {settings.heroTitle || 'O carro ideal para você está aqui.'}
            </h1>
            <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed max-w-xl">
              {settings.heroSubtitle ||
                'Qualidade, confiança e garantia para sua próxima conquista.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/estoque"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold tracking-wide hover:bg-royal-accent-light transition-colors whitespace-nowrap"
              >
                {settings.heroPrimaryCta || 'VER NOSSO ESTOQUE'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {consultorUrl ? (
                <a
                  href={consultorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#252525] bg-royal-surface/90 text-white text-sm font-semibold tracking-wide hover:border-royal-accent hover:text-royal-accent-light transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  {settings.heroSecondaryCta || 'FALAR COM UM CONSULTOR'}
                </a>
              ) : (
                <Link
                  to="/fale-conosco"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#252525] bg-royal-surface/90 text-white text-sm font-semibold tracking-wide hover:border-royal-accent hover:text-royal-accent-light transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  {settings.heroSecondaryCta || 'FALAR COM UM CONSULTOR'}
                </Link>
              )}
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </section>

      {/* Vídeo institucional opcional cadastrado pelo Administrador */}
      {settings.heroVideoUrl && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
          <div className="rounded-2xl bg-royal-surface border border-[#252525] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
                Conheça a {settings.storeName}
              </p>
              <h2 className="text-2xl font-bold text-white">
                Apresentação do showroom e atendimento
              </h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                {settings.commercialInfo ||
                  'Atendimento consultivo e transparência comercial em Manaus.'}
              </p>
            </div>
            <div className="lg:col-span-7">
              <VideoPlayer
                url={settings.heroVideoUrl}
                title={`Vídeo institucional ${settings.storeName}`}
              />
            </div>
          </div>
        </section>
      )}

      {/* 2. Veículos em Destaque / Últimos Cadastrados */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#252525] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
              {settings.featuredBadge || 'Vitrine Atualizada'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {featuredVehicles.length > 0
                ? settings.featuredTitle || 'Veículos em destaque'
                : 'Nosso estoque disponível'}
            </h2>
          </div>
          <Link
            to="/estoque"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-accent-light hover:text-white transition-colors whitespace-nowrap"
          >
            Explorar estoque completo
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingVehicles ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[420px] rounded-xl bg-royal-surface border border-[#252525] animate-pulse"
              />
            ))}
          </div>
        ) : recentVehicles.length === 0 ? (
          <div className="rounded-2xl bg-royal-surface border border-[#252525] p-10 text-center space-y-4">
            <h3 className="text-xl font-semibold text-white">
              Estoque em atualização em tempo real
            </h3>
            <p className="text-sm text-[#A5A5A5] max-w-xl mx-auto leading-relaxed">
              No momento não há veículos publicados como disponíveis. Novos automóveis cadastrados
              pela equipe no painel administrativo aparecem aqui automaticamente.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/fale-conosco"
                className="px-5 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light transition-colors"
              >
                Solicitar busca personalizada
              </Link>
              <Link
                to="/servicos"
                className="px-5 py-2.5 rounded-lg border border-[#252525] text-white text-xs font-semibold hover:border-royal-accent transition-colors"
              >
                Conhecer serviços
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-14">
            {featuredVehicles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredVehicles.map((v) => (
                  <VehicleCard key={v.id} vehicle={v} onInterest={setSelectedVehicle} />
                ))}
              </div>
            )}

            {promoVehicles.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#252525] pb-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">Ofertas especiais</h3>
                  <Link
                    to="/estoque?promo=1"
                    className="text-xs font-semibold text-royal-accent-light hover:underline"
                  >
                    Ver todas as ofertas
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {promoVehicles.map((v) => (
                    <VehicleCard key={v.id} vehicle={v} onInterest={setSelectedVehicle} />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Últimos veículos cadastrados
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentVehicles.map((v) => (
                  <VehicleCard key={v.id} vehicle={v} onInterest={setSelectedVehicle} />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Compra, Venda, Repasse & Financiamento */}
      <section className="bg-royal-surface border-y border-[#252525]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="rounded-2xl bg-royal-bg border border-[#252525] p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
                01. Compra, Venda e Repasse
              </p>
              <h2 className="text-2xl font-bold text-white">
                Negocie seu veículo com segurança em Manaus
              </h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                Atuamos com venda direta, avaliação justa para compra, intermediação automotiva e
                oportunidades de repasse com total clareza documental.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/fale-conosco?assunto=vender"
                className="px-5 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light transition-colors"
              >
                Quero vender meu carro
              </Link>
              <Link
                to="/servicos"
                className="px-5 py-2.5 rounded-lg border border-[#252525] text-white text-xs font-semibold hover:border-royal-accent transition-colors"
              >
                Ver todos os serviços
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-royal-bg border border-[#252525] p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
                02. Planejamento e Financiamento
              </p>
              <h2 className="text-2xl font-bold text-white">
                Simule cenários ilustrativos antes de fechar negócio
              </h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                Utilize nossa calculadora ilustrativa para estimar entrada e prazos e envie sua
                solicitação de análise comercial diretamente para nossa equipe.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/financiamento"
                className="px-5 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light transition-colors"
              >
                Simular financiamento
              </Link>
              <Link
                to="/fale-conosco?assunto=repasse"
                className="px-5 py-2.5 rounded-lg border border-[#252525] text-white text-xs font-semibold hover:border-royal-accent transition-colors"
              >
                Quero fazer um repasse
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Diferenciais + Sobre o Showroom */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#252525] min-h-[300px]">
            <SafeImage
              src={
                settings.aboutImageUrl ||
                '/src/assets/images/about_showroom_lounge_1796027692250.jpg'
              }
              alt={`Atendimento exclusivo ${settings.storeName} Manaus`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
                Diferenciais {settings.storeName}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                Atendimento consultivo e transparência do primeiro contato à entrega
              </h2>
            </div>

            <div className="divide-y divide-[#252525] border-y border-[#252525]">
              <div className="py-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-royal-accent shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Procedência e clareza</h3>
                  <p className="text-xs text-[#A5A5A5] mt-1 leading-relaxed">
                    Apresentação objetiva de quilometragem, especificações e condições comerciais de
                    cada veículo cadastrado.
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-royal-accent shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Atendimento digital com Royal IA e WhatsApp
                  </h3>
                  <p className="text-xs text-[#A5A5A5] mt-1 leading-relaxed">
                    Consulte o estoque em tempo real, gere propostas com protocolo e fale
                    diretamente com consultores em Manaus.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <Link
                to="/quem-somos"
                className="inline-flex items-center gap-2 text-sm font-semibold text-royal-accent-light hover:text-white transition-colors"
              >
                Conheça a história e os valores da {settings.storeName}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Depoimentos Autorizados */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="border-b border-[#252525] pb-4 mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
            Clientes {settings.storeName}
          </p>
          <h2 className="text-2xl font-bold text-white mt-1">Depoimentos autorizados</h2>
        </div>

        {testimonials.length === 0 ? (
          <div className="rounded-xl bg-royal-surface border border-[#252525] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                Compromisso com experiências reais
              </h3>
              <p className="text-sm text-[#A5A5A5] mt-1">
                Exibimos exclusivamente depoimentos reais autorizados por clientes atendidos pela{' '}
                {settings.storeName} Manaus.
              </p>
            </div>
            <Link
              to="/fale-conosco"
              className="px-4 py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-royal-accent-light hover:border-royal-accent whitespace-nowrap"
            >
              Enviar avaliação
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="rounded-xl bg-royal-surface border border-[#252525] p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-white/90 leading-relaxed">“{t.quote}”</p>
                <footer className="pt-3 border-t border-[#252525] text-xs text-[#A5A5A5]">
                  <span className="font-semibold text-white">{t.customerName}</span>
                  {t.vehiclePurchased ? ` · ${t.vehiclePurchased}` : ''}
                  {t.city ? ` · ${t.city}` : ''}
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {/* 6. Perguntas Frequentes */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
            Dúvidas Comuns
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Perguntas frequentes
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl bg-royal-surface border border-[#252525] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold text-white hover:text-royal-accent-light transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-royal-accent' : 'text-[#A5A5A5]'
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#A5A5A5] leading-relaxed border-t border-[#252525]/70 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Chamada Final */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="rounded-2xl bg-royal-surface border border-[#252525] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {settings.finalCtaTitle || 'Pronto para encontrar o seu próximo veículo em Manaus?'}
            </h2>
            <p className="text-sm text-[#A5A5A5]">
              {settings.finalCtaSubtitle ||
                'Fale com a equipe da Royal Car para agendar visita, enviar proposta ou avaliar seu seminovo.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/estoque"
              className="px-5 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold hover:bg-royal-accent-light transition-colors"
            >
              Ver estoque
            </Link>
            <Link
              to="/fale-conosco"
              className="px-5 py-3 rounded-lg border border-[#252525] text-white text-sm font-semibold hover:border-royal-accent transition-colors"
            >
              Fale conosco
            </Link>
          </div>
        </div>
      </section>

      <InterestProposalModal
        vehicle={selectedVehicle}
        open={Boolean(selectedVehicle)}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
};
