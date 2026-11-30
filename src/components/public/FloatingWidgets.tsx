import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Loader2,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { buildWhatsAppLink, safeUrl } from '../../lib/format.ts';
import { askVirtualAssistant, trackPublicEvent } from '../../services/dataService.ts';
import type { Development, SiteSettings, SocialNetwork } from '../../types/realestate.ts';

const CLARA_AVATAR = '/src/assets/images/assistant_clara_portrait_1796039814011.jpg';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  showSocials?: boolean;
}

function OfficialInstagramGlyph({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.2" y="2.2" width="19.6" height="19.6" rx="5.6" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.35" fill="currentColor" />
    </svg>
  );
}

function OfficialWhatsAppGlyph({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.77.46 3.5 1.34 5.02L2 22l5.12-1.34A9.96 9.96 0 0 0 12.03 22c5.52 0 9.99-4.48 9.99-10S17.55 2 12.03 2Zm5.83 14.12c-.25.7-1.45 1.34-2.01 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.27.1 1.76.83 2.06.98.3.15.5.22.57.35.08.12.08.73-.17 1.43Z" />
    </svg>
  );
}

const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'Instagram Oficial',
  whatsapp: 'WhatsApp Direto',
  facebook: 'Facebook',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  tiktok: 'TikTok',
  x: 'X (Twitter)',
  pinterest: 'Pinterest',
};

export function FloatingWidgets({
  settings,
  socials,
  developments,
  currentPath,
  onNavigate,
}: {
  settings: SiteSettings;
  socials: SocialNetwork[];
  developments: Development[];
  currentPath: string;
  onNavigate: (path: string) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const instagramSocial = socials.find((s) => s.platform === 'instagram' && s.active && safeUrl(s.url));
  const instagramUrl =
    safeUrl(instagramSocial?.url) || 'https://instagram.com/marlongomesrodrigues.corretor';
  const instagramHandle = instagramSocial?.handle || settings.instagramHandle || '@marlongomesrodrigues.corretor';

  const whatsappUrl =
    buildWhatsAppLink(
      settings.whatsapp,
      `Olá ${settings.brokerName}, acessei o seu site e gostaria de informações sobre imóveis em Indaiatuba.`,
    ) || safeUrl(socials.find((s) => s.platform === 'whatsapp' && s.active)?.url);

  const activeSocialLinks = useMemo(() => {
    const items: Array<{ id: string; label: string; sublabel: string; url: string }> = [
      {
        id: 'instagram',
        label: 'Instagram Oficial',
        sublabel: instagramHandle,
        url: instagramUrl,
      },
    ];

    if (whatsappUrl) {
      items.push({
        id: 'whatsapp',
        label: 'WhatsApp Direto',
        sublabel: settings.whatsapp || 'Atendimento imediato',
        url: whatsappUrl,
      });
    }

    socials.forEach((s) => {
      const valid = safeUrl(s.url);
      if (s.active && valid && s.platform !== 'instagram' && s.platform !== 'whatsapp') {
        items.push({
          id: s.id,
          label: PLATFORM_LABELS[s.platform] || s.platform,
          sublabel: s.handle || 'Canal oficial',
          url: valid,
        });
      }
    });

    return items;
  }, [instagramHandle, instagramUrl, whatsappUrl, settings.whatsapp, socials]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Olá! Eu sou a Clara, assistente virtual do corretor ${settings.brokerName}. Posso responder dúvidas rápidas sobre nosso atendimento em Indaiatuba e indicar os canais oficiais para você falar diretamente com ele.`,
      showSocials: true,
    },
  ]);

  const scrollToBottom = () => {
    window.setTimeout(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    }, 60);
  };

  const handleQuickTopic = (topicId: 'socials' | 'how' | 'properties' | 'sell') => {
    let userText = '';
    let replyText = '';
    let showSocials = true;

    if (topicId === 'socials') {
      userText = 'Quais são as redes sociais oficiais?';
      replyText = `Você pode acompanhar e falar diretamente com ${settings.brokerName} pelo Instagram oficial (${instagramHandle})${
        whatsappUrl ? ' ou pelo WhatsApp nos botões aqui ao lado direito' : ' ou enviar sua mensagem na página de Contato'
      }.`;
    } else if (topicId === 'how') {
      userText = 'Como funciona o atendimento?';
      replyText = `O atendimento é direto e personalizado em ${settings.city}. Você compartilha o perfil de imóvel desejado, e o Marlon seleciona opções alinhadas às suas necessidades até a conclusão segura da negociação. Para conversar agora, utilize os canais oficiais abaixo.`;
    } else if (topicId === 'properties') {
      userText = 'Quais imóveis estão disponíveis?';
      if (developments.length > 0) {
        replyText = `Atualmente temos ${developments.length} ${
          developments.length === 1 ? 'imóvel publicado' : 'imóveis publicados'
        } na vitrine do site em Indaiatuba e região. Você pode explorar na aba Empreendimentos ou chamar o Marlon diretamente nas redes sociais oficiais abaixo.`;
      } else {
        replyText = `Neste momento o atendimento está focado em busca sob demanda em Indaiatuba e região — basta enviar seu perfil de imóvel pelo formulário de Contato ou chamar no Instagram oficial (${instagramHandle}).`;
      }
    } else {
      userText = 'Quero comprar ou vender um imóvel';
      replyText = `Perfeito! O Marlon atende tanto quem busca o imóvel ideal quanto proprietários que desejam anunciar ou vender com assessoria profissional em Indaiatuba. Chame pelos canais oficiais abaixo para iniciar seu atendimento.`;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: userText },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: replyText, showSocials },
    ]);
    scrollToBottom();
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    scrollToBottom();

    try {
      const { reply } = await askVirtualAssistant(
        trimmed,
        messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply,
          showSocials: true,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: 'assistant',
          text: `No momento não consegui processar sua pergunta automática, mas você pode falar diretamente com ${settings.brokerName} pelas redes sociais oficiais abaixo ou pela página de Contato.`,
          showSocials: true,
        },
      ]);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const handleWhatsAppFloatingClick = () => {
    if (whatsappUrl) {
      trackPublicEvent({ eventType: 'whatsapp_click', path: currentPath });
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate('/contato');
    }
  };

  return (
    <>
      {/* LEFT SIDE: Humanized Virtual Assistant ("Clara") */}
      <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex flex-col items-start">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.19, 1, 0.22, 1] }}
              className="mb-3 w-[min(92vw,375px)] bg-[#FBF9F5] border border-[#E5E0D5] shadow-2xl overflow-hidden flex flex-col"
              role="dialog"
              aria-label="Assistente virtual Clara"
            >
              {/* Assistant Header */}
              <div className="bg-[#11100E] text-white px-4 py-3.5 flex items-center justify-between gap-3 border-b border-white/10">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C49B63]/60 bg-stone-800 shrink-0 flex items-center justify-center">
                    {!avatarFailed ? (
                      <img
                        src={CLARA_AVATAR}
                        alt="Clara — Assistente Virtual"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="font-display text-lg font-semibold text-[#C49B63]">C</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">Clara</p>
                    <p className="text-[11px] text-[#D8B47D] truncate">
                      Assistente Virtual · {settings.brokerName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar assistente virtual"
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-stone-300 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Conversation Body */}
              <div
                ref={listRef}
                className="max-h-[320px] overflow-y-auto p-4 space-y-3 bg-[#F5F2EB] text-[#171513]"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[#11100E] text-white'
                          : 'bg-[#FBF9F5] border border-[#E5E0D5] text-[#171513]'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.role === 'assistant' && msg.showSocials && (
                      <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                        {activeSocialLinks.map((social) => (
                          <a
                            key={`${msg.id}-${social.id}`}
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (social.id === 'whatsapp') {
                                trackPublicEvent({ eventType: 'whatsapp_click', path: currentPath });
                              }
                            }}
                            className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E5E0D5] hover:border-[#9D7843] text-xs transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#171513]">{social.label}</p>
                              <p className="text-[11px] text-stone-500 truncate">{social.sublabel}</p>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-[#9D7843] shrink-0" />
                          </a>
                        ))}
                        {!whatsappUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onNavigate('/contato');
                            }}
                            className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E5E0D5] hover:border-[#9D7843] text-xs text-left transition-colors"
                          >
                            <div>
                              <p className="font-semibold text-[#171513]">Formulário de Contato</p>
                              <p className="text-[11px] text-stone-500">Enviar perfil de imóvel direto ao corretor</p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#9D7843] shrink-0" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-stone-500 px-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9D7843]" />
                    <span>Clara está escrevendo...</span>
                  </div>
                )}

                {/* Quick Topics */}
                <div className="pt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickTopic('socials')}
                    className="px-2.5 py-1.5 text-[11px] font-medium bg-white border border-[#E5E0D5] hover:border-[#11100E] text-[#171513] transition-colors"
                  >
                    Redes Sociais
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTopic('how')}
                    className="px-2.5 py-1.5 text-[11px] font-medium bg-white border border-[#E5E0D5] hover:border-[#11100E] text-[#171513] transition-colors"
                  >
                    Como funciona?
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTopic('properties')}
                    className="px-2.5 py-1.5 text-[11px] font-medium bg-white border border-[#E5E0D5] hover:border-[#11100E] text-[#171513] transition-colors"
                  >
                    Imóveis
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTopic('sell')}
                    className="px-2.5 py-1.5 text-[11px] font-medium bg-white border border-[#E5E0D5] hover:border-[#11100E] text-[#171513] transition-colors"
                  >
                    Comprar / Vender
                  </button>
                </div>
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSend}
                className="p-3 bg-[#FBF9F5] border-t border-[#E5E0D5] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  maxLength={350}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Digite uma dúvida simples..."
                  className="flex-1 px-3 py-2.5 text-xs bg-white border border-[#E5E0D5] text-[#171513] placeholder:text-stone-400 focus:outline-none focus:border-[#11100E]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Enviar pergunta"
                  className="p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center bg-[#11100E] text-white hover:bg-stone-800 disabled:opacity-45 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Launcher Pill Button with Clara's Humanized Photo & Name */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Minimizar assistente Clara' : 'Conversar com a assistente virtual Clara'}
          className="group flex items-center gap-3 pl-1.5 pr-4 py-1.5 min-h-[52px] rounded-full bg-[#11100E] text-white border border-[#C49B63]/45 shadow-2xl hover:border-[#C49B63] transition-all"
        >
          <span className="w-10 h-10 rounded-full overflow-hidden border border-[#C49B63]/70 bg-stone-800 shrink-0 flex items-center justify-center">
            {!avatarFailed ? (
              <img
                src={CLARA_AVATAR}
                alt="Clara — Assistente Virtual"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <span className="font-display text-base font-semibold text-[#C49B63]">C</span>
            )}
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs sm:text-[13px] font-semibold text-white whitespace-nowrap">
              Clara
            </span>
            <span className="block text-[10px] sm:text-[11px] text-[#D8B47D] whitespace-nowrap">
              Assistente Virtual
            </span>
          </span>
          <span className="pl-1 text-stone-300 group-hover:text-white transition-colors">
            {open ? <ChevronDown className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
          </span>
        </button>
      </div>

      {/* RIGHT SIDE: Official Floating Instagram & WhatsApp Icons */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
        {/* Official Instagram Button */}
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Instagram oficial ${instagramHandle}`}
          title={`Instagram Oficial · ${instagramHandle}`}
          className="group relative w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center text-white shadow-xl transition-transform duration-200 hover:scale-105 active:scale-95"
          style={{
            background:
              'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
          }}
        >
          <OfficialInstagramGlyph className="w-6 h-6" />
        </a>

        {/* Official WhatsApp Button */}
        <button
          type="button"
          onClick={handleWhatsAppFloatingClick}
          aria-label={whatsappUrl ? 'Conversar no WhatsApp oficial' : 'Falar com o corretor'}
          title={whatsappUrl ? 'WhatsApp Oficial' : 'Falar com o Corretor'}
          className="group relative w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center text-white bg-[#25D366] shadow-xl transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <OfficialWhatsAppGlyph className="w-6 h-6" />
        </button>
      </div>
    </>
  );
}
