export function getPublicRuntimeConfig() {
  return {
    whatsappEnv: process.env.WHATSAPP_NUMBER ?? '',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    appUrl: process.env.APP_URL ?? '',
  };
}

export default function handler(
  _req: unknown,
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  res.status(200).json(getPublicRuntimeConfig());
}
