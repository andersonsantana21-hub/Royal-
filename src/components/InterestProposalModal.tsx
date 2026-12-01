import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, MessageCircle, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { createLead } from '../services/firestoreService';
import type { Vehicle } from '../types';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  formatProposalWhatsAppMessage,
  generateProposalProtocol,
  getEffectivePrice,
  getVehicleDisplayName,
} from '../utils/formatters';
import { validateLeadForm } from '../utils/validators';

interface InterestProposalModalProps {
  vehicle: Vehicle | null;
  open: boolean;
  onClose: () => void;
}

const PAYMENT_OPTIONS = [
  'Compra à vista',
  'Financiamento',
  'Financiamento com entrada',
  'Financiamento sem entrada',
  'Ainda estou avaliando',
];

export const InterestProposalModal: React.FC<InterestProposalModalProps> = ({
  vehicle,
  open,
  onClose,
}) => {
  const { user, profile } = useAuth();
  const { effectiveWhatsapp } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Manaus');
  const [state, setState] = useState('AM');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);
  const [downPayment, setDownPayment] = useState('');
  const [desiredInstallment, setDesiredInstallment] = useState('');
  const [desiredTermMonths, setDesiredTermMonths] = useState('48');
  const [bestContactTime, setBestContactTime] = useState('Horário comercial');
  const [notes, setNotes] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completed, setCompleted] = useState<{
    protocol: string;
    message: string;
    whatsappUrl: string | null;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setName((prev) => prev || profile?.name || user?.displayName || '');
      setEmail((prev) => prev || profile?.email || user?.email || '');
      setPhone((prev) => prev || profile?.phone || '');
      setCity((prev) => prev || profile?.city || 'Manaus');
      setState((prev) => prev || profile?.state || 'AM');
      setErrors({});
      setSubmitError(null);
      setCompleted(null);
      setCopied(false);
    }
  }, [open, profile, user]);

  if (!open || !vehicle) return null;

  const vehicleName = getVehicleDisplayName(vehicle);
  const effectivePrice = getEffectivePrice(vehicle);
  const vehiclePriceFormatted = formatCurrencyBRL(effectivePrice);
  const vehicleYear = `${vehicle.yearFab}/${vehicle.yearModel}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateLeadForm({
      name,
      email,
      phone,
      lgpdConsent,
      paymentMethod,
      downPayment,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const protocol = generateProposalProtocol();
      const downPaymentNum =
        paymentMethod === 'Financiamento com entrada' && downPayment
          ? Number(downPayment)
          : null;
      const installmentNum = desiredInstallment ? Number(desiredInstallment) : null;
      const termNum = desiredTermMonths ? Number(desiredTermMonths) : null;

      await createLead({
        protocol,
        userId: user?.uid ?? null,
        type: 'proposta_veiculo',
        name,
        email,
        phone,
        city,
        state,
        vehicleId: vehicle.id,
        vehicleTitle: vehicleName,
        vehiclePrice: effectivePrice,
        paymentMethod,
        downPayment: downPaymentNum,
        desiredInstallment: installmentNum,
        desiredTermMonths: termNum,
        bestContactTime,
        notes,
        origin: 'Formulário Tenho Interesse',
        lgpdPurpose: `Proposta comercial para o veículo ${vehicleName} (${protocol})`,
      });

      const message = formatProposalWhatsAppMessage({
        name,
        phone,
        email,
        vehicleLabel: vehicleName,
        vehicleYear,
        vehiclePrice: vehiclePriceFormatted,
        paymentMethod,
        downPayment: downPaymentNum,
        desiredInstallment: installmentNum,
        protocol,
        notes,
      });

      const whatsappUrl = buildWhatsAppUrl(effectiveWhatsapp, message);

      setCompleted({ protocol, message, whatsappUrl });
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar sua proposta. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!completed) return;
    try {
      await navigator.clipboard.writeText(completed.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-modal-title"
        className="w-full max-w-2xl bg-[#111111] border border-[#252525] rounded-2xl overflow-hidden my-8"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#252525]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#C9A24A]">
              Proposta Comercial
            </p>
            <h2 id="proposal-modal-title" className="text-lg font-semibold text-white">
              {vehicleName} · {vehiclePriceFormatted}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar formulário de interesse"
            onClick={onClose}
            className="p-2 text-[#A5A5A5] hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {completed ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#0B0B0B] border border-[#C9A24A]/40">
              <CheckCircle2 className="w-6 h-6 text-[#C9A24A] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-white">
                  Proposta registrada com sucesso
                </h3>
                <p className="text-sm text-[#A5A5A5] mt-1">
                  Protocolo gerado:{' '}
                  <span className="font-mono-tabular text-[#E5C77D] font-semibold">
                    {completed.protocol}
                  </span>
                  . Confira a mensagem abaixo e confirme o envio para nossa equipe.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A5A5A5] mb-2">
                Resumo da proposta pronta para envio:
              </label>
              <pre className="whitespace-pre-wrap text-xs text-white/90 bg-[#080808] border border-[#252525] rounded-xl p-4 font-sans leading-relaxed max-h-60 overflow-y-auto">
                {completed.message}
              </pre>
            </div>

            {!completed.whatsappUrl && (
              <p className="text-xs text-[#E5C77D] bg-[#1A160C] border border-[#C9A24A]/30 rounded-lg p-3">
                O canal direto de WhatsApp ainda não foi configurado no painel administrativo. Seu
                cadastro já foi registrado com segurança; copie a proposta abaixo ou utilize a aba
                Fale Conosco.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {completed.whatsappUrl && (
                <a
                  href={completed.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-semibold hover:bg-[#E5C77D] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  CONFIRMAR ENVIO NO WHATSAPP
                </a>
              )}
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#252525] text-white text-sm font-semibold hover:border-[#C9A24A] transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Proposta copiada!' : 'Copiar proposta'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-5" noValidate>
            {submitError && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-200">
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="prop-name" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                  Nome completo *
                </label>
                <input
                  id="prop-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="prop-email" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                  E-mail *
                </label>
                <input
                  id="prop-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
                {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="prop-phone" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                  Telefone / WhatsApp *
                </label>
                <input
                  id="prop-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(92) 99999-9999"
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
                {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="prop-city" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                  Cidade
                </label>
                <input
                  id="prop-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
              </div>

              <div>
                <label htmlFor="prop-state" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                  Estado (UF)
                </label>
                <input
                  id="prop-state"
                  type="text"
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#252525] space-y-4">
              <div>
                <label
                  htmlFor="prop-payment"
                  className="block text-xs font-medium text-[#A5A5A5] mb-1.5"
                >
                  Como deseja adquirir este veículo?
                </label>
                <select
                  id="prop-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                >
                  {PAYMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {paymentMethod === 'Financiamento com entrada' && (
                  <div>
                    <label
                      htmlFor="prop-down"
                      className="block text-xs font-medium text-[#A5A5A5] mb-1.5"
                    >
                      Valor disponível de entrada (R$)
                    </label>
                    <input
                      id="prop-down"
                      type="number"
                      min={0}
                      value={downPayment}
                      onChange={(e) => setDownPayment(e.target.value)}
                      placeholder="Ex: 35000"
                      className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                    />
                    {errors.downPayment && (
                      <p className="text-xs text-red-400 mt-1">{errors.downPayment}</p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="prop-inst"
                    className="block text-xs font-medium text-[#A5A5A5] mb-1.5"
                  >
                    Parcela aproximada desejada (R$)
                  </label>
                  <input
                    id="prop-inst"
                    type="number"
                    min={0}
                    value={desiredInstallment}
                    onChange={(e) => setDesiredInstallment(e.target.value)}
                    placeholder="Opcional"
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-term"
                    className="block text-xs font-medium text-[#A5A5A5] mb-1.5"
                  >
                    Prazo pretendido (meses)
                  </label>
                  <select
                    id="prop-term"
                    value={desiredTermMonths}
                    onChange={(e) => setDesiredTermMonths(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  >
                    {[12, 24, 36, 48, 60].map((m) => (
                      <option key={m} value={String(m)}>
                        {m} meses
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prop-time"
                    className="block text-xs font-medium text-[#A5A5A5] mb-1.5"
                  >
                    Melhor horário para contato
                  </label>
                  <select
                    id="prop-time"
                    value={bestContactTime}
                    onChange={(e) => setBestContactTime(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  >
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Horário comercial">Horário comercial</option>
                    <option value="Qualquer horário">Qualquer horário</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="prop-notes" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                  Observações adicionais
                </label>
                <textarea
                  id="prop-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informe se deseja incluir veículo na troca ou agendar visita."
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#A5A5A5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={lgpdConsent}
                  onChange={(e) => setLgpdConsent(e.target.checked)}
                  className="mt-0.5 accent-[#C9A24A]"
                />
                <span>
                  Concordo com o tratamento dos meus dados pela Royal Car Manaus para atendimento
                  comercial desta proposta, conforme a{' '}
                  <Link
                    to="/privacidade"
                    onClick={onClose}
                    className="text-[#E5C77D] underline hover:text-white"
                  >
                    Política de Privacidade (LGPD)
                  </Link>
                  . *
                </span>
              </label>
              {errors.lgpdConsent && (
                <p className="text-xs text-red-400">{errors.lgpdConsent}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold hover:bg-[#E5C77D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'REGISTRANDO PROPOSTA...' : 'FINALIZAR PROPOSTA PELO WHATSAPP'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
