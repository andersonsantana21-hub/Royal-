import React from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Car,
  Check,
  ClipboardCheck,
  Crown,
  Handshake,
  Landmark,
  MessageCircle,
  Repeat,
} from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { buildWhatsAppUrl } from '../utils/formatters';

function renderServiceIcon(name?: string) {
  const cls = 'w-6 h-6 text-[#C9A24A]';
  switch (name) {
    case 'BadgeCheck':
      return <BadgeCheck className={cls} />;
    case 'Repeat':
      return <Repeat className={cls} />;
    case 'Handshake':
      return <Handshake className={cls} />;
    case 'Landmark':
      return <Landmark className={cls} />;
    case 'ClipboardCheck':
      return <ClipboardCheck className={cls} />;
    case 'Crown':
      return <Crown className={cls} />;
    case 'Car':
    default:
      return <Car className={cls} />;
  }
}

export const ServicesPage: React.FC = () => {
  const { services, effectiveWhatsapp } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-3 border-b border-[#252525] pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
          Soluções Automotivas
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold text-white">Nossos serviços</h1>
        <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
          Da seleção do veículo à negociação final em Manaus, oferecemos modalidades completas
          para comprar, vender, repassar ou financiar com segurança.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, index) => {
          const message =
            service.whatsappTemplate ||
            `Olá, Royal Car Manaus! Gostaria de solicitar atendimento para o serviço: ${service.title}.`;
          const waHref = buildWhatsAppUrl(effectiveWhatsapp, message);

          return (
            <article
              key={service.id}
              className="bg-[#111111] border border-[#252525] rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-[#C9A24A]/50 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#080808] border border-[#252525] flex items-center justify-center">
                    {renderServiceIcon(service.iconName)}
                  </div>
                  <span className="text-xs font-mono-tabular text-[#A5A5A5]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-white">{service.title}</h2>
                  <p className="text-sm text-[#A5A5A5] mt-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {service.advantages && service.advantages.length > 0 && (
                  <ul className="space-y-2 pt-2 border-t border-[#252525]">
                    {service.advantages.map((adv) => (
                      <li key={adv} className="flex items-start gap-2 text-xs text-white/90">
                        <Check className="w-3.5 h-3.5 text-[#C9A24A] shrink-0 mt-0.5" />
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-[#C9A24A] text-[#080808] text-xs font-bold hover:bg-[#E5C77D] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Solicitar pelo WhatsApp
                </a>
              ) : (
                <Link
                  to={`/fale-conosco?assunto=${encodeURIComponent(service.title)}`}
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-[#C9A24A] text-[#080808] text-xs font-bold hover:bg-[#E5C77D] transition-colors"
                >
                  Solicitar atendimento
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
