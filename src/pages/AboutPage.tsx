import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl } from '../utils/formatters';

export const AboutPage: React.FC = () => {
  const { settings, effectiveWhatsapp } = useStore();
  const waUrl = buildWhatsAppUrl(
    effectiveWhatsapp,
    'Olá, Royal Car Manaus! Gostaria de conhecer melhor a loja e agendar um atendimento.'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-royal-accent">
            Quem Somos · {settings.storeName} Manaus
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
            {settings.aboutHeroTitle ||
              'Credibilidade e transparência em cada negociação automotiva.'}
          </h1>
          <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed whitespace-pre-line">
            {settings.aboutHistory}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/estoque"
              className="px-5 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold hover:bg-royal-accent-light transition-colors"
            >
              Conhecer nosso estoque
            </Link>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#252525] text-white text-sm font-semibold hover:border-royal-accent"
              >
                <MessageCircle className="w-4 h-4 text-royal-accent" />
                Falar com consultor
              </a>
            ) : (
              <Link
                to="/fale-conosco"
                className="px-5 py-3 rounded-lg border border-[#252525] text-white text-sm font-semibold hover:border-royal-accent"
              >
                Fale conosco
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#252525] min-h-[320px]">
          <SafeImage
            src={
              settings.aboutImageUrl ||
              '/src/assets/images/about_showroom_lounge_1796027692250.jpg'
            }
            alt={`Ambiente de atendimento ${settings.storeName} Manaus`}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Missão, Visão, Valores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A24A]">01. Missão</p>
          <h2 className="text-xl font-bold text-white">Nosso propósito</h2>
          <p className="text-sm text-[#A5A5A5] leading-relaxed whitespace-pre-line">
            {settings.aboutMission}
          </p>
        </section>

        <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A24A]">02. Visão</p>
          <h2 className="text-xl font-bold text-white">Onde queremos chegar</h2>
          <p className="text-sm text-[#A5A5A5] leading-relaxed whitespace-pre-line">
            {settings.aboutVision}
          </p>
        </section>

        <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A24A]">03. Valores</p>
          <h2 className="text-xl font-bold text-white">Princípios da operação</h2>
          <p className="text-sm text-[#A5A5A5] leading-relaxed whitespace-pre-line">
            {settings.aboutValues}
          </p>
        </section>
      </div>

      {/* Pilares de Atendimento */}
      <div className="rounded-2xl bg-[#111111] border border-[#252525] p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#C9A24A]" />
          <h3 className="text-base font-bold text-white">Procedência e conferência</h3>
          <p className="text-xs text-[#A5A5A5] leading-relaxed">
            Compromisso com informações reais de quilometragem, especificações técnicas e situação
            documental apresentada ao cliente.
          </p>
        </div>

        <div className="space-y-2">
          <CheckCircle2 className="w-6 h-6 text-[#C9A24A]" />
          <h3 className="text-base font-bold text-white">Compromisso com clientes</h3>
          <p className="text-xs text-[#A5A5A5] leading-relaxed whitespace-pre-line">
            {settings.aboutCommitment}
          </p>
        </div>

        <div className="space-y-2">
          <Award className="w-6 h-6 text-[#C9A24A]" />
          <h3 className="text-base font-bold text-white">Atendimento em Manaus</h3>
          <p className="text-xs text-[#A5A5A5] leading-relaxed">
            {settings.commercialInfo ||
              'Atendimento personalizado em Manaus – AM, com suporte digital e acompanhamento presencial.'}
            {settings.address ? ` Endereço: ${settings.address}.` : ''}
          </p>
        </div>
      </div>
    </div>
  );
};
