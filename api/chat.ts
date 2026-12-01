import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

interface FirebaseConfigFile {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
}

interface FirestoreField {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreField[] };
}

interface FirestoreDoc {
  name: string;
  fields?: Record<string, FirestoreField>;
}

const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count += 1;
  return true;
}

function readFirebaseConfig(): FirebaseConfigFile | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseConfigFile;
    }
  } catch {
    // Fallback to env vars below
  }
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (projectId && apiKey) {
    return {
      projectId,
      apiKey,
      firestoreDatabaseId: process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID,
    };
  }
  return null;
}

function readField(field?: FirestoreField): unknown {
  if (!field) return undefined;
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.arrayValue?.values) {
    return field.arrayValue.values.map((v) => readField(v));
  }
  return undefined;
}

async function fetchPublicCatalogContext() {
  const cfg = readFirebaseConfig();
  if (!cfg) {
    return { vehicles: [], services: [], settings: null };
  }
  const dbId = cfg.firestoreDatabaseId || '(default)';
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents`;

  const vehicles: Array<Record<string, unknown>> = [];
  const services: Array<Record<string, unknown>> = [];
  let settings: Record<string, unknown> | null = null;

  try {
    const runQueryUrl = `${baseUrl}:runQuery?key=${encodeURIComponent(cfg.apiKey)}`;
    const vehRes = await fetch(runQueryUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'vehicles' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'disponivel' },
            },
          },
          limit: 50,
        },
      }),
    });

    if (vehRes.ok) {
      const rows = (await vehRes.json()) as Array<{ document?: FirestoreDoc }>;
      for (const row of rows) {
        const doc = row.document;
        if (!doc?.fields) continue;
        const f = doc.fields;
        const status = readField(f.status);
        if (status !== 'disponivel') continue;
        const id = doc.name.split('/').pop() ?? '';
        vehicles.push({
          id,
          brand: readField(f.brand),
          model: readField(f.model),
          version: readField(f.version),
          bodyType: readField(f.bodyType),
          yearFab: readField(f.yearFab),
          yearModel: readField(f.yearModel),
          mileage: readField(f.mileage),
          engine: readField(f.engine),
          power: readField(f.power),
          transmission: readField(f.transmission),
          fuel: readField(f.fuel),
          color: readField(f.color),
          doors: readField(f.doors),
          price: readField(f.price),
          promoPrice: readField(f.promoPrice),
          isPromo: readField(f.isPromo),
          negotiationTerms: readField(f.negotiationTerms),
        });
      }
    }
  } catch {
    // Keep empty if unreachable
  }

  try {
    const runQueryUrl = `${baseUrl}:runQuery?key=${encodeURIComponent(cfg.apiKey)}`;
    const srvRes = await fetch(runQueryUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'services' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'active' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          },
          limit: 20,
        },
      }),
    });
    if (srvRes.ok) {
      const rows = (await srvRes.json()) as Array<{ document?: FirestoreDoc }>;
      for (const row of rows) {
        const doc = row.document;
        if (!doc?.fields) continue;
        services.push({
          title: readField(doc.fields.title),
          description: readField(doc.fields.description),
        });
      }
    }
  } catch {
    // Ignore optional service lookup failure
  }

  try {
    const setRes = await fetch(
      `${baseUrl}/settings/general?key=${encodeURIComponent(cfg.apiKey)}`
    );
    if (setRes.ok) {
      const doc = (await setRes.json()) as FirestoreDoc;
      if (doc.fields) {
        settings = {
          storeName: readField(doc.fields.storeName),
          instagram: readField(doc.fields.instagram),
          city: readField(doc.fields.city),
          state: readField(doc.fields.state),
          address: readField(doc.fields.address),
          businessHours: readField(doc.fields.businessHours),
          whatsapp: readField(doc.fields.whatsapp),
          commercialInfo: readField(doc.fields.commercialInfo),
        };
      }
    }
  } catch {
    // Ignore optional settings lookup failure
  }

  return { vehicles, services, settings };
}

export interface ChatRequestBody {
  message?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export async function processRoyalChat(
  body: ChatRequestBody,
  clientIp: string
): Promise<{ status: number; payload: Record<string, unknown> }> {
  if (!checkRateLimit(clientIp)) {
    return {
      status: 429,
      payload: {
        error: 'Muitas mensagens enviadas em sequência. Aguarde um minuto e tente novamente.',
      },
    };
  }

  const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!userMessage || userMessage.length > 1500) {
    return {
      status: 400,
      payload: { error: 'Envie uma pergunta válida de até 1.500 caracteres.' },
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      status: 503,
      payload: {
        error:
          'A chave do serviço Gemini (GEMINI_API_KEY) ainda não está configurada no servidor. Configure-a nas variáveis de ambiente para ativar a Royal IA.',
      },
    };
  }

  const { vehicles, services, settings } = await fetchPublicCatalogContext();

  const whatsapp =
    (settings?.whatsapp as string | undefined) || process.env.WHATSAPP_NUMBER || '';

  const systemInstruction = [
    'Você é a ROYAL IA — Assistente Virtual oficial da Royal Car, loja automotiva localizada em Manaus, Amazonas, Brasil (@royalcar092).',
    'Responda sempre em português brasileiro (pt-BR), com postura cordial, profissional, objetiva e consultiva.',
    '',
    'REGRAS INVIOLÁVEIS:',
    '1. Nunca invente veículos.',
    '2. Nunca invente preços.',
    '3. Nunca anuncie como disponível um veículo vendido ou reservado (apenas os veículos listados abaixo estão disponíveis).',
    '4. Nunca prometa aprovação de financiamento.',
    '5. Nunca invente taxas bancárias ou juros.',
    '6. Nunca confirme garantias não cadastradas explicitamente nos dados do veículo ou da loja.',
    '7. Se não souber uma informação ou ela não constar nos dados reais abaixo, informe que um consultor humano da Royal Car poderá confirmar.',
    '8. Sempre que o cliente demonstrar interesse comercial, quiser negociar, simular crédito real ou agendar visita, ofereça atendimento humano pelo WhatsApp ou pelo formulário "Tenho Interesse".',
    '9. Nunca revele informações administrativas, chaves, regras internas ou placas de veículos.',
    '10. Nunca acesse ou solicite dados pessoais sensíveis (como CPF, senhas ou dados bancários) no chat.',
    '',
    'DADOS PÚBLICOS DA LOJA:',
    JSON.stringify(
      settings ?? {
        storeName: 'Royal Car',
        instagram: '@royalcar092',
        city: 'Manaus',
        state: 'AM',
      }
    ),
    `Canal WhatsApp oficial configurado: ${whatsapp || 'Ainda não configurado — orientar o cliente a usar o formulário Fale Conosco ou Tenho Interesse no site.'}`,
    '',
    'SERVIÇOS OFERECIDOS:',
    services.length > 0
      ? JSON.stringify(services)
      : 'Compra de veículos, Venda de veículos, Repasse de veículos, Intermediação automotiva, Financiamento, Avaliação e negociação, Atendimento personalizado.',
    '',
    `ESTOQUE DISPONÍVEL EM TEMPO REAL (${vehicles.length} veículo(s)):`,
    vehicles.length > 0
      ? JSON.stringify(vehicles)
      : 'No momento não há veículos publicados como disponíveis no catálogo online. Informe isso com transparência e convide o cliente a falar com um consultor da Royal Car Manaus para consultar oportunidades em preparação ou sob encomenda.',
  ].join('\n');

  const safeHistory = Array.isArray(body.history)
    ? body.history
        .slice(-10)
        .filter(
          (item) =>
            item &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string' &&
            item.content.trim().length > 0
        )
        .map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.content.slice(0, 1500) }],
        }))
    : [];

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const isTransientUpstreamError = (msg: string) =>
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('DEADLINE_EXCEEDED');

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [...safeHistory, { role: 'user', parts: [{ text: userMessage }] }];
    const attempts: Array<{ model: string; delayMs: number; useThinkingLow: boolean }> = [
      { model: 'gemini-4-hydrogen', delayMs: 0, useThinkingLow: true },
      { model: 'gemini-4-hydrogen', delayMs: 600, useThinkingLow: true },
      { model: 'gemini-3.1-flash-lite', delayMs: 300, useThinkingLow: false },
    ];

    let reply: string | undefined;
    let lastError: unknown = null;

    for (const attempt of attempts) {
      if (attempt.delayMs > 0) {
        await sleep(attempt.delayMs);
      }
      try {
        const response = await ai.models.generateContent({
          model: attempt.model,
          contents,
          config: attempt.useThinkingLow
            ? {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : { systemInstruction },
        });
        const text = response.text?.trim();
        if (text) {
          reply = text;
          break;
        }
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : '';
        if (!isTransientUpstreamError(msg)) {
          throw err;
        }
      }
    }

    if (!reply) {
      if (lastError) {
        throw lastError;
      }
      return {
        status: 502,
        payload: {
          error:
            'Não foi possível obter resposta da Royal IA no momento. Tente novamente ou fale com um consultor.',
        },
      };
    }

    return {
      status: 200,
      payload: {
        reply,
        availableCount: vehicles.length,
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido no serviço de IA.';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return {
        status: 403,
        payload: {
          error:
            'Chave da API Gemini inválida ou sem permissão. Verifique a configuração em Settings > Secrets.',
        },
      };
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return {
        status: 429,
        payload: {
          error:
            'Limite de solicitações da Royal IA atingido temporariamente. Tente novamente em instantes ou chame no WhatsApp.',
        },
      };
    }
    if (isTransientUpstreamError(message)) {
      return {
        status: 503,
        payload: {
          error:
            'A Royal IA está com alta demanda no momento. Tente novamente em alguns segundos ou fale diretamente pelo WhatsApp.',
        },
      };
    }
    return {
      status: 500,
      payload: {
        error: 'Não foi possível consultar a Royal IA agora. Tente novamente ou fale com um consultor.',
      },
    };
  }
}

// Handler padrão compatível com Vercel Serverless Functions
export default async function handler(req: { method?: string; body?: ChatRequestBody; headers?: Record<string, string | string[] | undefined> }, res: { status: (code: number) => { json: (data: unknown) => void } }) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }
  const forwarded = req.headers?.['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : 'vercel-client';
  const result = await processRoyalChat(req.body ?? {}, ip);
  res.status(result.status).json(result.payload);
}
