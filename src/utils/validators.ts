export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhoneBR(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

export function sanitizeExternalUrl(url: string | undefined | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface LeadValidationInput {
  name: string;
  email: string;
  phone: string;
  lgpdConsent: boolean;
  paymentMethod?: string;
  downPayment?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateLeadForm(input: LeadValidationInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Informe seu nome completo.';
  }

  if (!input.email || !isValidEmail(input.email)) {
    errors.email = 'Informe um e-mail válido.';
  }

  if (!input.phone || !isValidPhoneBR(input.phone)) {
    errors.phone = 'Informe um telefone ou WhatsApp válido com DDD.';
  }

  if (!input.lgpdConsent) {
    errors.lgpdConsent = 'É necessário aceitar a Política de Privacidade (LGPD) para prosseguir.';
  }

  if (input.paymentMethod === 'Financiamento com entrada' && input.downPayment) {
    const num = Number(input.downPayment);
    if (!Number.isFinite(num) || num <= 0) {
      errors.downPayment = 'Informe um valor de entrada válido maior que zero.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
