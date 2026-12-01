import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Calculator, CheckCircle2, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { createLead } from '../services/firestoreService';
import { calculateIllustrativeFinancing } from '../utils/financing';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  generateProposalProtocol,
} from '../utils/formatters';
import { validateLeadForm } from '../utils/validators';

export const FinancingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const { effectiveWhatsapp } = useStore();

  const initialVehicleValue = searchParams.get('valor') || '120000';
  const initialVehicleName = searchParams.get('veiculo') || '';

  // Simulador
  const [vehicleValue, setVehicleValue] = useState(initialVehicleValue);
  const [downPayment, setDownPayment] = useState('30000');
  const [installments, setInstallments] = useState('48');
  const [desiredInstallment, setDesiredInstallment] = useState('');

  const simulation = useMemo(
    () =>
      calculateIllustrativeFinancing({
        vehicleValue: Number(vehicleValue),
        downPayment: Number(downPayment),
        installments: Number(installments),
        desiredInstallment: desiredInstallment ? Number(desiredInstallment) : undefined,
      }),
    [vehicleValue, downPayment, installments, desiredInstallment]
  );

  // Formulário de análise comercial
  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [profession, setProfession] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [employmentTime, setEmploymentTime] = useState('');
  const [desiredVehicle, setDesiredVehicle] = useState(initialVehicleName);
  const [lgpdConsent, setLgpdConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedProtocol, setSubmittedProtocol] = useState<string | null>(null);

  const handleRequestAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateLeadForm({ name, email, phone, lgpdConsent });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const protocol = generateProposalProtocol();
      await createLead({
        protocol,
        userId: user?.uid ?? null,
        type: 'financiamento',
        name,
        email,
        phone,
        vehicleTitle: desiredVehicle.trim() || 'Simulação de financiamento geral',
        vehiclePrice: Number(vehicleValue) || null,
        paymentMethod: 'Financiamento',
        downPayment: Number(downPayment) || 0,
        desiredInstallment: desiredInstallment ? Number(desiredInstallment) : null,
        desiredTermMonths: Number(installments) || 48,
        profession,
        monthlyIncome: monthlyIncome ? Number(monthlyIncome) : null,
        employmentTime,
        origin: 'Página Financiamento',
        lgpdPurpose: `Solicitação de análise comercial de financiamento (${protocol})`,
      });
      setSubmittedProtocol(protocol);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Erro ao registrar solicitação. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = submittedProtocol
    ? buildWhatsAppUrl(
        effectiveWhatsapp,
        `Olá, Royal Car Manaus! Solicitei análise comercial de financiamento pelo site.\nProtocolo: ${submittedProtocol}\nNome: ${name}\nVeículo desejado: ${desiredVehicle || 'A definir'}\nEntrada: ${formatCurrencyBRL(Number(downPayment) || 0)}`
      )
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-3 border-b border-[#252525] pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
          Financiamento Automotivo
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold text-white">
          Simulador ilustrativo e análise comercial
        </h1>
        <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
          Estime cenários de entrada e parcelas para planejar sua compra em Manaus e envie seus
          dados iniciais para avaliação comercial sem compromisso.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Simulador Ilustrativo */}
        <section className="lg:col-span-6 bg-[#111111] border border-[#252525] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-[#C9A24A]" />
            <h2 className="text-xl font-bold text-white">Simulação ilustrativa</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sim-val" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                Valor do veículo (R$)
              </label>
              <input
                id="sim-val"
                type="number"
                min={1000}
                value={vehicleValue}
                onChange={(e) => setVehicleValue(e.target.value)}
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white font-mono-tabular focus:outline-none focus:border-[#C9A24A]"
              />
            </div>

            <div>
              <label htmlFor="sim-down" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                Valor de entrada (R$)
              </label>
              <input
                id="sim-down"
                type="number"
                min={0}
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white font-mono-tabular focus:outline-none focus:border-[#C9A24A]"
              />
            </div>

            <div>
              <label htmlFor="sim-term" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                Quantidade de parcelas
              </label>
              <select
                id="sim-term"
                value={installments}
                onChange={(e) => setInstallments(e.target.value)}
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
              >
                {[12, 24, 36, 48, 60].map((m) => (
                  <option key={m} value={String(m)}>
                    {m}x parcelas
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sim-target"
                className="block text-xs font-medium text-[#A5A5A5] mb-1.5"
              >
                Parcela desejada (opcional, R$)
              </label>
              <input
                id="sim-target"
                type="number"
                min={0}
                value={desiredInstallment}
                onChange={(e) => setDesiredInstallment(e.target.value)}
                placeholder="Ex: 2200"
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white font-mono-tabular focus:outline-none focus:border-[#C9A24A]"
              />
            </div>
          </div>

          {simulation.valid ? (
            <div className="rounded-xl bg-[#080808] border border-[#252525] p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#A5A5A5]">
                <span>Saldo estimado a financiar ({100 - simulation.downPaymentPercent}%)</span>
                <span className="font-mono-tabular text-white font-semibold">
                  {formatCurrencyBRL(simulation.financedAmount)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#252525]">
                <p className="text-xs text-[#A5A5A5]">Faixa ilustrativa por parcela ({installments}x)</p>
                <p className="text-2xl sm:text-3xl font-bold text-[#E5C77D] font-mono-tabular mt-1">
                  {formatCurrencyBRL(simulation.estimatedInstallmentMin)} –{' '}
                  {formatCurrencyBRL(simulation.estimatedInstallmentMax)}
                </p>
                {simulation.targetInstallmentFits !== null && (
                  <p className="text-xs mt-2 text-[#A5A5A5]">
                    {simulation.targetInstallmentFits
                      ? 'Sua parcela desejada está dentro ou acima da faixa ilustrativa estimada.'
                      : 'Para atingir sua parcela desejada, um consultor pode avaliar maior entrada ou prazo alternativo.'}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#1A160C] border border-[#C9A24A]/40 p-4 text-xs text-[#E5C77D] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{simulation.errorMessage}</span>
            </div>
          )}

          <p className="text-xs text-[#A5A5A5] leading-relaxed border-t border-[#252525] pt-4">
            <strong className="text-white">Aviso importante:</strong> Esta simulação é
            estritamente ilustrativa e não representa aprovação de crédito, proposta bancária ou
            taxa efetiva de juros. As condições reais são confirmadas apenas após análise formal
            pelas instituições financeiras parceiras.
          </p>
        </section>

        {/* Formulário de Análise Comercial */}
        <section className="lg:col-span-6 bg-[#111111] border border-[#252525] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">Solicitar análise comercial</h2>
            <p className="text-xs text-[#A5A5A5] mt-1">
              Não solicitamos CPF, senhas ou dados bancários nesta etapa inicial.
            </p>
          </div>

          {submittedProtocol ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#080808] border border-[#C9A24A]/50 p-5 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#C9A24A] shrink-0" />
                <div>
                  <h3 className="text-base font-bold text-white">Solicitação registrada</h3>
                  <p className="text-sm text-[#A5A5A5] mt-1">
                    Protocolo:{' '}
                    <span className="font-mono-tabular text-[#E5C77D] font-semibold">
                      {submittedProtocol}
                    </span>
                    . Nossa equipe analisará sua solicitação e retornará pelo contato informado.
                  </p>
                </div>
              </div>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold hover:bg-[#E5C77D]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar confirmação no WhatsApp
                </a>
              )}

              <button
                type="button"
                onClick={() => setSubmittedProtocol(null)}
                className="w-full py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-[#C9A24A] cursor-pointer"
              >
                Fazer nova solicitação
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleRequestAnalysis(e)} className="space-y-4" noValidate>
              {submitError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-800 text-xs text-red-200">
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="fin-name" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    Nome completo *
                  </label>
                  <input
                    id="fin-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                  {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="fin-phone" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    id="fin-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(92) 99999-9999"
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                  {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="fin-email" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    E-mail *
                  </label>
                  <input
                    id="fin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="fin-prof" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    Profissão
                  </label>
                  <input
                    id="fin-prof"
                    type="text"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                </div>

                <div>
                  <label htmlFor="fin-income" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    Renda mensal aproximada (opcional)
                  </label>
                  <input
                    id="fin-income"
                    type="number"
                    min={0}
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                </div>

                <div>
                  <label htmlFor="fin-time" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    Tempo de trabalho (opcional)
                  </label>
                  <input
                    id="fin-time"
                    type="text"
                    value={employmentTime}
                    onChange={(e) => setEmploymentTime(e.target.value)}
                    placeholder="Ex: 3 anos"
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                  />
                </div>

                <div>
                  <label htmlFor="fin-veh" className="block text-xs font-medium text-[#A5A5A5] mb-1.5">
                    Veículo desejado
                  </label>
                  <input
                    id="fin-veh"
                    type="text"
                    value={desiredVehicle}
                    onChange={(e) => setDesiredVehicle(e.target.value)}
                    placeholder="Marca, modelo ou categoria"
                    className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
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
                  Autorizo o uso dos dados informados para retorno comercial da Royal Car Manaus,
                  nos termos da{' '}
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
                className="w-full py-3.5 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold hover:bg-[#E5C77D] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'ENVIANDO SOLICITAÇÃO...' : 'SOLICITAR ANÁLISE COMERCIAL'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
