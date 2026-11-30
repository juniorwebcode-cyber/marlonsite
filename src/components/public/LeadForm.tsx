import React, { useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { getTrafficParams } from '../../lib/format.ts';
import { LeadSubmissionSchema } from '../../schemas/validation.ts';
import { submitPublicLead } from '../../services/dataService.ts';
import type { Development, SiteSettings } from '../../types/realestate.ts';
import { ShimmerButton } from '../ui/MotionPrimitives.tsx';

export function LeadForm({
  settings,
  developments,
  defaultDevelopment,
  sourcePage,
  onNavigatePrivacy,
  dark = false,
  compact = false,
}: {
  settings: SiteSettings;
  developments: Development[];
  defaultDevelopment?: Development;
  sourcePage: string;
  onNavigatePrivacy: () => void;
  dark?: boolean;
  compact?: boolean;
}) {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [developmentId, setDevelopmentId] = useState(defaultDevelopment?.id || '');
  const [investmentRange, setInvestmentRange] = useState('');
  const [message, setMessage] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const selectedDev = developments.find((d) => d.id === developmentId) || defaultDevelopment;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = LeadSubmissionSchema.safeParse({
      name,
      whatsapp,
      email,
      developmentId: selectedDev?.id || '',
      developmentName: selectedDev?.name || '',
      investmentRange,
      message,
      sourcePage,
      ...getTrafficParams(),
      lgpdConsent: lgpdConsent === true ? true : undefined,
      websiteTrap,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Verifique os campos preenchidos.');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicLead({
        ...parsed.data,
        lgpdConsent: true,
      });
      setSubmitted(true);
      setName('');
      setWhatsapp('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar contato.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className={`p-8 border ${
          dark
            ? 'bg-white/5 border-white/15 text-white'
            : 'bg-white border-stone-200 text-[#14171C]'
        }`}
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-6 h-6 text-[#B48A4E] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-2xl font-semibold mb-2">
              Solicitação registrada com sucesso
            </h3>
            <p className={`text-sm leading-relaxed mb-5 ${dark ? 'text-stone-300' : 'text-stone-600'}`}>
              Recebemos seus dados com segurança. {settings.brokerName} analisará o seu perfil e
              retornará em breve com as opções mais adequadas.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="text-xs uppercase tracking-[0.15em] font-semibold underline underline-offset-4 hover:opacity-80"
            >
              Enviar nova solicitação
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputClass = `w-full px-3.5 py-3 text-sm border transition-colors focus:outline-none ${
    dark
      ? 'bg-white/5 border-white/15 text-white placeholder:text-stone-400 focus:border-[#B48A4E]'
      : 'bg-white border-stone-300 text-[#14171C] placeholder:text-stone-400 focus:border-[#14171C]'
  }`;

  const labelClass = `block text-xs font-medium mb-1.5 ${
    dark ? 'text-stone-300' : 'text-stone-700'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_trap">Website</label>
        <input
          id="website_trap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteTrap}
          onChange={(e) => setWebsiteTrap(e.target.value)}
        />
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className={labelClass} htmlFor={`lead-name-${sourcePage}`}>
            Nome completo *
          </label>
          <input
            id={`lead-name-${sourcePage}`}
            type="text"
            required
            maxLength={140}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`lead-whatsapp-${sourcePage}`}>
            WhatsApp *
          </label>
          <input
            id={`lead-whatsapp-${sourcePage}`}
            type="tel"
            required
            maxLength={40}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="(19) 99999-9999"
            className={inputClass}
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className={labelClass} htmlFor={`lead-email-${sourcePage}`}>
            E-mail
          </label>
          <input
            id={`lead-email-${sourcePage}`}
            type="email"
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`lead-range-${sourcePage}`}>
            Faixa de investimento
          </label>
          <select
            id={`lead-range-${sourcePage}`}
            value={investmentRange}
            onChange={(e) => setInvestmentRange(e.target.value)}
            className={inputClass}
          >
            <option value="" className="text-stone-900">
              Selecionar faixa (opcional)
            </option>
            <option value="Até R$ 700 mil" className="text-stone-900">
              Até R$ 700 mil
            </option>
            <option value="R$ 700 mil a R$ 1,5 milhão" className="text-stone-900">
              R$ 700 mil a R$ 1,5 milhão
            </option>
            <option value="R$ 1,5 milhão a R$ 3 milhões" className="text-stone-900">
              R$ 1,5 milhão a R$ 3 milhões
            </option>
            <option value="Acima de R$ 3 milhões" className="text-stone-900">
              Acima de R$ 3 milhões
            </option>
          </select>
        </div>
      </div>

      {!defaultDevelopment && (
        <div>
          <label className={labelClass} htmlFor={`lead-dev-${sourcePage}`}>
            Imóvel ou perfil desejado
          </label>
          <select
            id={`lead-dev-${sourcePage}`}
            value={developmentId}
            onChange={(e) => setDevelopmentId(e.target.value)}
            className={inputClass}
          >
            <option value="" className="text-stone-900">
              Consultoria personalizada em Indaiatuba e região
            </option>
            {developments.map((dev) => (
              <option key={dev.id} value={dev.id} className="text-stone-900">
                {dev.name} ({dev.neighborhood || dev.city})
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className={labelClass} htmlFor={`lead-msg-${sourcePage}`}>
          O que você procura?
        </label>
        <textarea
          id={`lead-msg-${sourcePage}`}
          rows={3}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ex.: Casa térrea em condomínio fechado com 3 suítes, área gourmet e entrega para este ano..."
          className={inputClass}
        />
      </div>

      <label className="flex items-start gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#B48A4E] shrink-0"
        />
        <span className={`text-xs leading-relaxed ${dark ? 'text-stone-300' : 'text-stone-600'}`}>
          Concordo com o tratamento dos meus dados para retorno imobiliário conforme a{' '}
          <button
            type="button"
            onClick={onNavigatePrivacy}
            className="underline underline-offset-2 font-medium hover:text-[#B48A4E]"
          >
            Política de Privacidade (LGPD)
          </button>
          .
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="p-3 text-xs border border-red-400/50 bg-red-950/10 text-red-600 font-medium"
        >
          {error}
        </div>
      )}

      <ShimmerButton
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 px-6 text-sm font-semibold tracking-wide text-white"
        style={{ backgroundColor: settings.accentColor || '#B48A4E' }}
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Enviando solicitação...
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            Solicitar Atendimento Personalizado
          </>
        )}
      </ShimmerButton>
    </form>
  );
}
