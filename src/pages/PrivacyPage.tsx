import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';

export const PrivacyPage: React.FC = () => {
  const { settings } = useStore();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex items-center gap-3 border-b border-[#252525] pb-6">
        <ShieldCheck className="w-7 h-7 text-[#C9A24A]" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
            LGPD · Lei nº 13.709/2018
          </p>
          <h1 className="text-3xl font-bold text-white">Política de Privacidade</h1>
        </div>
      </div>

      <article className="bg-[#111111] border border-[#252525] rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-[#A5A5A5] leading-relaxed">
        <p className="whitespace-pre-line">{settings.privacyPolicy}</p>

        <div className="pt-4 border-t border-[#252525] space-y-2">
          <h2 className="text-base font-bold text-white">Seus direitos como titular de dados</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li>Confirmação e acesso aos dados armazenados na Área do Cliente.</li>
            <li>Correção de dados incompletos, inexatos ou desatualizados.</li>
            <li>Solicitação de exclusão de dados tratados com seu consentimento.</li>
            <li>Registro da finalidade, data e hora de cada consentimento fornecido.</li>
          </ul>
        </div>

        <div className="pt-2">
          <Link to="/cadastre-se" className="text-xs font-semibold text-[#E5C77D] underline">
            Acessar Área do Cliente para gerenciar meus dados
          </Link>
        </div>
      </article>
    </div>
  );
};
