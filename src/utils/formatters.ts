import type { LeadStatus, Vehicle, VehicleStatus } from '../types';

export function formatCurrencyBRL(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMileage(km: number | null | undefined): string {
  if (typeof km !== 'number' || !Number.isFinite(km) || km < 0) {
    return '0 km';
  }
  return `${new Intl.NumberFormat('pt-BR').format(Math.round(km))} km`;
}

export function getEffectivePrice(vehicle: Pick<Vehicle, 'price' | 'promoPrice' | 'isPromo'>): number {
  if (
    vehicle.isPromo &&
    typeof vehicle.promoPrice === 'number' &&
    vehicle.promoPrice > 0 &&
    vehicle.promoPrice < vehicle.price
  ) {
    return vehicle.promoPrice;
  }
  return vehicle.price;
}

export function getVehicleDisplayName(vehicle: Pick<Vehicle, 'brand' | 'model' | 'version'>): string {
  return [vehicle.brand, vehicle.model, vehicle.version].filter(Boolean).join(' ');
}

export function generateProposalProtocol(now = new Date(), randomSeed?: string): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (randomSeed && /^[A-Z0-9]{4}$/.test(randomSeed)) {
    suffix = randomSeed;
  } else {
    for (let i = 0; i < 4; i += 1) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }
  return `RC-${yy}${mm}${dd}-${suffix}`;
}

export function normalizeWhatsAppDigits(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return '';
  return digits.startsWith('55') ? digits : `55${digits}`;
}

export function buildWhatsAppUrl(phoneRaw: string | null | undefined, message: string): string | null {
  const digits = normalizeWhatsAppDigits(phoneRaw);
  if (!digits) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export interface ProposalMessageParams {
  name: string;
  phone: string;
  email: string;
  vehicleLabel: string;
  vehicleYear: string;
  vehiclePrice: string;
  paymentMethod: string;
  downPayment?: number | null;
  desiredInstallment?: number | null;
  protocol: string;
  notes?: string | null;
}

export function formatProposalWhatsAppMessage(params: ProposalMessageParams): string {
  const downPaymentText =
    typeof params.downPayment === 'number' && params.downPayment > 0
      ? formatCurrencyBRL(params.downPayment)
      : 'Não informado';
  const installmentText =
    typeof params.desiredInstallment === 'number' && params.desiredInstallment > 0
      ? formatCurrencyBRL(params.desiredInstallment)
      : 'Não informado';

  const lines = [
    'Olá, Royal Car!',
    '',
    'Tenho interesse em adquirir um veículo anunciado no site.',
    '',
    'DADOS DO CLIENTE:',
    `Nome: ${params.name.trim()}`,
    `Telefone: ${params.phone.trim()}`,
    `E-mail: ${params.email.trim()}`,
    '',
    'VEÍCULO:',
    params.vehicleLabel.trim(),
    params.vehicleYear.trim(),
    params.vehiclePrice.trim(),
    '',
    'FORMA DE PAGAMENTO:',
    params.paymentMethod.trim(),
    '',
    'ENTRADA:',
    downPaymentText,
    '',
    'PARCELA DESEJADA:',
    installmentText,
    '',
    'PROTOCOLO:',
    params.protocol,
  ];

  if (params.notes && params.notes.trim()) {
    lines.push('', 'OBSERVAÇÕES:', params.notes.trim());
  }

  lines.push('', 'Gostaria de receber mais informações e atendimento de um consultor.');
  return lines.join('\n');
}

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
  rascunho: 'Rascunho',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  novo_lead: 'Novo lead',
  aguardando_contato: 'Aguardando contato',
  em_atendimento: 'Em atendimento',
  proposta_enviada: 'Proposta enviada',
  em_negociacao: 'Em negociação',
  venda_concluida: 'Venda concluída',
  nao_concretizado: 'Não concretizado',
};
