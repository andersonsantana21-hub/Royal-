import React, { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import type { ChatMessage } from '../types';
import { buildWhatsAppUrl } from '../utils/formatters';

const QUICK_PROMPTS = [
  'Quais veículos estão disponíveis hoje?',
  'Como funciona o financiamento na Royal Car?',
  'Como funciona o serviço de repasse e venda?',
];

export const RoyalAssistantWidget: React.FC = () => {
  const { effectiveWhatsapp } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Olá! Sou a ROYAL IA, assistente virtual da Royal Car Manaus. Posso consultar nosso estoque disponível em tempo real, comparar modelos e explicar nossos serviços de compra, venda, repasse e financiamento. Como posso ajudar?',
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error ||
            'Não foi possível consultar a Royal IA neste momento. Fale com um consultor humano pelo WhatsApp.'
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply as string,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setErrorMsg(
        'Erro de conexão ao consultar a Royal IA. Verifique sua internet ou chame um consultor.'
      );
    } finally {
      setLoading(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    effectiveWhatsapp,
    'Olá, Royal Car! Estava conversando com a Royal IA e gostaria de falar com um consultor.'
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Fechar Royal IA' : 'Abrir Royal IA'}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-xl bg-[#111111]/95 backdrop-blur-md border border-[#C9A24A] px-3.5 py-2.5 text-xs font-semibold text-[#E5C77D] shadow-2xl hover:bg-[#1A1A1A] transition-colors cursor-pointer"
      >
        {open ? <X className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
        <span>Royal IA</span>
      </button>

      {open && (
        <section
          aria-label="ROYAL IA — Assistente Virtual Royal Car"
          className="fixed bottom-28 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[68vh] sm:max-h-[72vh] flex flex-col bg-[#111111] border border-[#252525] rounded-2xl shadow-2xl overflow-hidden"
        >
          <header className="px-4 py-3.5 bg-[#0B0B0B] border-b border-[#252525] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#C9A24A]/15 border border-[#C9A24A]/40 flex items-center justify-center text-[#C9A24A]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">ROYAL IA</h3>
                <p className="text-[11px] text-[#A5A5A5]">Assistente Virtual Royal Car</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Fechar janela do chat"
              onClick={() => setOpen(false)}
              className="p-1.5 text-[#A5A5A5] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#080808]">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#C9A24A] text-[#080808] font-medium'
                      : 'bg-[#141414] border border-[#252525] text-white/95'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-3.5 py-2.5 text-xs bg-[#141414] border border-[#252525] text-[#A5A5A5]">
                  Consultando estoque Royal Car...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl p-3 bg-red-950/50 border border-red-800/70 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            {messages.length <= 2 && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="text-left text-[11px] px-2.5 py-1.5 rounded-lg border border-[#252525] text-[#E5C77D] hover:border-[#C9A24A] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 bg-[#0B0B0B] border-t border-[#252525] space-y-2">
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg border border-[#252525] text-[11px] font-medium text-[#A5A5A5] hover:text-[#E5C77D] hover:border-[#C9A24A]/50 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Prefere atendimento humano? Chamar no WhatsApp
              </a>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pergunte sobre veículos ou serviços..."
                aria-label="Mensagem para Royal IA"
                className="flex-1 rounded-lg bg-[#080808] border border-[#252525] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C9A24A]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Enviar mensagem"
                className="p-2 rounded-lg bg-[#C9A24A] text-[#080808] hover:bg-[#E5C77D] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
};
