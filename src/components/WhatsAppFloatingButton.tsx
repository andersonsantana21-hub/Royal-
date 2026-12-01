import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { buildWhatsAppUrl } from '../utils/formatters';

export const WhatsAppFloatingButton: React.FC = () => {
  const { effectiveWhatsapp } = useStore();
  const waHref = buildWhatsAppUrl(
    effectiveWhatsapp,
    'Olá, Royal Car Manaus! Vim pelo site e gostaria de falar com um consultor.'
  );

  if (waHref) {
    return (
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com a Royal Car pelo WhatsApp"
        className="fixed bottom-16 right-4 z-30 inline-flex items-center justify-center w-11 h-10 rounded-xl bg-[#C9A24A] text-[#080808] shadow-xl hover:bg-[#E5C77D] transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    );
  }

  return (
    <Link
      to="/fale-conosco"
      aria-label="Falar com a Royal Car"
      className="fixed bottom-16 right-4 z-30 inline-flex items-center justify-center w-11 h-10 rounded-xl bg-[#C9A24A] text-[#080808] shadow-xl hover:bg-[#E5C77D] transition-colors"
    >
      <MessageCircle className="w-5 h-5" />
    </Link>
  );
};
