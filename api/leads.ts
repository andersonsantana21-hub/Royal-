export interface LeadValidationBody {
  name?: string;
  email?: string;
  phone?: string;
  lgpdConsent?: boolean;
  protocol?: string;
}

export function validateServerLeadPayload(body: LeadValidationBody) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const lgpdConsent = body.lgpdConsent === true;

  if (name.length < 2 || name.length > 120) {
    return { ok: false, status: 400, error: 'Nome completo inválido.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, status: 400, error: 'E-mail inválido.' };
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    return { ok: false, status: 400, error: 'Telefone/WhatsApp inválido.' };
  }
  if (!lgpdConsent) {
    return { ok: false, status: 400, error: 'Consentimento LGPD obrigatório.' };
  }
  return {
    ok: true,
    status: 200,
    sanitized: {
      name,
      email,
      phone,
      lgpdConsent: true,
      validatedAt: new Date().toISOString(),
    },
  };
}

export default function handler(
  req: { method?: string; body?: LeadValidationBody },
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }
  const result = validateServerLeadPayload(req.body ?? {});
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.status(200).json(result.sanitized);
}
